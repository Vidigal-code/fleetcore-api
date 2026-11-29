import { act, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { httpClient } from '@/shared/api/http-client';
import { BrandManagementBoard, ModelManagementBoard } from '@/widgets/fleet/reference-data-board';
import { VehicleWorkbench } from '@/widgets/fleet/vehicle-workbench';
import { useReferenceDataBoard } from '@/widgets/fleet/reference-data-board/model/use-reference-data-board';
import { useVehicleWorkbench } from '@/widgets/fleet/vehicle-workbench/model/use-vehicle-workbench';

const timestamp = '2026-01-10T12:00:00.000Z';
const brand = { id: '11111111-1111-4111-8111-111111111111', name: 'Volare', createdAt: timestamp, updatedAt: timestamp, createdBy: 'aivacol' };
const model = { ...brand, id: '22222222-2222-4222-8222-222222222222', name: 'Fly', brandId: brand.id };

jest.mock('@/shared/api/http-client', () => ({
  httpClient: { get: jest.fn(), post: jest.fn(), patch: jest.fn(), delete: jest.fn() },
}));

describe('fleet management flows', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.mocked(httpClient.get).mockResolvedValue({ data: [] });
  });

  it('preserves brand input and explains a rejected duplicate registration', async () => {
    jest.mocked(httpClient.post).mockRejectedValue(Object.assign(new AxiosError('Request failed with status code 409'), {
      response: { status: 409, data: { message: 'Brand already exists' } },
    }));
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><BrandManagementBoard /></QueryClientProvider>);
    const name = screen.getByRole('textbox', { name: 'Marca' });
    fireEvent.change(name, { target: { value: 'Volare' } });

    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar marca' }));

    await waitFor(() => expect(httpClient.post).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByText('Brand already exists')).toBeVisible());
    expect(name).toHaveValue('Volare');
  });

  it('preserves a vehicle registration after an HTTP failure', async () => {
    const responses: Record<string, unknown> = {
      '/brands': [brand], '/models': [model], '/vehicles': { items: [], total: 0, page: 1, limit: 3 },
    };
    jest.mocked(httpClient.get).mockImplementation(async (url) => ({ data: responses[url] }));
    jest.mocked(httpClient.post).mockRejectedValue(new Error('Connection lost'));
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><VehicleWorkbench /></QueryClientProvider>);
    await waitFor(() => expect(screen.getAllByRole('combobox', { name: /Modelo/ })).toHaveLength(2));
    fireEvent.click(screen.getAllByRole('combobox', { name: /Modelo/ })[0]);
    fireEvent.click(await within(screen.getByRole('listbox')).findByText('Fly'));
    fireEvent.change(screen.getByRole('textbox', { name: 'Placa Mercosul' }), { target: { value: 'BRA1A23' } });
    fireEvent.change(screen.getByRole('textbox', { name: 'Chassis' }), { target: { value: '9BG116GW04C400001' } });
    fireEvent.change(screen.getByRole('textbox', { name: 'Renavam' }), { target: { value: '12345678901' } });

    fireEvent.click(screen.getByRole('button', { name: 'Registrar veículo' }));

    expect(await screen.findByText('Connection lost')).toBeVisible();
    expect(screen.getByRole('textbox', { name: 'Placa Mercosul' })).toHaveValue('BRA1A23');
    expect(screen.getByRole('textbox', { name: 'Renavam' })).toHaveValue('12345678901');
  });

  it('creates a model without sending a null brand and clears the saved form', async () => {
    jest.mocked(httpClient.post).mockResolvedValue({ data: { ...model, name: 'Independent', brandId: null } });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><ModelManagementBoard /></QueryClientProvider>);
    const name = screen.getByRole('textbox', { name: 'Modelo' });
    fireEvent.change(name, { target: { value: 'Independent' } });

    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar modelo' }));

    expect(await screen.findByText('Modelo cadastrado com sucesso.')).toBeVisible();
    expect(httpClient.post).toHaveBeenCalledWith('/models', { name: 'Independent', brandId: undefined });
    expect(name).toHaveValue('');
  });

  it('keeps a model draft when registration fails', async () => {
    jest.mocked(httpClient.post).mockRejectedValue(new Error('Model already exists'));
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><ModelManagementBoard /></QueryClientProvider>);
    const name = screen.getByRole('textbox', { name: 'Modelo' });
    fireEvent.change(name, { target: { value: 'Fly' } });

    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar modelo' }));

    expect(await screen.findByText('Model already exists')).toBeVisible();
    expect(name).toHaveValue('Fly');
  });

  it('removes the brand association when an edited model is saved without a brand', async () => {
    jest.mocked(httpClient.patch).mockResolvedValue({ data: { ...model, brandId: null } });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: Readonly<{ children: ReactNode }>) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(useReferenceDataBoard, { wrapper });
    act(() => result.current[1].selectModel(model));

    await act(async () => { await result.current[1].updateModel({ name: 'Fly', brandId: undefined }); });

    expect(httpClient.patch).toHaveBeenCalledWith(`/models/${model.id}`, { name: 'Fly', brandId: null });
    expect(result.current[0].editingModel).toBeNull();
  });

  it.each([
    { Board: BrandManagementBoard, count: '1 marca(s)' },
    { Board: ModelManagementBoard, count: '1 modelo(s)' },
    { Board: VehicleWorkbench, count: '0 registro(s)' },
  ])('shows a failed consultation and lets the user retry $count', async ({ Board, count }) => {
    jest.mocked(httpClient.get).mockRejectedValue(new Error('Consulta indisponível'));
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={client}><Board /></QueryClientProvider>);

    expect(await screen.findByRole('alert')).toHaveTextContent('Consulta indisponível');
    expect(screen.queryByText('Nenhum veículo encontrado com estes filtros.')).not.toBeInTheDocument();
    const responses: Record<string, unknown> = {
      '/brands': [brand], '/models': [model], '/vehicles': { items: [], total: 0, page: 1, limit: 3 },
    };
    jest.mocked(httpClient.get).mockImplementation(async (url) => ({ data: responses[url] }));
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));

    expect(await screen.findByText(count)).toBeVisible();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('returns to the last available page after its final vehicle is deleted', async () => {
    const vehicle = {
      ...brand, id: '33333333-3333-4333-8333-333333333333', licensePlate: 'BRA1A23',
      chassis: '9BG116GW04C400001', renavam: '12345678901', year: 2024, modelId: model.id,
    };
    let deleted = false;
    jest.mocked(httpClient.delete).mockImplementation(async () => { deleted = true; return { status: 204 }; });
    jest.mocked(httpClient.get).mockImplementation(async (url, config) => {
      if (url === '/brands') return { data: [brand] };
      if (url === '/models') return { data: [model] };
      const parameters = config?.params as { page?: number } | undefined;
      const page = parameters?.page ?? 1;
      return { data: { items: deleted && page === 2 ? [] : [vehicle], total: deleted ? 1 : 2, page, limit: 1 } };
    });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: Readonly<{ children: ReactNode }>) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(useVehicleWorkbench, { wrapper });
    act(() => result.current[1].applyFilters({ page: 2, limit: 1 }));
    await waitFor(() => expect(result.current[0].collection.page).toBe(2));

    await act(async () => { await result.current[1].deleteVehicle(vehicle.id); });

    await waitFor(() => expect(result.current[0].collection.page).toBe(1));
    expect(result.current[0].collection.items).toHaveLength(1);
  });
});
