import { Module } from '@nestjs/common';
import { AuditService } from './audit.service';
import { AuditMiddleware } from './audit.middleware';
import { MessagingModule } from '../messaging/messaging.module';

@Module({
  imports: [MessagingModule],
  providers: [AuditService, AuditMiddleware],
  exports: [AuditService, AuditMiddleware],
})
export class AuditModule {}
