import { loginSchema } from '@/features/auth/login/model/login-schema';
import { recoverSchema } from '@/features/auth/recover/model/recover-schema';
import { updateProfileSchema } from '@/features/profile/update-profile/model/update-profile-schema';
import { vehicleSchema } from '@/features/vehicles/manage/model/vehicle-schema';
import { requiredUuid } from '@/shared/lib/zod-helpers';
import { createVehicleSchema, modelEntitySchema } from '@/shared/schemas';

const MODEL_ID = '8a0a01fb-9e49-44ed-b75c-1bb78b02d471';
const requiredModelId = requiredUuid('Selecione um modelo.', 'Modelo inválido.');

describe('Form validation', () => {
  it('trims a login identifier without modifying password spaces', () => {
    expect(loginSchema.parse({ identifier: ' aivacol ', password: ' secret ' })).toEqual({
      identifier: 'aivacol', password: ' secret ',
    });
  });

  it('shows the required year message when a numeric field is empty', () => {
    const result = vehicleSchema.safeParse({
      licensePlate: 'ABC1D23', chassis: 'CHASSIS', renavam: '12345678901',
      year: Number.NaN, modelId: MODEL_ID,
    });

    expect(result.error?.issues[0].message).toBe('Informe o ano.');
  });

  it('trims a selected model identifier', () => {
    expect(requiredModelId.parse(` ${MODEL_ID} `)).toBe(MODEL_ID);
  });

  it.each([
    [' ', 'Selecione um modelo.'],
    ['invalid', 'Modelo inválido.'],
  ])('reports the correct model validation for %s', (input, message) => {
    const result = requiredModelId.safeParse(input);

    expect(result.error?.issues[0].message).toBe(message);
  });

  it.each([
    ['', 'Informe o e-mail corporativo'],
    ['invalid', 'Formato de e-mail inválido'],
  ])('reports the correct recovery validation for %s', (email, message) => {
    const result = recoverSchema.safeParse({ email });

    expect(result.error?.issues[0].message).toBe(message);
  });

  it('accepts a valid recovery email', () => {
    expect(recoverSchema.parse({ email: 'driver@example.com' })).toEqual({
      email: 'driver@example.com',
    });
  });

  it('leaves a blank profile email unchanged', () => {
    expect(updateProfileSchema.parse({
      name: 'Fleet Driver', nickname: 'driver', email: '',
    })).toEqual({ name: 'Fleet Driver', nickname: 'driver', email: undefined });
  });

  it('rejects an invalid profile email', () => {
    const result = updateProfileSchema.safeParse({
      name: 'Fleet Driver', nickname: 'driver', email: 'invalid',
    });

    expect(result.error?.issues[0].message).toBe('Informe um e-mail válido');
  });
});

describe('Fleet contracts', () => {
  it.each([
    ['abc1d23', 'ABC1D23'],
    ['abc1234', 'ABC1234'],
  ])('normalizes a valid license plate %s', (licensePlate, expectedPlate) => {
    const vehicle = createVehicleSchema.parse({
      licensePlate, chassis: 'CHASSIS', renavam: '12345678901',
      year: '2026', modelId: MODEL_ID,
    });

    expect(vehicle).toMatchObject({ licensePlate: expectedPlate, year: 2026 });
  });

  it('accepts a model without a brand and timestamps with timezone offsets', () => {
    const model = {
      id: MODEL_ID, name: 'Cargo', brandId: null, createdBy: 'aivacol',
      createdAt: '2026-01-01T10:00:00Z', updatedAt: '2026-01-01T10:00:00-03:00',
    };

    expect(modelEntitySchema.parse(model)).toEqual(model);
  });
});
