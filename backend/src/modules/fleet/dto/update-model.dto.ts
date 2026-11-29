import { ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';

import { CreateModelDto } from './create-model.dto';

export class UpdateModelDto extends PartialType(
  OmitType(CreateModelDto, ['brandId'] as const),
  { skipNullProperties: false },
) {
  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  @IsOptional()
  @IsUUID()
  brandId?: string | null;
}
