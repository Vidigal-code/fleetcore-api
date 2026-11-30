import { ConfigService } from '@nestjs/config';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { MessagingService } from '../../../src/modules/messaging/messaging.service';

import { AuditWriterService } from '../../../src/modules/audit/audit-writer.service';
import { AuditEventsConsumer } from '../../../src/modules/audit/consumers/audit-events.consumer';
import { AuditEvent } from '../../../src/modules/audit/schemas/audit-event.schema';

describe('Audit worker startup', () => {
  it('starts consuming only after Mongo indexes are ready', async () => {
    const stop = jest.fn().mockResolvedValue(undefined);
    const consume = jest.fn().mockResolvedValue(stop);
    let finishIndexes!: () => void;
    let startIndexes!: () => void;
    const indexesReady = new Promise<void>((resolve) => {
      finishIndexes = resolve;
    });
    const indexesStarted = new Promise<void>((resolve) => {
      startIndexes = resolve;
    });
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuditWriterService,
        AuditEventsConsumer,
        { provide: MessagingService, useValue: { consume } },
        {
          provide: getModelToken(AuditEvent.name),
          useValue: {
            init: () => {
              startIndexes();
              return indexesReady;
            },
          },
        },
        {
          provide: ConfigService,
          useValue: new ConfigService({
            redis: { host: 'localhost', port: 6379 },
            messaging: { auditQueue: 'audit-startup', workerConcurrency: 1 },
          }),
        },
      ],
    }).compile();
    const initializing = moduleRef.init();
    try {
      await indexesStarted;
      expect(consume).not.toHaveBeenCalled();
      finishIndexes();
      await initializing;
      expect(consume).toHaveBeenCalledTimes(1);
    } finally {
      finishIndexes();
      await initializing;
      await moduleRef.close();
      expect(stop).toHaveBeenCalledTimes(1);
    }
  });
});
