import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, mongo } from 'mongoose';

import type { AuditRecordInput } from './audit.service';
import { AUDIT_STATUS_PROCESSED } from './audit.constants';
import { AuditEvent } from './schemas/audit-event.schema';

export interface AuditPersistOptions {
  readonly sourceQueue?: string;
  readonly retries?: number;
}

@Injectable()
export class AuditWriterService implements OnModuleInit {
  constructor(
    @InjectModel(AuditEvent.name)
    private readonly auditModel: Model<AuditEvent>,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.auditModel.init();
  }

  async persist(
    entry: AuditRecordInput,
    options: AuditPersistOptions = {},
  ): Promise<void> {
    if (!entry.eventId) {
      throw new Error('Audit eventId is required');
    }
    const filter = {
      eventId: entry.eventId,
      $or: [
        { revision: { $lte: entry.revision ?? 1 } },
        { revision: { $exists: false } },
      ],
    };
    const update = {
      $set: this.toDocument(entry, options),
      $setOnInsert: { created_at: new Date() },
    };
    try {
      await this.auditModel
        .updateOne(filter, update, {
          upsert: true,
          runValidators: true,
          timestamps: false,
        })
        .exec();
    } catch (error) {
      if (!this.isEventIdCollision(error)) {
        throw error;
      }
      await this.auditModel
        .updateOne(filter, update, {
          runValidators: true,
          timestamps: false,
        })
        .exec();
    }
  }

  private isEventIdCollision(error: unknown): boolean {
    if (!(error instanceof mongo.MongoServerError) || error.code !== 11000)
      return false;
    const keyPattern: unknown = error.keyPattern;
    return (
      typeof keyPattern === 'object' &&
      keyPattern !== null &&
      'eventId' in keyPattern &&
      keyPattern.eventId === 1
    );
  }

  private toDocument(
    entry: AuditRecordInput,
    options: AuditPersistOptions,
  ): Partial<AuditEvent> {
    const phase = entry.phase ?? 'completed';
    return {
      action: entry.action,
      entity: entry.entity,
      entityId: entry.entityId,
      actor: entry.actor,
      eventId: entry.eventId,
      eventType: entry.eventType,
      correlationId: entry.correlationId,
      requestId: entry.requestId,
      userId: entry.userId,
      sessionId: entry.sessionId,
      method: entry.method,
      route: entry.route,
      statusCode: entry.statusCode,
      success: entry.success,
      phase,
      revision: entry.revision ?? 1,
      payload: entry.payload ?? undefined,
      metadata: entry.metadata ?? undefined,
      occurredAt: entry.occurredAt ?? new Date(),
      status: phase === 'completed' ? AUDIT_STATUS_PROCESSED : phase,
      retries: options.retries ?? 0,
      sourceQueue: options.sourceQueue,
      processedAt: new Date(),
      updated_at: new Date(),
      created_by: entry.userId ?? entry.actor,
    };
  }
}
