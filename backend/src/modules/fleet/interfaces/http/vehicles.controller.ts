import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';

import { CurrentUser } from '../../../auth/decorators/current-user.decorator';
import { Roles } from '../../../auth/decorators/roles.decorator';
import { UserRole } from '../../../users/domain/user-role.enum';
import type { JwtPayload } from '../../../auth/domain/jwt-payload.interface';
import { resolveActor } from '../../../auth/utils/actor.util';
import { VehiclesService } from '../../application/vehicles.service';
import { CreateVehicleDto } from '../../dto/create-vehicle.dto';
import { QueryVehiclesDto } from '../../dto/query-vehicles.dto';
import { UpdateVehicleDto } from '../../dto/update-vehicle.dto';
import {
  toVehicleResponse,
  type VehicleResponse,
} from './presenters/vehicle.presenter';
import {
  ApiCreated,
  ApiOk,
  ApiProtectedErrors,
  ApiResourceNotFound,
  ApiTraceHeaders,
} from '../../../../apps/api/swagger/api-docs.decorators';

const VEHICLE_ID_PARAM = {
  name: 'id',
  description: 'Identificador do veículo (UUID). / Vehicle identifier (UUID).',
  format: 'uuid',
} as const;

@ApiTags('Fleet')
@ApiBearerAuth()
@ApiProtectedErrors()
@ApiTraceHeaders()
@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  @Get()
  @ApiOperation({ summary: 'Buscar veículos / Search vehicles' })
  @ApiOk('Lista paginada de veículos.', 'Paginated list of vehicles.')
  async search(@Query() query: QueryVehiclesDto): Promise<{
    items: VehicleResponse[];
    total: number;
    page: number;
    limit: number;
  }> {
    const result = await this.vehiclesService.search(query);
    return {
      ...result,
      items: result.items.map(toVehicleResponse),
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar veículo por ID / Retrieve vehicle by id' })
  @ApiParam(VEHICLE_ID_PARAM)
  @ApiOk('Veículo encontrado.', 'Vehicle found.')
  @ApiResourceNotFound('Veículo', 'Vehicle')
  async find(@Param('id', ParseUUIDPipe) id: string): Promise<VehicleResponse> {
    const vehicle = await this.vehiclesService.findById(id);
    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }
    return toVehicleResponse(vehicle);
  }

  @Roles(UserRole.Admin)
  @Post()
  @ApiOperation({ summary: 'Cadastrar veículo / Create vehicle' })
  @ApiCreated('Veículo criado.', 'Vehicle created.')
  async create(
    @Body() dto: CreateVehicleDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<VehicleResponse> {
    const vehicle = await this.vehiclesService.create(dto, resolveActor(user));
    return toVehicleResponse(vehicle);
  }

  @Roles(UserRole.Admin)
  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar veículo / Update vehicle' })
  @ApiParam(VEHICLE_ID_PARAM)
  @ApiOk('Veículo atualizado.', 'Vehicle updated.')
  @ApiResourceNotFound('Veículo', 'Vehicle')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateVehicleDto,
  ): Promise<VehicleResponse> {
    const vehicle = await this.vehiclesService.update(id, dto);
    return toVehicleResponse(vehicle);
  }

  @Roles(UserRole.Admin)
  @Delete(':id')
  @ApiOperation({ summary: 'Remover veículo / Delete vehicle' })
  @ApiParam(VEHICLE_ID_PARAM)
  @ApiOk('Veículo removido.', 'Vehicle removed.')
  @ApiResourceNotFound('Veículo', 'Vehicle')
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.vehiclesService.remove(id);
  }
}
