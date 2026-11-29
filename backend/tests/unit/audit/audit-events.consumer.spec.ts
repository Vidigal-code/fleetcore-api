import { ConfigService } from '@nestjs/config';
import { AuditEventsConsumer } from '../../../src/modules/audit/consumers/audit-events.consumer';
import { AuditWriterService } from '../../../src/modules/audit/audit-writer.service';
import { UnrecoverableError } from 'bullmq';

describe('AuditEventsConsumer', () => {
  it('does not retry invalid messages', async () => {
    const persist = jest.fn();
    const consumer = new AuditEventsConsumer(
      { persist } as unknown as AuditWriterService,
      new ConfigService(),
    );
    await expect(
      consumer.process({ data: { action: 'invalid' }, attemptsMade: 0 }),
    ).rejects.toBeInstanceOf(UnrecoverableError);
    expect(persist).not.toHaveBeenCalled();
  });
  it('does not retry permanent database failures', async () => {
    const persist = jest
      .fn()
      .mockRejectedValue(new Error('invalid database operation'));
    const consumer = new AuditEventsConsumer(
      { persist } as unknown as AuditWriterService,
      new ConfigService(),
    );
    await expect(
      consumer.process({
        data: {
          action: 'vehicle.created',
          entity: 'vehicle',
          entityId: 'v-1',
          actor: 'aivacol',
          eventId: 'event-1',
          occurredAt: '2026-01-01T00:00:00.000Z',
        },
        attemptsMade: 0,
      }),
    ).rejects.toBeInstanceOf(UnrecoverableError);
  });
});
