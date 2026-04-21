import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PaginatedResult } from '../common/interfaces/pagination.interface';

@Injectable()
export class CustomerService {
  constructor(private prisma: PrismaService) {}

  async create(companyId: number, dto: CreateCustomerDto) {
    const existing = await this.prisma.customer.findFirst({
      where: {
        company_id: companyId,
        phone: dto.phone,
        deleted_at: null,
      },
    });

    if (existing) {
      throw new ConflictException('Bu telefon numarası ile kayıtlı müşteri zaten mevcut');
    }

    return this.prisma.customer.create({
      data: {
        ...dto,
        company_id: companyId,
      },
    });
  }

  async findAll(
    companyId: number,
    pagination: PaginationDto,
  ): Promise<PaginatedResult<any>> {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.customer.findMany({
        where: {
          company_id: companyId,
          deleted_at: null,
        },
        orderBy: { name: 'asc' },
        skip,
        take: limit,
        select: {
          id: true,
          name: true,
          phone: true,
          identity_no: true,
          balance: true,
          created_at: true,
          updated_at: true,
        },
      }),
      this.prisma.customer.count({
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
    const customer = await this.prisma.customer.findFirst({
      where: {
        id,
        company_id: companyId,
        deleted_at: null,
      },
      include: {
        sales: { take: 5, orderBy: { created_at: 'desc' } },
      },
    });

    if (!customer) {
      throw new NotFoundException('Müşteri bulunamadı');
    }

    return customer;
  }

  async update(companyId: number, id: number, dto: UpdateCustomerDto) {
    const customer = await this.prisma.customer.findFirst({
      where: { id, company_id: companyId, deleted_at: null },
    });

    if (!customer) {
      throw new NotFoundException('Müşteri bulunamadı');
    }

    if (dto.phone && dto.phone !== customer.phone) {
      const phoneExists = await this.prisma.customer.findFirst({
        where: {
          company_id: companyId,
          phone: dto.phone,
          deleted_at: null,
          NOT: { id },
        },
      });
      if (phoneExists) {
        throw new ConflictException('Bu telefon numarası başka bir müşteriye ait');
      }
    }

    return this.prisma.customer.update({
      where: { id },
      data: dto,
    });
  }

  async remove(companyId: number, id: number) {
    const customer = await this.prisma.customer.findFirst({
      where: { id, company_id: companyId, deleted_at: null },
    });

    if (!customer) {
      throw new NotFoundException('Müşteri bulunamadı');
    }

    return this.prisma.customer.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  }
}