import { extractErrorMessage } from '@/shared/api/http-error';

describe('API error messages', () => {
  it('formats validation messages as text that can be rendered in a form', () => {
    expect(extractErrorMessage({
      isAxiosError: true,
      response: { data: { message: ['Placa inválida', 'Modelo obrigatório'] } },
    })).toBe('Placa inválida; Modelo obrigatório');
  });

  it('ignores malformed messages and uses the server error text', () => {
    expect(extractErrorMessage({
      isAxiosError: true,
      response: { data: { message: [null, {}], error: 'Forbidden' } },
    })).toBe('Forbidden');
  });

  it('uses a safe message for unexpected error values', () => {
    expect(extractErrorMessage(null)).toBe('Algo inesperado aconteceu.');
  });
});
