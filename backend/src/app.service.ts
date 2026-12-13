import { Injectable, Optional } from '@nestjs/common';
import { DataSource } from 'typeorm';

export interface HealthCheckResponse {
  status: 'ok';
  service: string;
  database: 'connected' | 'disconnected';
  timestamp: string;
}

@Injectable()
export class AppService {
  constructor(@Optional() private readonly dataSource?: DataSource) {}

  getHello(): string {
    return 'Ingatin API siap digunakan.';
  }

  getHealth(): HealthCheckResponse {
    const isDatabaseConnected = Boolean(this.dataSource?.isInitialized);
    return {
      status: 'ok',
      service: 'ingatin-backend',
      database: isDatabaseConnected ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    };
  }
}
