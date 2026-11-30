import { HttpStatus, Injectable, Logger, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { AuditService, type AuditRecordInput } from './audit.service';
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

  async use(
    request: AuditableRequest,
    response: Response,
    next: NextFunction,
  ): Promise<void> {
    const eventId = randomUUID();
    request.requestId ??= eventId;
    request.correlationId ??= request.requestId;
    try {
      await this.auditService.record({
        ...this.describeRequest(request, eventId),
        phase: 'received',
        revision: 0,
      });
    } catch {
      this.logger.error(`Audit admission failed for request ${eventId}`);
      response.status(HttpStatus.SERVICE_UNAVAILABLE).json({
        statusCode: HttpStatus.SERVICE_UNAVAILABLE,
        message: 'Audit service unavailable; request was not processed',
        error: 'Service Unavailable',
      });
      return;
    }
    const complete = (phase: 'completed' | 'aborted'): void => {
      void this.recordOutcome(request, eventId, {
        phase,
        revision: 1,
        statusCode: response.statusCode,
        success:
          phase === 'completed' &&
          response.statusCode < Number(HttpStatus.BAD_REQUEST),
      });
    };
    if (response.destroyed) {
      complete('aborted');
      return;
    }
    let finished = false;
    response.once('finish', () => {
      finished = true;
      complete('completed');
    });
    response.once('close', () => {
      if (!finished) complete('aborted');
    });
    next();
  }

  private describeRequest(
    request: AuditableRequest,
    eventId: string,
  ): AuditRecordInput {
    const route =
      (request.route as { path?: string } | undefined)?.path ?? request.path;
    return {
      action: `${request.method} ${route}`,
      entity: 'http',
      entityId: eventId,
      actor: request.user?.nickname ?? 'anonymous',
      eventId,
      eventType: `http.${request.method.toLowerCase()}`,
      correlationId: request.correlationId,
      requestId: request.requestId,
      userId: request.user?.sub,
      sessionId: request.user?.sessionId,
      method: request.method,
      route,
    };
  }

  private async recordOutcome(
    request: AuditableRequest,
    eventId: string,
    outcome: Pick<
      AuditRecordInput,
      'phase' | 'revision' | 'statusCode' | 'success'
    >,
  ): Promise<void> {
    try {
      await this.auditService.record({
        ...this.describeRequest(request, eventId),
        ...outcome,
      });
    } catch {
      this.logger.error(
        `Audit outcome unavailable for admitted request ${eventId}`,
      );
    }
  }
}
