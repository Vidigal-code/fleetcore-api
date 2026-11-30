import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AuditWorkerModule } from './audit-worker.module';

void NestFactory.createApplicationContext(AuditWorkerModule).then((app) => {
  app.enableShutdownHooks();
  new Logger('AuditWorker').log('Audit worker awaiting RabbitMQ deliveries');
});
