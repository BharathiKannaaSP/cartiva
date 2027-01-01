import { createKafkaClient, createProducer } from '@cartiva/kafka';

import { createOutboxPublisher, createPostgresOutboxRepository } from '@cartiva/outbox';

import {
  Inject,
  Injectable,
  Logger,
  type OnModuleInit,
  type BeforeApplicationShutdown,
} from '@nestjs/common';

import { AppConfig } from '../config/config.module.js';
import { DatabaseService } from '../database/database.service.js';

@Injectable()
export class OutboxService implements OnModuleInit, BeforeApplicationShutdown {
  private readonly logger = new Logger(OutboxService.name);

  private readonly controller = new AbortController();

  private worker?: Promise<void>;

  constructor(
    @Inject(DatabaseService)
    private readonly database: DatabaseService,

    @Inject(AppConfig)
    private readonly config: AppConfig,
  ) {}

  onModuleInit(): void {
    this.worker = this.start().catch((error: unknown) => {
      this.logger.error(error);
    });
  }

  private async start(): Promise<void> {
    const kafka = createKafkaClient({
      clientId: 'country-service',
      brokers: this.config.env.KAFKA_BROKERS.split(',')
        .map((broker) => broker.trim())
        .filter(Boolean),
    });

    let producer: Awaited<ReturnType<typeof createProducer>> | undefined;

    const repository = createPostgresOutboxRepository(this.database.connectionPool);

    const publisher = createOutboxPublisher({
      repository,

      publish: async (topic, key, event) => {
        // Connect lazily so Kafka unavailability
        // does not prevent the service from starting.
        producer ??= await createProducer(kafka);

        return producer.publish(topic, key, event);
      },

      onError: (error) => {
        this.logger.error(error);
      },
    });

    this.logger.log('Outbox publisher started');

    try {
      await publisher.start(this.controller.signal);
    } finally {
      await producer?.disconnect();
    }
  }

  async beforeApplicationShutdown(): Promise<void> {
    this.controller.abort();

    await this.worker;

    this.logger.log('Outbox publisher stopped');
  }
}
