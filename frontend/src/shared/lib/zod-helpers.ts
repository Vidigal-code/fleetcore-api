import { z } from 'zod';

export const requiredString = (message: string): z.ZodString =>
  z.string().min(1, { error: message });

export const requiredTrimmedString = (message: string): z.ZodString =>
  z.string().trim().min(1, { error: message });

export const requiredUuid = (message: string, invalidMessage: string): z.ZodPipe<z.ZodString, z.ZodUUID> =>
  requiredTrimmedString(message).pipe(z.uuid(invalidMessage));

export const requiredNumber = (message: string): z.ZodNumber =>
  z.number({ error: message });
