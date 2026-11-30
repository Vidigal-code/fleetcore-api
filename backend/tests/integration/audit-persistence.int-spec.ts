import { createConnection, type Connection, type Model } from 'mongoose';
import { randomUUID } from 'node:crypto';
import { AuditWriterService } from '../../src/modules/audit/audit-writer.service';
import {
  AuditEvent,
  AuditEventSchema,
} from '../../src/modules/audit/schemas/audit-event.schema';

describe('MongoDB audit persistence', () => {
  let connection: Connection;
  let model: Model<AuditEvent>;
  let writer: AuditWriterService;
  const event = {
    eventId: 'request-1',
    action: 'HTTP POST /vehicles',
    entity: 'http',
    entityId: 'request-1',
    actor: 'aivacol',
  };

  beforeAll(async () => {
    connection = await createConnection(process.env.AUDIT_MONGO_URI!, {
      dbName: `fleetcore_test_${randomUUID().replaceAll('-', '')}`,
      serverSelectionTimeoutMS: 5000,
    }).asPromise();
    model = connection.model(AuditEvent.name, AuditEventSchema);
    writer = new AuditWriterService(model);
    await writer.onModuleInit();
  });
  afterEach(async () => {
    await model.deleteMany({});
  });
  afterAll(async () => {
    await connection?.dropDatabase();
    await connection?.close();
  });

  it('replaces the admission receipt with the result and ignores late receipts', async () => {
    await writer.persist({ ...event, phase: 'received', revision: 0 });
    await writer.persist({
      ...event,
      phase: 'completed',
      revision: 1,
      statusCode: 201,
      success: true,
    });
    await writer.persist({ ...event, phase: 'received', revision: 0 });
    expect(await model.countDocuments()).toBe(1);
    expect(
      await model.findOne({ eventId: event.eventId }).lean(),
    ).toMatchObject({
      phase: 'completed',
      revision: 1,
      statusCode: 201,
      success: true,
    });
  });

  it('keeps one completed event when admission and completion arrive concurrently', async () => {
    await Promise.all([
      writer.persist({ ...event, phase: 'received', revision: 0 }),
      writer.persist({
        ...event,
        phase: 'completed',
        revision: 1,
        statusCode: 401,
        success: false,
      }),
      writer.persist({
        ...event,
        phase: 'completed',
        revision: 1,
        statusCode: 401,
        success: false,
      }),
    ]);
    expect(await model.countDocuments()).toBe(1);
    expect(await model.findOne().lean()).toMatchObject({
      phase: 'completed',
      statusCode: 401,
      success: false,
    });
  });

  it('retains an honest receipt when no completion arrives', async () => {
    await writer.persist({ ...event, phase: 'received', revision: 0 });
    const receipt = await model.findOne().lean();
    expect(receipt).toMatchObject({
      phase: 'received',
      revision: 0,
      status: 'received',
    });
    expect(receipt?.success).toBeUndefined();
    expect(receipt?.statusCode).toBeUndefined();
  });

  it('stores an aborted request without marking it successful', async () => {
    await writer.persist({
      ...event,
      phase: 'aborted',
      revision: 1,
      success: false,
    });
    expect(await model.findOne().lean()).toMatchObject({
      phase: 'aborted',
      status: 'aborted',
      success: false,
    });
  });
});
