import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUsedProductDto } from './dto/create-used-product.dto';
import { UpdateUsedProductDto } from './dto/update-used-product.dto';
import { MovementType, UsedStatus } from '@prisma/client';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { PaginatedResult } from '../../common/interfaces/pagination.interface';

@Injectable()
export class UsedProductService {
  constructor(private prisma: PrismaService) {}

  async create(companyId: number, dto: CreateUsedProductDto) {
    const existing = await this.prisma.usedProduct.findUnique({
      where: {
        company_id_imei: {
          company_id: companyId,
          imei: dto.imei,
        },
      },
    });

    if (existing) {
      throw new ConflictException('Bu IMEI numarası zaten sistemde kayıtlı');
    }

    const product = await this.prisma.usedProduct.create({
      data: {
        company_id: companyId,
        ...dto,
      },
    });

    if (product.status === UsedStatus.IN_STOCK) {
      await this.prisma.stockMovement.create({
        data: {
          company_id: companyId,
          used_product_id: product.id,
          type: MovementType.IN,
          quantity: 1,
          reason: 'Ürün stoğa eklendi',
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
      this.prisma.usedProduct.findMany({
        where: {
          company_id: companyId,
          deleted_at: null,
        },
        orderBy: { name: 'asc' },
        skip,
        take: limit,
      }),
      this.prisma.usedProduct.count({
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

  async findByStatus(
    companyId: number,
    status: UsedStatus,
    pagination: PaginationDto,
  ): Promise<PaginatedResult<any>> {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.usedProduct.findMany({
        where: {
          company_id: companyId,
          status,
          deleted_at: null,
        },
        orderBy: { name: 'asc' },
        skip,
        take: limit,
      }),
      this.prisma.usedProduct.count({
        where: {
          company_id: companyId,
          status,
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
    const product = await this.prisma.usedProduct.findFirst({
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

  async update(companyId: number, id: number, dto: UpdateUsedProductDto) {
    const product = await this.prisma.usedProduct.findFirst({
      where: { id, company_id: companyId, deleted_at: null },
    });

    if (!product) {
      throw new NotFoundException('Ürün bulunamadı');
    }

    if (dto.imei && dto.imei !== product.imei) {
      const existing = await this.prisma.usedProduct.findUnique({
        where: {
          company_id_imei: {
            company_id: companyId,
            imei: dto.imei,
          },
        },
      });
      if (existing) {
        throw new ConflictException('Bu IMEI numarası zaten sistemde kayıtlı');
      }
    }

    const oldStatus = product.status;
    const newStatus = dto.status !== undefined ? dto.status : oldStatus;

    const updated = await this.prisma.usedProduct.update({
      where: { id },
      data: dto,
    });

    if (newStatus !== oldStatus) {
      let movementType: MovementType | null = null;
      let reason = '';

      if (newStatus === UsedStatus.IN_STOCK && oldStatus !== UsedStatus.IN_STOCK) {
        movementType = MovementType.IN;
        reason = 'Ürün stoğa geri alındı';
      } else if (newStatus !== UsedStatus.IN_STOCK && oldStatus === UsedStatus.IN_STOCK) {
        movementType = MovementType.OUT;
        reason = `Ürün durumu değişti: ${newStatus}`;
      }

      if (movementType) {
        await this.prisma.stockMovement.create({
          data: {
            company_id: companyId,
            used_product_id: id,
            type: movementType,
            quantity: 1,
            reason,
          },
        });
      }
    }

    return updated;
  }

  async remove(companyId: number, id: number) {
    const product = await this.prisma.usedProduct.findFirst({
      where: { id, company_id: companyId, deleted_at: null },
    });

    if (!product) {
      throw new NotFoundException('Ürün bulunamadı');
    }

    return this.prisma.usedProduct.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  }
}