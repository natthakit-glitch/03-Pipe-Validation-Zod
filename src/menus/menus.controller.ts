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
import {
  createMenuSchema,
  menuQuerySchema,
  updateMenuSchema,
  type MenuInput,
  type MenuQuery,
  type MenuUpdate,
} from './menus.schemas.js';
import { MenusService } from './menus.service.js';

@Controller({ path: 'menus', version: '1' })
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  @Get()
  findAll(@Query({ schema: menuQuerySchema }) query: MenuQuery) {
    return this.menusService.findAll(
      query.category,
      query.shop,
      query.maxPrice,
      query.page,
      query.limit,
    );
  }

  @Get('search')
  search(@Query('q') query?: string) {
    if (!query || query.trim() === '') {
      throw new BadRequestException('ต้องระบุคำค้น q ใน Query String');
    }
    return { data: this.menusService.search(query) };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.menusService.findOne(id);
  }

  @Post()
  create(@Body({ schema: createMenuSchema }) dto: MenuInput) {
    return this.menusService.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body({ schema: updateMenuSchema }) dto: MenuUpdate,
  ) {
    return this.menusService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.menusService.remove(id);
  }
}