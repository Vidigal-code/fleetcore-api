import {
  modelEntitySchema,
  updateModelSchema,
} from '../../../src/shared/validation/fleet.schema';

describe('Fleet response schemas', () => {
  it('accepts an explicit null brand when unlinking an existing model', () => {
    expect(updateModelSchema.parse({ brandId: null })).toEqual({
      brandId: null,
    });
  });

  it('accepts a model response without an associated brand', () => {
    const model = {
      id: '8a0a01fb-9e49-44ed-b75c-1bb78b02d471',
      name: 'Cargo',
      brandId: null,
      createdAt: '2026-01-01T10:00:00Z',
      updatedAt: '2026-01-01T10:00:00-03:00',
      createdBy: 'aivacol',
    };

    expect(modelEntitySchema.parse(model)).toEqual(model);
  });
});
