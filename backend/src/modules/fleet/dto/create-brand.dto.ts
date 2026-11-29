import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

import { BRAND_NAME_MAX_LENGTH } from '../../../shared/validation/fleet.schema';

export class CreateBrandDto {
  @ApiProperty({
    description: 'Nome da marca. / Brand name.',
    example: 'Aivacol',
    maxLength: BRAND_NAME_MAX_LENGTH,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(BRAND_NAME_MAX_LENGTH)
  name!: string;
}
