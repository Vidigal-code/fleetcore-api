import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import redisConfig from '../../shared/config/redis.config';
import messagingConfig from '../../shared/config/messaging.config';
import auditConfig from '../../shared/config/audit.config';
import { AuditEventsConsumer } from '../../modules/audit/consumers/audit-events.consumer';
import { AuditWriterService } from '../../modules/audit/audit-writer.service';
import {
  AuditEvent,
  AuditEventSchema,
} from '../../modules/audit/schemas/audit-event.schema';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [redisConfig, messagingConfig, auditConfig],
    }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('audit.mongoUri'),
        serverSelectionTimeoutMS: 5000,
        bufferCommands: false,
      }),
    }),
    MongooseModule.forFeature([
      { name: AuditEvent.name, schema: AuditEventSchema },
    ]),
  ],
  providers: [AuditWriterService, AuditEventsConsumer],
})
export class AuditWorkerModule {}
