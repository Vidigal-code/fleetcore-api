import { Inject, Injectable, OnApplicationShutdown } from '@nestjs/common';
import { Job, Queue } from 'bullmq';
import { AUDIT_QUEUE } from '../audit/audit.constants';

@Injectable()
export class MessagingService implements OnApplicationShutdown {
  private readonly pending = new Set<Promise<Job>>();

  constructor(@Inject(AUDIT_QUEUE) private readonly queue: Queue) {}

  async publish(
    event: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    const eventId = payload.eventId;
    if (typeof eventId !== 'string' || eventId.length === 0) {
      throw new Error('Audit eventId is required');
    }
    const operation = this.queue.add(event, payload, { jobId: eventId });
    this.pending.add(operation);
    try {
      await operation;
    } finally {
      this.pending.delete(operation);
    }
  }

  async onApplicationShutdown(): Promise<void> {
    await Promise.allSettled(this.pending);
    await this.queue.close();
  }
}
