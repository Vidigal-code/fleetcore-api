import { fireEvent, render, screen } from '@testing-library/react';

import { InputField } from '@/shared/ui/input-field';
import { SelectField } from '@/shared/ui/select-field';
import { VehicleForm } from '@/features/vehicles/manage/ui/vehicle-form';

it('keeps labels independent when forms reuse the same field names', () => {
  render(<>
    <InputField name="licensePlate" label="Placa do veículo" />
    <InputField name="licensePlate" label="Filtro por placa" />
    <SelectField name="modelId" label="Modelo do veículo" options={[]} />
    <SelectField name="modelId" label="Filtro de modelo" options={[]} />
  </>);

  expect(screen.getByRole('textbox', { name: 'Placa do veículo' })).toBeVisible();
  expect(screen.getByRole('textbox', { name: 'Filtro por placa' })).toBeVisible();
  expect(screen.getByRole('combobox', { name: 'Modelo do veículo' })).toBeVisible();
  expect(screen.getByRole('combobox', { name: 'Filtro de modelo' })).toBeVisible();
});

it.each([1900, 1970, 2099, 2100])('allows the contract-supported vehicle year %s', (year) => {
  render(<VehicleForm mode="create" brands={[]} models={[]} onSubmit={jest.fn()} />);
  const field = screen.getByRole('spinbutton', { name: 'Ano' });

  fireEvent.change(field, { target: { value: String(year) } });

  expect(field).toBeValid();
});

it.each([1899, 2101])('rejects a vehicle year outside the contract: %s', (year) => {
  render(<VehicleForm mode="create" brands={[]} models={[]} onSubmit={jest.fn()} />);
  const field = screen.getByRole('spinbutton', { name: 'Ano' });

  fireEvent.change(field, { target: { value: String(year) } });

  expect(field).toBeInvalid();
});
