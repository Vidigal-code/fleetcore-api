import { act, renderHook } from '@testing-library/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError, AxiosHeaders } from 'axios';

import { AppProviders } from '@/processes/app/providers/app-providers';

describe('request retries', () => {
  it('does not repeat a mutation after the response is lost', async () => {
    const request = jest.fn().mockRejectedValue(new Error('Connection lost'));
    const { result } = renderHook(
      () => useMutation({ mutationFn: request, retryDelay: 0 }),
      { wrapper: AppProviders },
    );

    await act(async () => {
      await expect(result.current.mutateAsync(undefined)).rejects.toThrow('Connection lost');
    });

    expect(request).toHaveBeenCalledTimes(1);
  });

  it.each([400, 401, 403, 404, 409, 422, 429])('does not retry HTTP %s responses', async (status) => {
    const response = {
      status,
      statusText: 'Unauthorized',
      data: {},
      headers: {},
      config: { headers: new AxiosHeaders() },
    };
    const request = jest.fn().mockRejectedValue(
      new AxiosError('Unauthorized', undefined, response.config, undefined, response),
    );
    const { result } = renderHook(() => useQueryClient(), { wrapper: AppProviders });

    await expect(result.current.fetchQuery({
      queryKey: ['authorization'],
      queryFn: request,
      retryDelay: 0,
    })).rejects.toThrow('Unauthorized');

    expect(request).toHaveBeenCalledTimes(1);
  });

  it('does not retry a canceled query', async () => {
    const request = jest.fn().mockRejectedValue(new AxiosError('Canceled', 'ERR_CANCELED'));
    const { result } = renderHook(() => useQueryClient(), { wrapper: AppProviders });

    await expect(result.current.fetchQuery({
      queryKey: ['vehicles'], queryFn: request, retryDelay: 0,
    })).rejects.toThrow('Canceled');
    expect(request).toHaveBeenCalledTimes(1);
  });

  it('recovers a query after one temporary network failure', async () => {
    const request = jest.fn()
      .mockRejectedValueOnce(new AxiosError('Network error', 'ERR_NETWORK'))
      .mockResolvedValueOnce(['vehicle']);
    const { result } = renderHook(() => useQueryClient(), { wrapper: AppProviders });

    await expect(result.current.fetchQuery({
      queryKey: ['vehicles'], queryFn: request, retryDelay: 0,
    })).resolves.toEqual(['vehicle']);
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('stops retrying after a persistent network failure', async () => {
    const request = jest.fn().mockRejectedValue(new AxiosError('Network error', 'ERR_NETWORK'));
    const { result } = renderHook(() => useQueryClient(), { wrapper: AppProviders });

    await expect(result.current.fetchQuery({
      queryKey: ['vehicles'], queryFn: request, retryDelay: 0,
    })).rejects.toThrow('Network error');
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('removes cached data when a session expires', () => {
    const { result } = renderHook(() => useQueryClient(), { wrapper: AppProviders });
    result.current.setQueryData(['vehicles'], ['private vehicle']);

    act(() => window.dispatchEvent(new Event('auth:logout')));

    expect(result.current.getQueryData(['vehicles'])).toBeUndefined();
  });
});
