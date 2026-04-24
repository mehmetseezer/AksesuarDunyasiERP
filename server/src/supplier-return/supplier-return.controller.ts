import { Controller, Get, Post, Body, Query, UseGuards, Request } from '@nestjs/common';
import { SupplierReturnService } from './supplier-return.service';
import { CreateSupplierReturnDto } from './dto/create-supplier-return.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('supplier-return')
@UseGuards(JwtAuthGuard)
export class SupplierReturnController {
  constructor(private readonly supplierReturnService: SupplierReturnService) {}

  @Post()
  create(@Request() req, @Body() createSupplierReturnDto: CreateSupplierReturnDto) {
    return this.supplierReturnService.create(req.user.companyId, req.user.userId, createSupplierReturnDto);
  }

  @Get()
  findAll(@Request() req, @Query('page') page?: number, @Query('limit') limit?: number) {
    return this.supplierReturnService.findAll(req.user.companyId, { page, limit });
  }

  @Get(':id')
  findOne(@Request() req, @Query('id') id: string) {
    return this.supplierReturnService.findOne(req.user.companyId, +id);
  }
}
