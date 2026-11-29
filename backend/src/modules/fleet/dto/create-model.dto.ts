import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsUUID,
  MaxLength,
  ValidateIf,
} from 'class-validator';

import { MODEL_NAME_MAX_LENGTH } from '../../../shared/validation/fleet.schema';

export class CreateModelDto {
  @ApiProperty({
    description: 'Nome do modelo. / Model name.',
    example: 'MegaBus Horizon',
    maxLength: MODEL_NAME_MAX_LENGTH,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(MODEL_NAME_MAX_LENGTH)
  name!: string;

  @ApiPropertyOptional({
    description:
      'Identificador da marca associada (UUID, opcional). / Associated brand identifier (UUID, optional).',
    example: 'b2c3d4e5-6f70-4812-9a3b-4c5d6e7f8a9b',
    format: 'uuid',
  })
  @ValidateIf((_object: unknown, value: unknown) => value !== undefined)
  @IsUUID()
  brandId?: string;
}
