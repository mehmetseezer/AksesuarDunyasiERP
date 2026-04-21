import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { UsedProductService } from './used-product.service';
import { CreateUsedProductDto } from './dto/create-used-product.dto';
import { UpdateUsedProductDto } from './dto/update-used-product.dto';
import { UsedProductQueryDto } from './dto/used-product-query.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { CompanyId } from '../../auth/decorators/company.decorator';
import { Role, UsedStatus } from '@prisma/client';

@ApiTags('products')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('used-products')
export class UsedProductController {
  constructor(private readonly usedProductService: UsedProductService) {}

  @Post()
  @Roles(Role.ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'Yeni ikinci el ürün ekle (Admin/Manager)' })
  @ApiResponse({ status: 201, description: 'Ürün oluşturuldu' })
  @ApiResponse({ status: 409, description: 'IMEI zaten kayıtlı' })
  create(
    @CompanyId() companyId: number,
    @Body() dto: CreateUsedProductDto,
  ) {
    return this.usedProductService.create(companyId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Tüm ikinci el ürünleri listele (sayfalama)' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'status', enum: UsedStatus, required: false })
  findAll(
    @CompanyId() companyId: number,
    @Query() query: UsedProductQueryDto,
  ) {
    if (query.status) {
      return this.usedProductService.findByStatus(companyId, query.status, query);
    }
    return this.usedProductService.findAll(companyId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'ID ile ikinci el ürün getir' })
  @ApiResponse({ status: 404, description: 'Ürün bulunamadı' })
  findOne(
    @CompanyId() companyId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.usedProductService.findOne(companyId, id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'İkinci el ürün bilgilerini güncelle (Admin/Manager)' })
  @ApiResponse({ status: 200, description: 'Güncelleme başarılı' })
  @ApiResponse({ status: 404, description: 'Ürün bulunamadı' })
  @ApiResponse({ status: 409, description: 'IMEI çakışması' })
  update(
    @CompanyId() companyId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUsedProductDto,
  ) {
    return this.usedProductService.update(companyId, id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'İkinci el ürünü sil (soft delete) - Sadece Admin' })
  @ApiResponse({ status: 204, description: 'Silme başarılı' })
  @ApiResponse({ status: 403, description: 'Yetkisiz erişim' })
  @ApiResponse({ status: 404, description: 'Ürün bulunamadı' })
  async remove(
    @CompanyId() companyId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    await this.usedProductService.remove(companyId, id);
  }
}