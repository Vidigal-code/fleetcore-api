import { z } from 'zod';

import { requiredNumber, requiredTrimmedString, requiredUuid } from '@/shared/lib/zod-helpers';
import {
  LICENSE_PLATE_REGEX,
  VEHICLE_YEAR_MIN,
  VEHICLE_YEAR_MAX,
} from '@/shared/schemas';

export const vehicleSchema = z.object({
  licensePlate: requiredTrimmedString('Informe a placa.').regex(
    LICENSE_PLATE_REGEX,
    'Placa no padrão Mercosul (AAA1B23).',
  ),
  chassis: requiredTrimmedString('Informe o chassis.').min(5, 'Chassis inválido.'),
  renavam: requiredTrimmedString('Informe o Renavam.').min(5, 'Renavam inválido.'),
  year: requiredNumber('Informe o ano.')
    .int({ error: 'Ano inválido.' })
    .min(VEHICLE_YEAR_MIN, { error: `Ano mínimo: ${VEHICLE_YEAR_MIN}.` })
    .max(VEHICLE_YEAR_MAX, { error: `Ano máximo: ${VEHICLE_YEAR_MAX}.` }),
  modelId: requiredUuid('Selecione um modelo.', 'Modelo inválido.'),
});

export type VehicleFormValues = z.infer<typeof vehicleSchema>;
