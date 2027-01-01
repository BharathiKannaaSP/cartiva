import { Controller, Get, Header } from '@nestjs/common';

const SERVICE_NAME = 'cartiva-api-gateway';

@Controller('health')
export class HealthController {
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
      message: 'API Gateway is running',
      ...this.getMetadata(),
    };
  }

  @Get('ready')
  @Header('Cache-Control', 'no-store')
  ready() {
    return {
      status: 'ready',
      message: 'API Gateway is ready to accept requests',
      ...this.getMetadata(),
    };
  }
}
