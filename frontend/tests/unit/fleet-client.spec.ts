import { ZodError } from 'zod';

import { fleetClient } from '@/shared/api/fleet-client';
import { httpClient } from '@/shared/api/http-client';

jest.mock('@/shared/api/http-client', () => ({
  httpClient: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}));

const BRAND_ID = '11111111-1111-4111-8111-111111111111';
const MODEL_ID = '22222222-2222-4222-8222-222222222222';
const VEHICLE_ID = '33333333-3333-4333-8333-333333333333';
const TIMESTAMP = '2026-01-10T12:00:00.000Z';
const model = {
  id: MODEL_ID,
  name: 'MegaBus Horizon',
  brandId: BRAND_ID,
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
  createdBy: 'aivacol',
};

describe('fleet HTTP contracts', () => {
  beforeEach(() => jest.clearAllMocks());

  it('requests models for a valid brand and returns validated server data', async () => {
    jest.mocked(httpClient.get).mockResolvedValueOnce({ data: [model] });

    await expect(fleetClient.models.list({ brandId: BRAND_ID })).resolves.toEqual([model]);
    expect(httpClient.get).toHaveBeenCalledWith('/models', { params: { brandId: BRAND_ID } });
  });

  it('lists models without a filter and accepts models without an associated brand', async () => {
    const unbrandedModel = { ...model, brandId: null };
    jest.mocked(httpClient.get).mockResolvedValueOnce({ data: [unbrandedModel] });

    await expect(fleetClient.models.list(undefined)).resolves.toEqual([unbrandedModel]);
    expect(httpClient.get).toHaveBeenCalledWith('/models', { params: {} });
  });

  it('rejects a malformed brand filter before sending an HTTP request', async () => {
    await expect(fleetClient.models.list({ brandId: '../brands' })).rejects.toBeInstanceOf(ZodError);

    expect(httpClient.get).not.toHaveBeenCalled();
  });

  it('rejects malformed model identifiers returned by the server', async () => {
    jest.mocked(httpClient.get).mockResolvedValueOnce({ data: [{ ...model, id: 'invalid-id' }] });

    await expect(fleetClient.models.list({})).rejects.toBeInstanceOf(ZodError);
  });

  it('propagates an HTTP failure to the caller', async () => {
    const error = new Error('Service unavailable');
    jest.mocked(httpClient.get).mockRejectedValueOnce(error);

    await expect(fleetClient.models.list({})).rejects.toBe(error);
  });

  it.each(['brands', 'models', 'vehicles'] as const)('rejects invalid %s removal targets before sending HTTP', async (resource) => {
    await expect(fleetClient[resource].remove('../other-record')).rejects.toBeInstanceOf(ZodError);

    expect(httpClient.delete).not.toHaveBeenCalled();
  });

  it.each([
    { resource: 'brands', id: BRAND_ID },
    { resource: 'models', id: MODEL_ID },
    { resource: 'vehicles', id: VEHICLE_ID },
  ] as const)('accepts a successful empty response when removing $resource', async ({ resource, id }) => {
    jest.mocked(httpClient.delete).mockResolvedValueOnce({ status: 204 });

    await expect(fleetClient[resource].remove(id)).resolves.toBeUndefined();
    expect(httpClient.delete).toHaveBeenCalledWith(`/${resource}/${id}`);
  });
});
