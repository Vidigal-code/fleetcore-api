import type { JwtPayload } from '../domain/jwt-payload.interface';

export const resolveActor = (
  user: Pick<JwtPayload, 'sub'> | undefined,
  fallback = 'system',
): string => user?.sub ?? fallback;
