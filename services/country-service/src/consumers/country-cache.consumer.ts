import { setTimeout as sleep } from 'node:timers/promises';

import { createKafkaClient, createConsumer } from '@cartiva/kafka';

import {
  Inject,
  Injectable,
  Logger,
  type OnModuleInit,
  type BeforeApplicationShutdown,
} from '@nestjs/common';

import { z } from 'zod';

import { AppConfig } from '../config/config.module.js';
import { CountryService } from '../countries/country.service.js';

import { COUNTRY_EVENTS, COUNTRY_EVENTS_TOPIC } from '../outbox/outbox.constants.js';

const countryEventSchema = z.object({
  eventId: z.string().uuid(),
  eventType: z.enum(COUNTRY_EVENTS),
  aggregateId: z.string(),
  payload: z.object({
    countryCodes: z.array(z.string().regex(/^[A-Z]{2}$/)).min(1),
  }),
});

@Injectable()
export class CountryCacheConsumer implements OnModuleInit, BeforeApplicationShutdown {
  private readonly logger = new Logger(CountryCacheConsumer.name);

  private readonly controller = new AbortController();

  private worker?: Promise<void>;

  constructor(
    @Inject(AppConfig)
    private readonly config: AppConfig,

    @Inject(CountryService)
    private readonly countries: CountryService,
  ) {}

  onModuleInit(): void {
    this.worker = this.start().catch((error: unknown) => {
      this.logger.error(error);
    });
  }

  private async start(): Promise<void> {
    const signal = this.controller.signal;

    const kafka = createKafkaClient({
      clientId: 'country-cache-consumer',
      brokers: this.config.env.KAFKA_BROKERS.split(',')
        .map((broker) => broker.trim())
        .filter(Boolean),
    });

    // Restart the consumer if startup fails
    // or KafkaJS reports a terminal crash.
    while (!signal.aborted) {
      let consumer: Awaited<ReturnType<typeof createConsumer>> | undefined;

      let stop!: () => void;

      const stopped = new Promise<void>((resolve) => {
        stop = resolve;
      });

      signal.addEventListener('abort', stop, {
        once: true,
      });

      try {
        consumer = await createConsumer(kafka, {
          groupId: 'country-cache-invalidation-v1',

          topic: COUNTRY_EVENTS_TOPIC,

          fromBeginning: true,

          onCrash: (error) => {
            this.logger.error(error);
            stop();
          },

          handler: async (event, context) => {
            const { payload } = countryEventSchema.parse(event);

            await this.invalidateWithRetry(payload.countryCodes, context.heartbeat);
          },
        });

        this.logger.log('Country cache consumer started');

        if (!signal.aborted) {
          await stopped;
        }
      } catch (error) {
        this.logger.error(error);
      } finally {
        signal.removeEventListener('abort', stop);

        await consumer?.disconnect().catch((error: unknown) => {
          this.logger.error(error);
        });
      }

      if (!signal.aborted) {
        await sleep(5000, undefined, { signal }).catch((error: unknown) => {
          if (!signal.aborted) {
            throw error;
          }
        });
      }
    }
  }

  private async invalidateWithRetry(
    codes: string[],
    heartbeat: () => Promise<void>,
  ): Promise<void> {
    const signal = this.controller.signal;

    while (!signal.aborted) {
      await heartbeat();

      try {
        await this.countries.invalidateCountryCacheOrThrow(...codes);

        this.logger.debug(`Cache invalidated: ${codes.join(', ')}`);

        return;
      } catch {
        this.logger.warn(`Cache invalidation failed: ${codes.join(', ')}`);
      }

      // Retry while keeping the Kafka session alive.
      await sleep(1000, undefined, { signal });
    }

    // Never report success during interrupted processing.
    throw new Error('Consumer is shutting down');
  }

  async beforeApplicationShutdown(): Promise<void> {
    this.controller.abort();

    await this.worker;

    this.logger.log('Country cache consumer stopped');
  }
}
