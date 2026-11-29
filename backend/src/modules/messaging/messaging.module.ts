import { Logger, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import { MessagingService } from './messaging.service';
import { AUDIT_QUEUE } from '../audit/audit.constants';
import type {
  MessagingConfig,
  RedisConfig,
} from '../../shared/config/app-config.types';

@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: AUDIT_QUEUE,
      inject: [ConfigService],
      useFactory: (config: ConfigService): Queue => {
        const redis = config.getOrThrow<RedisConfig>('redis');
        const messaging = config.getOrThrow<MessagingConfig>('messaging');
        const queue = new Queue(messaging.auditQueue, {
          connection: {
            host: redis.host,
            port: redis.port,
            maxRetriesPerRequest: 1,
            enableOfflineQueue: false,
          },
          defaultJobOptions: {
            attempts: messaging.maxAttempts,
            backoff: { type: 'exponential', delay: messaging.retryDelayMs },
            removeOnComplete: { count: messaging.completedRetention },
            removeOnFail: false,
          },
        });
        queue.on('error', () =>
          new Logger('AuditQueue').error('Redis queue connection failed'),
        );
        return queue;
      },
    },
    MessagingService,
  ],
  exports: [MessagingService],
})
export class MessagingModule {}
