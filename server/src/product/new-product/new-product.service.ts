import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateNewProductDto } from './dto/create-new-product.dto';
import { UpdateNewProductDto } from './dto/update-new-product.dto';
import { MovementType } from '@prisma/client';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { PaginatedResult } from '../../common/interfaces/pagination.interface';

@Injectable()
export class NewProductService {
  constructor(private prisma: PrismaService) {}

  async create(companyId: number, dto: CreateNewProductDto) {
    let barcode = dto.barcode;
    if (!barcode) {
      barcode = `868${Date.now()}`;
    }

    const existing = await this.prisma.newProduct.findFirst({
      where: {
        company_id: companyId,
        barcode: barcode,
        deleted_at: null,
      },
    });
    
    if (existing) {
      throw new ConflictException('Bu barkod zaten kayıtlı');
    }

    const product = await this.prisma.newProduct.create({
      data: {
        company_id: companyId,
        ...dto,
        barcode,
      },
    });

    if (product.quantity > 0) {
      await this.prisma.stockMovement.create({
        data: {
          company_id: companyId,
          new_product_id: product.id,
          type: MovementType.IN,
          quantity: product.quantity,
          reason: 'Başlangıç stoku',
        },
      });
    }

    return product;
  }

  async findAll(
    companyId: number,
    pagination: PaginationDto,
  ): Promise<PaginatedResult<any>> {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.newProduct.findMany({
        where: {
          company_id: companyId,
          deleted_at: null,
        },
        orderBy: [{ brand: 'asc' }, { model: 'asc' }],
        skip,
        take: limit,
      }),
      this.prisma.newProduct.count({
        where: {
          company_id: companyId,
          deleted_at: null,
        },
      }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(companyId: number, id: number) {
    const product = await this.prisma.newProduct.findFirst({
      where: {
        id,
        company_id: companyId,
        deleted_at: null,
      },
      include: {
        stockMovements: {
          orderBy: { created_at: 'desc' },
          take: 10,
        },
      },
    });

    if (!product) {
      throw new NotFoundException('Ürün bulunamadı');
    }

    return product;
  }

  async update(companyId: number, id: number, dto: UpdateNewProductDto) {
    const product = await this.prisma.newProduct.findFirst({
      where: { id, company_id: companyId, deleted_at: null },
    });

    if (!product) {
      throw new NotFoundException('Ürün bulunamadı');
    }

    if (dto.barcode && dto.barcode !== product.barcode) {
      const existing = await this.prisma.newProduct.findFirst({
        where: {
          company_id: companyId,
          barcode: dto.barcode,
          deleted_at: null,
          NOT: { id },
        },
      });
      if (existing) {
        throw new ConflictException('Bu barkod zaten başka bir üründe kullanılıyor');
      }
    }

    const oldQuantity = product.quantity;
    const newQuantity = dto.quantity !== undefined ? dto.quantity : oldQuantity;

    const updated = await this.prisma.newProduct.update({
      where: { id },
      data: dto,
    });

    if (newQuantity !== oldQuantity) {
      const diff = newQuantity - oldQuantity;
      await this.prisma.stockMovement.create({
        data: {
          company_id: companyId,
          new_product_id: id,
          type: diff > 0 ? MovementType.IN : MovementType.OUT,
          quantity: Math.abs(diff),
          reason: 'Manuel stok düzeltmesi',
        },
      });
    }

    return updated;
  }

  async remove(companyId: number, id: number) {
    const product = await this.prisma.newProduct.findFirst({
      where: { id, company_id: companyId, deleted_at: null },
    });

    if (!product) {
      throw new NotFoundException('Ürün bulunamadı');
    }

    return this.prisma.newProduct.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  }
}