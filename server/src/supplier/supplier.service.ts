import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PaginatedResult } from '../common/interfaces/pagination.interface';

@Injectable()
export class SupplierService {
  constructor(private prisma: PrismaService) {}

  async create(companyId: number, dto: CreateSupplierDto) {
    const existing = await this.prisma.supplier.findFirst({
      where: {
        company_id: companyId,
        name: dto.name,
        deleted_at: null,
      },
    });

    if (existing) {
      throw new ConflictException('Bu isimde bir tedarikçi zaten kayıtlı');
    }

    return this.prisma.supplier.create({
      data: {
        ...dto,
        company_id: companyId,
        total_debt: 0,
      },
    });
  }

  async findAll(
    companyId: number,
    pagination: PaginationDto,
  ): Promise<PaginatedResult<any>> {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [data, total, statsData] = await Promise.all([
      this.prisma.supplier.findMany({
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
          total_debt: true,
        },
      }),
      this.prisma.supplier.count({
        where: {
          company_id: companyId,
          deleted_at: null,
        },
      }),
      this.prisma.supplier.aggregate({
        where: { company_id: companyId, deleted_at: null },
        _sum: { total_debt: true },
      }),
    ]);

    // Pozitif ve negatif bakiyeleri ayrı ayrı hesaplamak için ek sorgular
    const [debtSum, receivableSum] = await Promise.all([
      this.prisma.supplier.aggregate({
        where: { company_id: companyId, deleted_at: null, total_debt: { gt: 0 } },
        _sum: { total_debt: true },
      }),
      this.prisma.supplier.aggregate({
        where: { company_id: companyId, deleted_at: null, total_debt: { lt: 0 } },
        _sum: { total_debt: true },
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
      stats: {
        totalDebt: debtSum._sum.total_debt || 0,
        totalReceivable: Math.abs(Number(receivableSum._sum.total_debt || 0)),
        balance: statsData._sum.total_debt || 0,
      },
    } as any;
  }

  async findOne(companyId: number, id: number) {
    const supplier = await this.prisma.supplier.findFirst({
      where: {
        id,
        company_id: companyId,
        deleted_at: null,
      },
      include: {
        purchases: {
          take: 5,
          orderBy: { created_at: 'desc' },
        },
      },
    });

    if (!supplier) {
      throw new NotFoundException('Tedarikçi bulunamadı');
    }

    return supplier;
  }

  async update(companyId: number, id: number, dto: UpdateSupplierDto) {
    const supplier = await this.prisma.supplier.findFirst({
      where: { id, company_id: companyId, deleted_at: null },
    });

    if (!supplier) {
      throw new NotFoundException('Tedarikçi bulunamadı');
    }

    if (dto.name && dto.name !== supplier.name) {
      const nameExists = await this.prisma.supplier.findFirst({
        where: {
          company_id: companyId,
          name: dto.name,
          deleted_at: null,
          NOT: { id },
        },
      });
      if (nameExists) {
        throw new ConflictException('Bu isimde başka bir tedarikçi mevcut');
      }
    }

    return this.prisma.supplier.update({
      where: { id },
      data: dto,
    });
  }

  async remove(companyId: number, id: number) {
    const supplier = await this.prisma.supplier.findFirst({
      where: { id, company_id: companyId, deleted_at: null },
    });

    if (!supplier) {
      throw new NotFoundException('Tedarikçi bulunamadı');
    }

    return this.prisma.supplier.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  }

  async paySupplier(companyId: number, id: number, amount: number, employeeId: number, description?: string) {
    if (amount <= 0) {
      throw new BadRequestException('Ödenecek tutar 0 dan büyük olmalıdır');
    }

    const supplier = await this.prisma.supplier.findFirst({
      where: { id, company_id: companyId, deleted_at: null },
    });

    if (!supplier) throw new NotFoundException('Tedarikçi bulunamadı');

    return this.prisma.$transaction(async (tx) => {
      // 1. Tedarikçiye ait tüm tamamlanmış alımları getir
      const allPurchases = await tx.purchase.findMany({
        where: {
          company_id: companyId,
          supplier_id: id,
          status: 'COMPLETED',
        },
        orderBy: { created_at: 'asc' },
      });

      // 2. Sadece borcu kalanları filtrele
      const unpaidPurchases = allPurchases.filter(p => Number(p.paid_amount) < Number(p.total_amount));

      let remainingPayment = amount;

      for (const purchase of unpaidPurchases) {
        if (remainingPayment <= 0) break;

        const purchaseDebt = Number(purchase.total_amount) - Number(purchase.paid_amount);
        const paymentForThis = Math.min(remainingPayment, purchaseDebt);

        await tx.purchase.update({
          where: { id: purchase.id },
          data: {
            paid_amount: { increment: paymentForThis },
          },
        });

        remainingPayment -= paymentForThis;
      }

      // Find cash register
      let register = await tx.cashRegister.findUnique({
        where: { company_id: companyId },
      });

      if (!register) {
        register = await tx.cashRegister.create({
          data: { company_id: companyId, balance: 0 },
        });
      }

      // Update supplier total debt
      const updatedSupplier = await tx.supplier.update({
        where: { id },
        data: {
          total_debt: {
            decrement: amount,
          },
        },
      });

      // Update cash register balance
      await tx.cashRegister.update({
        where: { id: register.id },
        data: {
          balance: {
            decrement: amount,
          },
        },
      });

      // Create transaction record
      await tx.cashTransaction.create({
        data: {
          company_id: companyId,
          cash_register_id: register.id,
          type: 'SUPPLIER_PAYMENT',
          amount: amount,
          description: description || `${supplier.name} - Tedarikçi Ödemesi (Kronolojik Düzeltme)`,
          reference_id: supplier.id,
        },
      });

      // Create Expense record
      await tx.expense.create({
        data: {
          company_id: companyId,
          employee_id: employeeId,
          title: `Tedarikçi Ödemesi: ${supplier.name}`,
          amount: amount,
          category: 'ALIM',
          description: description || `${supplier.name} şirketine yapılan borç ödemesi`,
        },
      });

      return updatedSupplier;
    });
  }
}