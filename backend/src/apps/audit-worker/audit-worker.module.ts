import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import messagingConfig from '../../shared/config/messaging.config';
import auditConfig from '../../shared/config/audit.config';
import { MessagingModule } from '../../modules/messaging/messaging.module';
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
      load: [messagingConfig, auditConfig],
    }),
    MessagingModule,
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
