import { isAxiosError } from 'axios';

export interface ApiErrorDetails {
  message: string;
}

export const extractErrorMessage = (error: unknown): string => {
  if (isAxiosError<{ message?: unknown; error?: unknown }>(error)) {
    const data = error.response?.data;
    if (typeof data?.message === 'string') return data.message;
    if (Array.isArray(data?.message)) {
      const messages = data.message.filter((message): message is string => typeof message === 'string');
      if (messages.length > 0) return messages.join('; ');
    }
    if (typeof data?.error === 'string') return data.error;
    return error.message || 'Algo inesperado aconteceu.';
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Algo inesperado aconteceu.';
};
