import type { Model } from 'mongoose';
import { AuditWriterService } from '../../../src/modules/audit/audit-writer.service';
import type { AuditEvent } from '../../../src/modules/audit/schemas/audit-event.schema';

describe('AuditWriterService', () => {
  it('uses the same event identifier for idempotent redelivery', async () => {
    const exec = jest.fn().mockResolvedValue({ acknowledged: true });
    const updateOne = jest.fn().mockReturnValue({ exec });
    const writer = new AuditWriterService({
      updateOne,
    } as unknown as Model<AuditEvent>);
    const event = {
      eventId: 'event-1',
      action: 'vehicle.created',
      entity: 'vehicle',
      entityId: 'v-1',
      actor: 'aivacol',
    };

    await writer.persist(event);
    await writer.persist(event);

    expect(updateOne).toHaveBeenCalledWith(
      expect.objectContaining({ eventId: 'event-1' }),
      expect.anything(),
      { upsert: true, runValidators: true, timestamps: false },
    );
    expect(exec).toHaveBeenCalledTimes(2);
  });
});
