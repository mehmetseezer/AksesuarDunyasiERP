import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { LedgerType, Prisma, AuditAction } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PaginatedResult } from '../common/interfaces/pagination.interface';
import { Response } from 'express';
import { streamExcelSheet } from '../common/utils/excel.util';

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
      throw new ConflictException(
        'Bu telefon numarası ile kayıtlı müşteri zaten mevcut',
      );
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
    search?: string,
  ): Promise<PaginatedResult<any>> {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const where: Prisma.CustomerWhereInput = {
      company_id: companyId,
      deleted_at: null,
    };

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { phone: { contains: search } },
        { identity_no: { contains: search } },
      ];
    }

    const [data, total, statsData, debtSum, creditSum] = await Promise.all([
      this.prisma.customer.findMany({
        where,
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
        where,
      }),
      this.prisma.customer.aggregate({
        where,
        _sum: { balance: true },
        _count: { id: true },
      }),
      this.prisma.customer.aggregate({
        where: { ...where, balance: { gt: 0 } },
        _sum: { balance: true },
        _count: { id: true },
      }),
      this.prisma.customer.aggregate({
        where: { ...where, balance: { lt: 0 } },
        _sum: { balance: true },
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
        totalBalance: statsData._sum.balance || 0,
        totalDebt: debtSum._sum.balance || 0,
        totalCredit: Math.abs(Number(creditSum._sum.balance || 0)),
        debtorCount: debtSum._count.id || 0,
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
        sales: {
          orderBy: { created_at: 'desc' },
          include: {
            items: {
              include: {
                bulkProduct: { select: { brand: true, model: true } },
                singleDevice: { select: { name: true, imei: true } },
              },
            },
            employee: { select: { name: true } },
          },
        },
        purchases: {
          orderBy: { created_at: 'desc' },
          include: {
            items: {
              include: {
                bulkProduct: { select: { brand: true, model: true } },
                singleDevice: { select: { name: true, imei: true } },
              },
            },
            employee: { select: { name: true } },
          },
        },
        trades: {
          orderBy: { created_at: 'desc' },
          include: {
            sale: {
              include: {
                items: {
                  include: {
                    bulkProduct: { select: { brand: true, model: true } },
                    singleDevice: { select: { name: true, imei: true } },
                  },
                },
              },
            },
            purchase: {
              include: {
                items: {
                  include: {
                    bulkProduct: { select: { brand: true, model: true } },
                    singleDevice: { select: { name: true, imei: true } },
                  },
                },
              },
            },
            employee: { select: { name: true } },
          },
        },
        returns: {
          orderBy: { created_at: 'desc' },
          include: {
            items: {
              include: {
                bulkProduct: { select: { brand: true, model: true } },
                singleDevice: { select: { name: true, imei: true } },
              },
            },
            employee: { select: { name: true } },
          },
        },
        ledgers: {
          take: 50,
          orderBy: { created_at: 'desc' },
        },
      },
    });

    if (!customer) {
      throw new NotFoundException('Müşteri bulunamadı');
    }

    const calculatedBalance = await this.getCustomerBalance(id);

    return {
      ...customer,
      calculated_balance: calculatedBalance,
    };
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
        throw new ConflictException(
          'Bu telefon numarası başka bir müşteriye ait',
        );
      }
    }

    return this.prisma.customer.update({
      where: { id },
      data: dto,
    });
  }

  async getCustomerBalance(customerId: number): Promise<number> {
    const aggregate = await this.prisma.customerLedger.aggregate({
      where: { customer_id: customerId },
      _sum: { amount: true },
    });
    return Number(aggregate._sum.amount || 0);
  }

  async remove(companyId: number, id: number, employeeId: number) {
    const customer = await this.prisma.customer.findFirst({
      where: { id, company_id: companyId, deleted_at: null },
    });

    if (!customer) {
      throw new NotFoundException('Müşteri bulunamadı');
    }

    if (Number(customer.balance) !== 0) {
      throw new BadRequestException(
        'Bakiyesi sıfır olmayan bir müşteri silinemez. Lütfen önce borç/alacak hesabını kapatın.',
      );
    }


    return this.prisma.$transaction(async (tx) => {
      const originalPhone = customer.phone;
      const deletedCustomer = await tx.customer.update({
        where: { id },
        data: { 
          deleted_at: new Date(),
          phone: `${customer.phone}_deleted_${Date.now()}`
        },
      });

      // Log the delete event to the EventStore for undo support
      await tx.eventStore.create({
        data: {
          company_id: companyId,
          aggregate_type: 'CUSTOMER_DELETE',
          aggregate_id: id,
          event_type: 'CREATED',
          employee_id: employeeId,
          payload: {
            customer_id: id,
            original_phone: originalPhone,
            name: customer.name,
          },
        },
      });

      return deletedCustomer;
    });
  }

  async cancelCustomerDelete(companyId: number, id: number, employeeId: number) {
    const customer = await this.prisma.customer.findFirst({
      where: { id, company_id: companyId },
    });

    if (!customer) {
      throw new NotFoundException('Müşteri bulunamadı');
    }

    if (customer.deleted_at === null) {
      throw new BadRequestException('Bu müşteri zaten silinmemiş');
    }

    // Retrieve original phone number from EventStore
    const deleteEvent = await this.prisma.eventStore.findFirst({
      where: {
        company_id: companyId,
        aggregate_type: 'CUSTOMER_DELETE',
        aggregate_id: id,
        event_type: 'CREATED',
      },
      orderBy: { created_at: 'desc' },
    });

    if (!deleteEvent) {
      throw new NotFoundException('Silme işlemine ait olay kaydı bulunamadı.');
    }

    const payload = deleteEvent.payload as any;
    const originalPhone = payload?.original_phone || customer.phone.split('_deleted_')[0];

    // Check if another active customer with same phone exists
    const existing = await this.prisma.customer.findFirst({
      where: {
        company_id: companyId,
        phone: originalPhone,
        deleted_at: null,
        NOT: { id },
      },
    });

    if (existing) {
      throw new ConflictException(
        'Aynı telefon numarasına sahip başka bir aktif müşteri mevcut, geri alma iptal edildi.',
      );
    }

    // Restore the customer
    return this.prisma.customer.update({
      where: { id },
      data: {
        deleted_at: null,
        phone: originalPhone,
      },
    });
  }

  async payCustomer(
    companyId: number,
    id: number,
    amount: number,
    employeeId: number,
    description?: string,
  ) {
    if (amount <= 0)
      throw new BadRequestException('Tutar 0 dan büyük olmalıdır');
    const customer = await this.prisma.customer.findFirst({
      where: { id, company_id: companyId, deleted_at: null },
    });
    if (!customer) throw new NotFoundException('Müşteri bulunamadı');

    return this.prisma.$transaction(async (tx) => {
      let register = await tx.cashRegister.findUnique({
        where: { company_id: companyId },
      });
      if (!register)
        register = await tx.cashRegister.create({
          data: { company_id: companyId, balance: 0 },
        });

      // Müşterinin bize sattığı borçlu alımları kapatmak için allocations
      const unpaidPurchases = await tx.purchase.findMany({
        where: {
          company_id: companyId,
          customer_id: id,
          status: 'COMPLETED',
        },
        orderBy: { created_at: 'asc' },
      });
      const purchasesToAllocate = unpaidPurchases.filter(
        (p) => Number(p.paid_amount) < Number(p.total_amount),
      );

      let remainingPayment = amount;
      const allocationsToCreate: { purchaseId: number; amount: number }[] = [];

      for (const purchase of purchasesToAllocate) {
        if (remainingPayment <= 0) break;

        const purchaseDebt =
          Number(purchase.total_amount) - Number(purchase.paid_amount);
        const paymentForThis = Math.min(remainingPayment, purchaseDebt);

        await tx.purchase.update({
          where: { id: purchase.id },
          data: {
            paid_amount: { increment: paymentForThis },
          },
        });

        allocationsToCreate.push({
          purchaseId: purchase.id,
          amount: paymentForThis,
        });

        remainingPayment -= paymentForThis;
      }

      await tx.customerLedger.create({
        data: {
          company_id: companyId,
          customer_id: id,
          type: LedgerType.CUSTOMER_PAYMENT,
          amount: amount,
          description: description || 'Müşteriye Ödeme',
        },
      });

      const updatedCustomer = await tx.customer.update({
        where: { id },
        data: { balance: { increment: amount } },
      });

      await tx.cashRegister.update({
        where: { id: register.id },
        data: { balance: { decrement: amount } },
      });

      const newTransaction = await tx.cashTransaction.create({
        data: {
          company_id: companyId,
          cash_register_id: register.id,
          type: 'PURCHASE_PAYMENT',
          amount: amount,
          description:
            description || `${customer.name} - Müşteriye Borç Ödemesi`,
          reference_id: customer.id,
        },
      });

      for (const alloc of allocationsToCreate) {
        await tx.purchasePaymentAllocation.create({
          data: {
            purchase_id: alloc.purchaseId,
            cash_transaction_id: newTransaction.id,
            amount: alloc.amount,
          },
        });
      }

      await tx.expense.create({
        data: {
          company_id: companyId,
          employee_id: employeeId,
          title: `Müşteri Ödemesi: ${customer.name}`,
          amount: amount,
          category: 'ALIM',
          description:
            description || `${customer.name} kişisine yapılan borç ödemesi`,
        },
      });

      await tx.eventStore.create({
        data: {
          company_id: companyId,
          aggregate_type: 'CUSTOMER_PAYMENT',
          aggregate_id: newTransaction.id,
          event_type: 'CREATED',
          employee_id: employeeId,
          payload: {
            transaction_id: newTransaction.id,
            customer_id: customer.id,
            amount: Number(amount),
            type: 'PAYMENT',
          },
        },
      });

      return updatedCustomer;
    });
  }

  async receivePayment(
    companyId: number,
    id: number,
    amount: number,
    employeeId: number,
    description?: string,
  ) {
    if (amount <= 0)
      throw new BadRequestException('Tutar 0 dan büyük olmalıdır');
    const customer = await this.prisma.customer.findFirst({
      where: { id, company_id: companyId, deleted_at: null },
    });
    if (!customer) throw new NotFoundException('Müşteri bulunamadı');

    return this.prisma.$transaction(async (tx) => {
      let register = await tx.cashRegister.findUnique({
        where: { company_id: companyId },
      });
      if (!register)
        register = await tx.cashRegister.create({
          data: { company_id: companyId, balance: 0 },
        });

      // Müşterinin bizden aldığı borçlu satışları kapatmak için allocations
      const unpaidSales = await tx.sale.findMany({
        where: {
          company_id: companyId,
          customer_id: id,
          status: 'COMPLETED',
        },
        orderBy: { created_at: 'asc' },
      });
      const salesToAllocate = unpaidSales.filter(
        (s) => Number(s.paid_amount) < Number(s.total_amount),
      );

      let remainingPayment = amount;
      const allocationsToCreate: { saleId: number; amount: number }[] = [];

      for (const sale of salesToAllocate) {
        if (remainingPayment <= 0) break;

        const saleDebt = Number(sale.total_amount) - Number(sale.paid_amount);
        const paymentForThis = Math.min(remainingPayment, saleDebt);

        await tx.sale.update({
          where: { id: sale.id },
          data: {
            paid_amount: { increment: paymentForThis },
          },
        });

        allocationsToCreate.push({
          saleId: sale.id,
          amount: paymentForThis,
        });

        remainingPayment -= paymentForThis;
      }

      await tx.customerLedger.create({
        data: {
          company_id: companyId,
          customer_id: id,
          type: LedgerType.CUSTOMER_PAYMENT,
          amount: -amount,
          description: description || 'Müşteriden Tahsilat',
        },
      });

      const updatedCustomer = await tx.customer.update({
        where: { id },
        data: { balance: { decrement: amount } },
      });

      await tx.cashRegister.update({
        where: { id: register.id },
        data: { balance: { increment: amount } },
      });

      const newTransaction = await tx.cashTransaction.create({
        data: {
          company_id: companyId,
          cash_register_id: register.id,
          type: 'CUSTOMER_PAYMENT',
          amount: amount,
          description: description || `${customer.name} - Tahsilat`,
          reference_id: customer.id,
        },
      });

      for (const alloc of allocationsToCreate) {
        await tx.customerPaymentAllocation.create({
          data: {
            sale_id: alloc.saleId,
            cash_transaction_id: newTransaction.id,
            amount: alloc.amount,
          },
        });
      }

      await tx.income.create({
        data: {
          company_id: companyId,
          employee_id: employeeId,
          title: `Müşteri Tahsilatı: ${customer.name}`,
          amount: amount,
          category: 'ALACAK TAHSİLATI',
          description:
            description || `${customer.name} kişisinden yapılan tahsilat`,
        },
      });

      await tx.eventStore.create({
        data: {
          company_id: companyId,
          aggregate_type: 'CUSTOMER_PAYMENT',
          aggregate_id: newTransaction.id,
          event_type: 'CREATED',
          employee_id: employeeId,
          payload: {
            transaction_id: newTransaction.id,
            customer_id: customer.id,
            amount: Number(amount),
            type: 'RECEIPT',
          },
        },
      });

      return updatedCustomer;
    });
  }

  async cancelCustomerPayment(
    companyId: number,
    transactionId: number,
    employeeId: number,
    reason: string,
  ) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Ödeme işlemini bul
      const transaction = await tx.cashTransaction.findFirst({
        where: {
          id: transactionId,
          company_id: companyId,
          type: { in: ['CUSTOMER_PAYMENT', 'PURCHASE_PAYMENT'] },
        },
      });

      if (!transaction) {
        throw new NotFoundException('Ödeme/Tahsilat kaydı bulunamadı');
      }

      const customerId = transaction.reference_id;
      const paymentAmount = Number(transaction.amount);

      if (!customerId) {
        throw new BadRequestException('İşlem kaydında müşteri referansı eksik');
      }

      // 2. Müşteriyi kontrol et
      const customer = await tx.customer.findFirst({
        where: { id: customerId, company_id: companyId, deleted_at: null },
      });
      if (!customer) throw new NotFoundException('Müşteri bulunamadı');

      const isReceived = transaction.type === 'CUSTOMER_PAYMENT';

      // 3. İlgili Gelir / Gider Kaydını Bul ve Sil
      if (isReceived) {
        const income = await tx.income.findFirst({
          where: {
            company_id: companyId,
            title: `Müşteri Tahsilatı: ${customer.name}`,
            amount: paymentAmount,
            category: 'ALACAK TAHSİLATI',
            deleted_at: null,
            created_at: {
              gte: new Date(transaction.created_at.getTime() - 60 * 60 * 1000),
              lte: new Date(transaction.created_at.getTime() + 60 * 60 * 1000),
            },
          },
        });
        if (income) {
          await tx.income.update({
            where: { id: income.id },
            data: { deleted_at: new Date() },
          });
        }
      } else {
        const expense = await tx.expense.findFirst({
          where: {
            company_id: companyId,
            title: `Müşteri Ödemesi: ${customer.name}`,
            amount: paymentAmount,
            category: 'ALIM',
            deleted_at: null,
            created_at: {
              gte: new Date(transaction.created_at.getTime() - 60 * 60 * 1000),
              lte: new Date(transaction.created_at.getTime() + 60 * 60 * 1000),
            },
          },
        });
        if (expense) {
          await tx.expense.update({
            where: { id: expense.id },
            data: { deleted_at: new Date() },
          });
        }
      }

      // 4. Tahsisatları GERİ AL
      if (isReceived) {
        // CustomerPaymentAllocation'ları oku ve Sale paid_amount değerlerini azalt
        const allocations = await tx.customerPaymentAllocation.findMany({
          where: { cash_transaction_id: transactionId },
        });

        for (const allocation of allocations) {
          await tx.sale.update({
            where: { id: allocation.sale_id },
            data: {
              paid_amount: { decrement: allocation.amount },
            },
          });
        }

        await tx.customerPaymentAllocation.deleteMany({
          where: { cash_transaction_id: transactionId },
        });
      } else {
        // PurchasePaymentAllocation'ları oku ve Purchase paid_amount değerlerini azalt
        const allocations = await tx.purchasePaymentAllocation.findMany({
          where: { cash_transaction_id: transactionId },
        });

        for (const allocation of allocations) {
          await tx.purchase.update({
            where: { id: allocation.purchase_id },
            data: {
              paid_amount: { decrement: allocation.amount },
            },
          });
        }

        await tx.purchasePaymentAllocation.deleteMany({
          where: { cash_transaction_id: transactionId },
        });
      }

      // 5. Müşteri Bakiyesini Düzelt ve Ledger Ters Kaydı At
      const ledgerAmount = isReceived ? paymentAmount : -paymentAmount; // Orijinal bakiye değişiminin tam tersi
      const updatedCustomer = await tx.customer.update({
        where: { id: customerId },
        data: {
          balance: {
            increment: ledgerAmount,
          },
        },
      });

      await tx.customerLedger.create({
        data: {
          company_id: companyId,
          customer_id: customerId,
          type: LedgerType.CUSTOMER_PAYMENT,
          amount: ledgerAmount,
          description: `İPTAL: #${transactionId} nolu işlemin iptali - Gerekçe: ${reason}`,
        },
      });

      // 6. Kasa Bakiyesini Düzelt
      const register = await tx.cashRegister.findUnique({
        where: { company_id: companyId },
      });

      if (register) {
        await tx.cashRegister.update({
          where: { id: register.id },
          data: {
            balance: {
              decrement: isReceived ? paymentAmount : -paymentAmount,
            },
          },
        });
      }

      // 7. Ters Kasa Hareketi Oluştur (Tarihsel tutarlılık için)
      await tx.cashTransaction.create({
        data: {
          company_id: companyId,
          cash_register_id: register.id,
          type: isReceived ? 'REFUND_OUT' : 'OTHER_INCOME',
          amount: paymentAmount,
          description: `İŞLEM İPTALİ: #${transactionId} nolu işlemin iptali - Gerekçe: ${reason}`,
          reference_id: customerId,
        },
      });

      // Orijinal ödeme işlemini iptal olarak işaretle
      await tx.cashTransaction.update({
        where: { id: transactionId },
        data: {
          description: `[İPTAL EDİLDİ] ${transaction.description} - İptal Gerekçesi: ${reason}`,
        },
      });

      // 8. Denetim Günlüğü (Audit Log)
      await tx.auditLog.create({
        data: {
          company_id: companyId,
          employee_id: employeeId,
          action: isReceived ? AuditAction.INCOME_DELETE : AuditAction.EXPENSE_DELETE,
          entity: 'CustomerPayment',
          entity_id: transactionId,
          old_value: { amount: paymentAmount, type: transaction.type, description: transaction.description },
          new_value: { status: 'CANCELLED', reason },
        },
      });

      return updatedCustomer;
    });
  }

  async findSales(companyId: number, id: number, pagination: PaginationDto) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.sale.findMany({
        where: { company_id: companyId, customer_id: id },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
        include: {
          items: {
            include: {
              bulkProduct: { select: { brand: true, model: true } },
              singleDevice: { select: { name: true, imei: true } },
            },
          },
          employee: { select: { name: true } },
        },
      }),
      this.prisma.sale.count({
        where: { company_id: companyId, customer_id: id },
      }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findPurchases(
    companyId: number,
    id: number,
    pagination: PaginationDto,
  ) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.purchase.findMany({
        where: { company_id: companyId, customer_id: id },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
        include: {
          items: {
            include: {
              bulkProduct: { select: { brand: true, model: true } },
              singleDevice: { select: { name: true, imei: true } },
            },
          },
          employee: { select: { name: true } },
        },
      }),
      this.prisma.purchase.count({
        where: { company_id: companyId, customer_id: id },
      }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findTrades(companyId: number, id: number, pagination: PaginationDto) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.trade.findMany({
        where: { company_id: companyId, customer_id: id },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
        include: {
          sale: {
            include: {
              items: {
                include: {
                  bulkProduct: { select: { brand: true, model: true } },
                  singleDevice: { select: { name: true, imei: true } },
                },
              },
            },
          },
          purchase: {
            include: {
              items: {
                include: {
                  bulkProduct: { select: { brand: true, model: true } },
                  singleDevice: { select: { name: true, imei: true } },
                },
              },
            },
          },
          employee: { select: { name: true } },
        },
      }),
      this.prisma.trade.count({
        where: { company_id: companyId, customer_id: id },
      }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findReturns(companyId: number, id: number, pagination: PaginationDto) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.return.findMany({
        where: { company_id: companyId, customer_id: id },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
        include: {
          items: {
            include: {
              bulkProduct: { select: { brand: true, model: true } },
              singleDevice: { select: { name: true, imei: true } },
            },
          },
          employee: { select: { name: true } },
        },
      }),
      this.prisma.return.count({
        where: { company_id: companyId, customer_id: id },
      }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findPayments(companyId: number, id: number, pagination: PaginationDto) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.cashTransaction.findMany({
        where: {
          company_id: companyId,
          reference_id: id,
          type: {
            in: [
              'CUSTOMER_PAYMENT',
              'PURCHASE_PAYMENT',
              'REFUND_OUT',
              'SALE_INCOME',
            ],
          },
        },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.cashTransaction.count({
        where: {
          company_id: companyId,
          reference_id: id,
          type: {
            in: [
              'CUSTOMER_PAYMENT',
              'PURCHASE_PAYMENT',
              'REFUND_OUT',
              'SALE_INCOME',
            ],
          },
        },
      }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async exportExcel(
    companyId: number,
    employeeId: number,
    query: any,
    res: Response,
  ): Promise<void> {
    const { search } = query;

    const where: Prisma.CustomerWhereInput = {
      company_id: companyId,
      deleted_at: null,
    };

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { phone: { contains: search } },
        { identity_no: { contains: search } },
      ];
    }

    const data = await this.prisma.customer.findMany({
      where,
      orderBy: { name: 'asc' },
      select: {
        name: true,
        phone: true,
        identity_no: true,
        balance: true,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        company_id: companyId,
        employee_id: employeeId,
        action: AuditAction.REPORT_EXPORT,
        entity: 'Customer',
        new_value: { query, count: data.length },
      },
    });

    const columns = [
      { header: 'Müşteri Adı / Unvanı', key: 'name', width: 30 },
      { header: 'Telefon No', key: 'phone', width: 20 },
      { header: 'TCKN / Vergi No', key: 'identity_no', width: 20 },
      { header: 'Bakiye (TL)', key: 'balance', width: 18, isCurrency: true },
      { header: 'Bakiye Durumu', key: 'status', width: 18 },
    ];

    const formattedData = data.map((c) => {
      const balanceVal = Number(c.balance);
      let status = 'Dengede';
      if (balanceVal > 0) {
        status = 'Alacaklı (Biz Borçluyuz)';
      } else if (balanceVal < 0) {
        status = 'Borçlu (Biz Alacaklıyız)';
      }
      return {
        name: c.name,
        phone: c.phone || '',
        identity_no: c.identity_no || '',
        balance: Math.abs(balanceVal), // Show absolute amount in currency, let state specify direction
        status,
      };
    });

    await streamExcelSheet(res, 'Müşteriler', columns, formattedData);
  }
}
