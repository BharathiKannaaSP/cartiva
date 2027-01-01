import { Controller, Get, Header, Inject, ServiceUnavailableException } from '@nestjs/common';
import { firstValueFrom, from, timeout } from 'rxjs';

import { DatabaseService } from './database/database.service.js';

const SERVICE_NAME = 'country-service';
const READINESS_TIMEOUT_MS = 2_000;

@Controller('health')
export class HealthController {
  private pendingPing: Promise<void> | undefined;

  constructor(
    @Inject(DatabaseService)
    private readonly database: DatabaseService,
  ) {}

  private getMetadata() {
    return {
      service: SERVICE_NAME,
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
    };
  }

  @Get(['', 'live'])
  @Header('Cache-Control', 'no-store')
  live() {
    return {
      status: 'ok',
      message: 'Country service is running',
      ...this.getMetadata(),
    };
  }

  @Get('ready')
  @Header('Cache-Control', 'no-store')
  async ready() {
    const startedAt = performance.now();

    try {
      this.pendingPing ??= this.database.ping().finally(() => {
        this.pendingPing = undefined;
      });

      await firstValueFrom(from(this.pendingPing).pipe(timeout(READINESS_TIMEOUT_MS)));

      return {
        status: 'ready',
        message: 'Country service is ready to accept requests',
        ...this.getMetadata(),
        checks: {
          database: {
            status: 'up',
            responseTimeMs: Math.round(performance.now() - startedAt),
          },
        },
      };
    } catch {
      throw new ServiceUnavailableException({
        status: 'unavailable',
        message: 'Country service is not ready to accept requests',
        ...this.getMetadata(),
        checks: {
          database: {
            status: 'down',
          },
        },
      });
    }
  }
}
