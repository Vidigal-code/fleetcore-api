import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

import { MessagingService } from '../messaging/messaging.service';
import { AUDIT_ROUTING_KEY } from './audit.constants';

export interface AuditRecordInput {
  action: string;
  entity: string;
  entityId: string;
  actor: string;
  eventId?: string;
  eventType?: string;
  correlationId?: string;
  requestId?: string;
  userId?: string;
  sessionId?: string;
  method?: string;
  route?: string;
  statusCode?: number;
  success?: boolean;
  phase?: 'received' | 'completed' | 'aborted';
  revision?: number;
  payload?: Record<string, unknown> | null;
  metadata?: Record<string, unknown> | null;
  occurredAt?: Date;
}

@Injectable()
export class AuditService {
  constructor(private readonly messaging: MessagingService) {}

  async record(entry: AuditRecordInput): Promise<void> {
    await this.messaging.publish(AUDIT_ROUTING_KEY, {
      ...entry,
      eventId: entry.eventId ?? randomUUID(),
      occurredAt: (entry.occurredAt ?? new Date()).toISOString(),
    });
  }
}
