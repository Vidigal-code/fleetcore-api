import { Injectable, PipeTransform } from '@nestjs/common';

type Sanitizable =
  | Record<string, unknown>
  | unknown[]
  | string
  | number
  | boolean
  | null
  | undefined;

const CREDENTIAL_FIELDS = new Set(['password', 'oldPassword', 'newPassword']);

const removeControlCharacters = (input: string): string => {
  let sanitized = '';
  for (const char of input) {
    const code = char.codePointAt(0) ?? 0;
    const isForbidden =
      (code >= 0 && code <= 9) ||
      code === 11 ||
      code === 12 ||
      (code >= 14 && code <= 31) ||
      code === 127;

    if (isForbidden) {
      continue;
    }
    sanitized += char;
  }
  return sanitized;
};

const sanitize = (value: unknown): Sanitizable => {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return removeControlCharacters(trimmed);
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitize(item));
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [
        key,
        CREDENTIAL_FIELDS.has(key) ? entry : sanitize(entry),
      ]),
    );
  }

  if (
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    value === null ||
    value === undefined
  ) {
    return value;
  }

  return undefined;
};

@Injectable()
export class SanitizeInputPipe implements PipeTransform {
  transform(value: unknown): Sanitizable {
    return sanitize(value);
  }
}
