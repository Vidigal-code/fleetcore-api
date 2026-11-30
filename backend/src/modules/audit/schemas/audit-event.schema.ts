import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({
  collection: 'audit_events',
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
})
export class AuditEvent {
  @Prop({ required: true })
  action!: string;

  @Prop({ required: true })
  entity!: string;

  @Prop({ required: true })
  entityId!: string;

  @Prop({ required: true })
  actor!: string;

  @Prop({ unique: true, sparse: true })
  eventId?: string;

  @Prop()
  eventType?: string;

  @Prop()
  correlationId?: string;

  @Prop()
  requestId?: string;

  @Prop()
  userId?: string;

  @Prop()
  sessionId?: string;

  @Prop()
  method?: string;

  @Prop()
  route?: string;

  @Prop()
  statusCode?: number;

  @Prop()
  success?: boolean;

  @Prop({ enum: ['received', 'completed', 'aborted'], default: 'completed' })
  phase?: 'received' | 'completed' | 'aborted';

  @Prop({ min: 0, max: 1, default: 1 })
  revision?: number;

  @Prop({ type: Object })
  payload?: Record<string, unknown>;

  @Prop({ type: Object })
  metadata?: Record<string, unknown>;

  @Prop({ required: true, default: Date.now })
  occurredAt!: Date;

  @Prop({ default: 'processed' })
  status?: string;

  @Prop({ default: 0 })
  retries?: number;

  @Prop()
  sourceQueue?: string;

  @Prop()
  processedAt?: Date;

  @Prop({ required: true })
  created_by!: string;

  created_at?: Date;
  updated_at?: Date;
}

export const AuditEventSchema = SchemaFactory.createForClass(AuditEvent);
