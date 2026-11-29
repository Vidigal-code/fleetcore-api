import { HttpStatus, Injectable, Logger, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { AuditService } from './audit.service';
import type { JwtPayload } from '../auth/domain/jwt-payload.interface';

type AuditableRequest = Request & {
  user?: JwtPayload;
  requestId?: string;
  correlationId?: string;
};

@Injectable()
export class AuditMiddleware implements NestMiddleware {
  private readonly logger = new Logger(AuditMiddleware.name);

  constructor(private readonly auditService: AuditService) {}

  use(request: AuditableRequest, response: Response, next: NextFunction): void {
    response.once('finish', () => {
      void this.record(request, response.statusCode);
    });
    next();
  }

  private async record(
    request: AuditableRequest,
    statusCode: number,
  ): Promise<void> {
    const correlationId = request.correlationId ?? randomUUID();
    const route =
      (request.route as { path?: string } | undefined)?.path ?? request.path;
    try {
      await this.auditService.record({
        action: `${request.method} ${route}`,
        entity: 'http',
        entityId: correlationId,
        actor: request.user?.nickname ?? 'anonymous',
        eventId: randomUUID(),
        eventType: `http.${request.method.toLowerCase()}`,
        correlationId,
        requestId: request.requestId ?? correlationId,
        userId: request.user?.sub,
        sessionId: request.user?.sessionId,
        method: request.method,
        route,
        statusCode,
        success: statusCode < Number(HttpStatus.BAD_REQUEST),
      });
    } catch {
      this.logger.error(`Audit enqueue failed for request ${correlationId}`);
    }
  }
}
