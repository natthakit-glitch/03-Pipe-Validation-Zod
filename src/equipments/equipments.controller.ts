import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { EquipmentsService } from './equipments.service.js';
import {
  createEquipmentSchema,
  equipmentQuerySchema,
  updateEquipmentSchema,
  type EquipmentInput,
  type EquipmentQuery,
  type EquipmentUpdate,
} from './equipments.schemas.js';

@Controller({ path: 'equipments', version: '1' })
export class EquipmentsController {
  constructor(private readonly equipmentsService: EquipmentsService) {}

  @Get()
  findAll(@Query({ schema: equipmentQuerySchema }) query: EquipmentQuery) {
    return this.equipmentsService.findAll(
      query.category,
      query.status,
      query.page,
      query.limit,
    );
  }

  @Get('search')
  search(@Query('q') query?: string) {
    if (!query || query.trim() === '') {
      throw new BadRequestException('ต้องระบุคำค้น q ใน Query String');
    }
    return { data: this.equipmentsService.search(query) };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.equipmentsService.findOne(id);
  }

  @Post()
  create(
    @Body({ schema: createEquipmentSchema })
    dto: EquipmentInput,
  ) {
    return this.equipmentsService.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body({ schema: updateEquipmentSchema }) dto: EquipmentUpdate,
  ) {
    return this.equipmentsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.equipmentsService.remove(id);
  }
}