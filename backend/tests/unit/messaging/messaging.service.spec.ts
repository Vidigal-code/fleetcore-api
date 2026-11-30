import { ConfigService } from '@nestjs/config';
import { EventEmitter } from 'node:events';
import { connect } from 'amqp-connection-manager';
import { MessagingService } from '../../../src/modules/messaging/messaging.service';

jest.mock('amqp-connection-manager', () => ({ connect: jest.fn() }));

describe('RabbitMQ audit publisher', () => {
  const sendToQueue = jest.fn();
  const close = jest.fn().mockResolvedValue(undefined);
  let service: MessagingService;

  beforeEach(() => {
    sendToQueue.mockReset().mockResolvedValue(true);
    const channel = Object.assign(new EventEmitter(), { sendToQueue, close });
    jest.mocked(connect).mockReturnValue(
      Object.assign(new EventEmitter(), {
        createChannel: () => channel,
        close,
      }) as unknown as ReturnType<typeof connect>,
    );
    service = new MessagingService(
      new ConfigService({
        messaging: {
          url: 'amqp://broker.test',
          auditQueue: 'audit.test',
          maxAttempts: 3,
          retryDelayMs: 100,
          retryMaxDelayMs: 1000,
          workerConcurrency: 1,
          publishTimeoutMs: 500,
          heartbeatSeconds: 5,
          reconnectSeconds: 2,
        },
      }),
    );
  });

  afterEach(async () => service.onApplicationShutdown());

  it('does not report admission until RabbitMQ confirms the publication', async () => {
    let confirm!: () => void;
    sendToQueue.mockReturnValueOnce(
      new Promise<boolean>((resolve) => {
        confirm = () => resolve(true);
      }),
    );
    let confirmed = false;
    const publication = service
      .publish('audit.event', { eventId: 'event-1' })
      .then(() => {
        confirmed = true;
      });
    await Promise.resolve();
    expect(confirmed).toBe(false);
    confirm();
    await publication;
    expect(confirmed).toBe(true);
  });

  it('propagates broker publication failures to the caller', async () => {
    sendToQueue.mockRejectedValueOnce(new Error('Publication timed out'));
    await expect(
      service.publish('audit.event', { eventId: 'event-1' }),
    ).rejects.toThrow('Publication timed out');
  });

  it('rejects a publication without a stable audit identifier', async () => {
    await expect(service.publish('audit.event', {})).rejects.toThrow(
      'Audit eventId is required',
    );
    expect(sendToQueue).not.toHaveBeenCalled();
  });

  it('drains pending confirmations before closing during shutdown', async () => {
    let confirm!: () => void;
    sendToQueue.mockReturnValueOnce(
      new Promise<boolean>((resolve) => {
        confirm = () => resolve(true);
      }),
    );
    const publication = service.publish('audit.event', { eventId: 'event-1' });
    let stopped = false;
    const stopping = service.onApplicationShutdown().then(() => {
      stopped = true;
    });
    await Promise.resolve();
    expect(stopped).toBe(false);
    confirm();
    await Promise.all([publication, stopping]);
    expect(stopped).toBe(true);
  });
});
