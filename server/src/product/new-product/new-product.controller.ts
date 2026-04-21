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
import { NewProductService } from './new-product.service';
import { CreateNewProductDto } from './dto/create-new-product.dto';
import { UpdateNewProductDto } from './dto/update-new-product.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { CompanyId } from '../../auth/decorators/company.decorator';
import { Role } from '@prisma/client';

@ApiTags('products')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('new-products')
export class NewProductController {
  constructor(private readonly newProductService: NewProductService) {}

  @Post()
  @Roles(Role.ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'Yeni sıfır ürün ekle (Admin/Manager)' })
  @ApiResponse({ status: 201, description: 'Ürün oluşturuldu' })
  @ApiResponse({ status: 409, description: 'Barkod zaten kayıtlı' })
  create(
    @CompanyId() companyId: number,
    @Body() dto: CreateNewProductDto,
  ) {
    return this.newProductService.create(companyId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Tüm sıfır ürünleri listele (sayfalama)' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  findAll(
    @CompanyId() companyId: number,
    @Query() pagination: PaginationDto,
  ) {
    return this.newProductService.findAll(companyId, pagination);
  }

  @Get(':id')
  @ApiOperation({ summary: 'ID ile sıfır ürün getir' })
  @ApiResponse({ status: 404, description: 'Ürün bulunamadı' })
  findOne(
    @CompanyId() companyId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.newProductService.findOne(companyId, id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.MANAGER)
  @ApiOperation({ summary: 'Sıfır ürün bilgilerini güncelle (Admin/Manager)' })
  @ApiResponse({ status: 200, description: 'Güncelleme başarılı' })
  @ApiResponse({ status: 404, description: 'Ürün bulunamadı' })
  @ApiResponse({ status: 409, description: 'Barkod çakışması' })
  update(
    @CompanyId() companyId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateNewProductDto,
  ) {
    return this.newProductService.update(companyId, id, dto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Sıfır ürünü sil (soft delete) - Sadece Admin' })
  @ApiResponse({ status: 204, description: 'Silme başarılı' })
  @ApiResponse({ status: 403, description: 'Yetkisiz erişim' })
  @ApiResponse({ status: 404, description: 'Ürün bulunamadı' })
  async remove(
    @CompanyId() companyId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    await this.newProductService.remove(companyId, id);
  }
}