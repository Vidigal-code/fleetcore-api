import type { ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { useModelsQuery, useUpdateModelMutation } from '@/entities/model/api/model-api';
import { useDeleteBrandMutation } from '@/entities/brand/api/brand-api';
import { useVehiclesQuery } from '@/entities/vehicle/api/vehicle-api';
import { httpClient } from '@/shared/api/http-client';

jest.mock('@/shared/api/http-client', () => ({ httpClient: { get: jest.fn(), patch: jest.fn(), delete: jest.fn() } }));

const brandId = '11111111-1111-4111-8111-111111111111';
const modelId = '22222222-2222-4222-8222-222222222222';
const timestamp = '2026-01-10T12:00:00.000Z';
const metadata = { createdAt: timestamp, updatedAt: timestamp, createdBy: 'aivacol' };
const vehicle = {
  ...metadata, id: '33333333-3333-4333-8333-333333333333', licensePlate: 'BRA1A23',
  chassis: '9BG116GW04C400001', renavam: '12345678901', year: 2024, modelId,
};
const FRESH_QUERY_TTL_MS = 60000;

beforeEach(() => jest.resetAllMocks());

it('refreshes filtered vehicle membership and totals after moving a model to another brand', async () => {
  const targetBrandId = '55555555-5555-4555-8555-555555555555';
  jest.mocked(httpClient.get).mockResolvedValueOnce({ data: { items: [vehicle], total: 1, page: 1, limit: 20 } })
    .mockResolvedValue({ data: { items: [], total: 0, page: 1, limit: 20 } });
  jest.mocked(httpClient.patch).mockResolvedValue({ data: {
    ...metadata, id: modelId, name: 'Fly', brandId: targetBrandId,
  } });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: FRESH_QUERY_TTL_MS } } });
  const wrapper = ({ children }: Readonly<{ children: ReactNode }>) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => ({
    vehicles: useVehiclesQuery({ brandId }), update: useUpdateModelMutation(),
  }), { wrapper });
  await waitFor(() => expect(result.current.vehicles.data?.total).toBe(1));

  await act(async () => {
    await result.current.update.mutateAsync({ id: modelId, input: { brandId: targetBrandId } });
  });

  await waitFor(() => expect(result.current.vehicles.data?.total).toBe(0));
  expect(result.current.vehicles.data?.items).toEqual([]);
});

it('refreshes model associations and filtered vehicles after deleting a brand', async () => {
  let deleted = false;
  jest.mocked(httpClient.get).mockImplementation(async (url) => {
    if (url === '/models') return { data: [{ ...metadata, id: modelId, name: 'Fly', brandId: deleted ? null : brandId }] };
    return { data: { items: deleted ? [] : [vehicle], total: deleted ? 0 : 1, page: 1, limit: 20 } };
  });
  jest.mocked(httpClient.delete).mockImplementation(async () => { deleted = true; return { status: 204 }; });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: FRESH_QUERY_TTL_MS } } });
  const wrapper = ({ children }: Readonly<{ children: ReactNode }>) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => ({
    models: useModelsQuery(), vehicles: useVehiclesQuery({ brandId }), remove: useDeleteBrandMutation(),
  }), { wrapper });
  await waitFor(() => expect(result.current.models.data?.[0].brandId).toBe(brandId));

  await act(async () => { await result.current.remove.mutateAsync(brandId); });

  await waitFor(() => expect(result.current.models.data?.[0].brandId).toBeNull());
  expect(result.current.vehicles.data?.total).toBe(0);
});
