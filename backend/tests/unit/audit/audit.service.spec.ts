import { AuditService } from '../../../src/modules/audit/audit.service';
import { MessagingService } from '../../../src/modules/messaging/messaging.service';

describe('AuditService', () => {
  it('propagates queue failure without a synchronous database fallback', async () => {
    const publish = jest.fn().mockRejectedValue(new Error('Redis unavailable'));
    const service = new AuditService({
      publish,
    } as unknown as MessagingService);

    await expect(
      service.record({
        action: 'vehicle.created',
        entity: 'vehicle',
        entityId: 'vehicle-1',
        actor: 'aivacol',
      }),
    ).rejects.toThrow('Redis unavailable');
  });
});
