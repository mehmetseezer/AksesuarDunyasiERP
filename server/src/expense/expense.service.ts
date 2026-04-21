import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PaginatedResult } from '../common/interfaces/pagination.interface';
import { CashTransactionType, AuditAction } from '@prisma/client';

@Injectable()
export class ExpenseService {
  constructor(private prisma: PrismaService) {}

  async create(companyId: number, employeeId: number, dto: CreateExpenseDto) {
    const cashRegister = await this.prisma.cashRegister.findUnique({
      where: { company_id: companyId },
    });

    if (!cashRegister) {
      throw new BadRequestException('Kasa bulunamadı, önce bir kasa kaydı oluşturmalısınız');
    }

    if (cashRegister.balance.lessThan(dto.amount)) {
      throw new BadRequestException('Kasa bakiyesi yetersiz');
    }

    return this.prisma.$transaction(async (tx) => {
      const expense = await tx.expense.create({
        data: {
          company_id: companyId,
          employee_id: dto.employee_id || employeeId,
          title: dto.title,
          amount: dto.amount,
          category: dto.category || 'GENEL',
          description: dto.description,
        },
      });

      await tx.cashRegister.update({
        where: { company_id: companyId },
        data: { balance: { decrement: dto.amount } },
      });

      await tx.cashTransaction.create({
        data: {
          company_id: companyId,
          cash_register_id: cashRegister.id,
          type: CashTransactionType.EXPENSE_OUT,
          amount: dto.amount,
          reference_id: expense.id,
          description: `Gider: ${dto.title}`,
        },
      });

      // Sadece gider oluşturma logu tutuluyor
      await tx.auditLog.create({
        data: {
          company_id: companyId,
          employee_id: employeeId,
          action: AuditAction.EXPENSE_CREATE,
          entity: 'Expense',
          entity_id: expense.id,
          new_value: { title: dto.title, amount: dto.amount },
        },
      });

      return expense;
    });
  }

  async findAll(
    companyId: number,
    pagination: PaginationDto,
  ): Promise<PaginatedResult<any>> {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.expense.findMany({
        where: {
          company_id: companyId,
          deleted_at: null,
        },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
        include: {
          employee: { select: { name: true, id: true } },
        },
      }),
      this.prisma.expense.count({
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
    const expense = await this.prisma.expense.findFirst({
      where: {
        id,
        company_id: companyId,
        deleted_at: null,
      },
      include: {
        employee: { select: { name: true, id: true } },
      },
    });

    if (!expense) {
      throw new NotFoundException('Gider kaydı bulunamadı');
    }

    return expense;
  }

  async update(companyId: number, id: number, dto: UpdateExpenseDto) {
    const expense = await this.prisma.expense.findFirst({
      where: {
        id,
        company_id: companyId,
        deleted_at: null,
      },
    });

    if (!expense) {
      throw new NotFoundException('Gider kaydı bulunamadı');
    }

    return this.prisma.expense.update({
      where: { id },
      data: {
        title: dto.title,
        amount: dto.amount,
        category: dto.category,
        description: dto.description,
      },
    });
  }

  async remove(companyId: number, id: number) {
    const expense = await this.prisma.expense.findFirst({
      where: {
        id,
        company_id: companyId,
        deleted_at: null,
      },
    });

    if (!expense) {
      throw new NotFoundException('Gider kaydı bulunamadı');
    }

    return this.prisma.expense.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  }
}