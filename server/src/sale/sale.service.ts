import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSaleDto } from './dto/create-sale.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PaginatedResult } from '../common/interfaces/pagination.interface';
import {
  DeviceStatus,
  MovementType,
  CashTransactionType,
  ItemStatus,
  AuditAction,
} from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class SaleService {
  constructor(private prisma: PrismaService) {}

  async create(companyId: number, employeeId: number, dto: CreateSaleDto) {
    const targetEmployeeId = dto.employee_id || employeeId;

    return this.prisma.$transaction(async (tx) => {
      // 1. Ürünleri ve Maliyetleri Hesapla
      let totalAmount = 0;
      let totalCost = 0;

      const bulkProductUpdates = [];
      const singleDeviceUpdates = [];

      // Bulk Products
      for (const item of dto.items.filter((i) => i.bulk_product_id)) {
        const product = await tx.bulkProduct.findFirst({
          where: { id: item.bulk_product_id, company_id: companyId },
        });

        if (!product || product.quantity < item.quantity) {
          throw new BadRequestException(
            `Yetersiz stok: ${product?.brand} ${product?.model}`,
          );
        }

        totalAmount += Number(item.unit_price) * item.quantity;
        totalCost += Number(product.purchase_price) * item.quantity;

        bulkProductUpdates.push({
          id: item.bulk_product_id,
          quantity: item.quantity,
        });
      }

      // Single Devices
      for (const item of dto.items.filter((i) => i.single_device_id)) {
        const device = await tx.singleDevice.findFirst({
          where: { id: item.single_device_id, company_id: companyId },
        });

        if (!device || device.status !== DeviceStatus.IN_STOCK) {
          throw new BadRequestException(`Cihaz stokta değil: ${device?.name}`);
        }

        totalAmount += Number(item.unit_price) * item.quantity;
        totalCost += Number(device.purchase_price) * item.quantity;

        singleDeviceUpdates.push({
          id: item.single_device_id,
          newStatus: DeviceStatus.SOLD,
        });
      }

      const profit = totalAmount - totalCost;

      // 2. Satış Kaydını Oluştur
      const sale = await tx.sale.create({
        data: {
          company_id: companyId,
          employee_id: targetEmployeeId,
          customer_id: dto.customer_id,
          total_amount: totalAmount,
          paid_amount: dto.paid_amount,
          profit: profit,
          description: dto.description,
        },
      });

      // 3. Satış Kalemlerini Oluştur
      for (const item of dto.items) {
        await tx.saleItem.create({
          data: {
            sale_id: sale.id,
            bulk_product_id: item.bulk_product_id,
            single_device_id: item.single_device_id,
            quantity: item.quantity,
            unit_price: item.unit_price,
            status: ItemStatus.NORMAL,
          },
        });
      }

      // 3.5 Müşteri bilgisini al
      let customerName = 'Anonim';
      if (dto.customer_id) {
        const customer = await tx.customer.findUnique({ where: { id: dto.customer_id } });
        if (customer) customerName = customer.name;
      }

      // 4. Stok Güncelle
      for (const update of bulkProductUpdates) {
        await tx.bulkProduct.update({
          where: { id: update.id },
          data: { quantity: { decrement: update.quantity } },
        });

        await tx.stockMovement.create({
          data: {
            company_id: companyId,
            bulk_product_id: update.id,
            type: MovementType.OUT,
            quantity: update.quantity,
            reason: `Satış #${sale.id}: ${customerName} kişisine satıldı`,
          },
        });
      }

      for (const update of singleDeviceUpdates) {
        await tx.singleDevice.update({
          where: { id: update.id },
          data: { status: update.newStatus },
        });

        await tx.stockMovement.create({
          data: {
            company_id: companyId,
            single_device_id: update.id,
            type: MovementType.OUT,
            quantity: 1,
            reason: `Satış #${sale.id}: ${customerName} kişisine satıldı`,
          },
        });
      }

      // 5. Müşteri Bakiyesi
      const remaining = totalAmount - dto.paid_amount;
      if (dto.customer_id && remaining !== 0) {
        await tx.customer.update({
          where: { id: dto.customer_id },
          data: { balance: { increment: remaining } },
        });
      }

      // 6. Kasa İşlemleri
      const cashRegister = await tx.cashRegister.upsert({
        where: { company_id: companyId },
        update: {},
        create: { company_id: companyId, balance: 0 },
      });

      await tx.cashRegister.update({
        where: { id: cashRegister.id },
        data: { balance: { increment: dto.paid_amount } },
      });

      await tx.cashTransaction.create({
        data: {
          company_id: companyId,
          cash_register_id: cashRegister.id,
          type: CashTransactionType.SALE_INCOME,
          amount: dto.paid_amount,
          reference_id: sale.id,
          description: `Satış #${sale.id}`,
        },
      });

      // Gelir Kaydı Oluştur
      await tx.income.create({
        data: {
          company_id: companyId,
          employee_id: targetEmployeeId,
          title: `Satış Geliri #${sale.id}`,
          amount: dto.paid_amount,
          category: 'SATIŞ',
          description: `Müşteri ID: ${dto.customer_id || 'Anonim'}`,
        },
      });

      // 7. Tedarikçiye aktarım (Redirection)
      if (dto.supplier_id && dto.supplier_amount && dto.supplier_amount > 0) {
        await tx.supplier.update({
          where: { id: dto.supplier_id },
          data: { total_debt: { decrement: dto.supplier_amount } },
        });

        await tx.cashRegister.update({
          where: { id: cashRegister.id },
          data: { balance: { decrement: dto.supplier_amount } },
        });

        await tx.cashTransaction.create({
          data: {
            company_id: companyId,
            cash_register_id: cashRegister.id,
            type: CashTransactionType.SUPPLIER_PAYMENT,
            amount: dto.supplier_amount,
            reference_id: sale.id,
            description: `Tedarikçiye Aktarım (Satış #${sale.id})`,
          },
        });
      }

      // 8. Komisyon Hesapla
      const rule = await tx.commissionRule.findFirst({
        where: { company_id: companyId, employee_id: targetEmployeeId, is_active: true },
        orderBy: { min_profit: 'desc' },
      });

      if (rule && profit >= Number(rule.min_profit)) {
        let commissionAmount = 0;
        if (rule.type === 'PERCENTAGE') {
          commissionAmount = (profit * Number(rule.value)) / 100;
        } else {
          commissionAmount = Number(rule.value);
        }

        await tx.commission.create({
          data: {
            employee_id: targetEmployeeId,
            sale_id: sale.id,
            rule_id: rule.id,
            rule_snapshot: {
              name: rule.name,
              type: rule.type,
              value: rule.value.toString(),
            },
            amount: commissionAmount,
          },
        });

        await tx.employee.update({
          where: { id: targetEmployeeId },
          data: { commission_balance: { increment: commissionAmount } },
        });
      }

      // 9. Audit Log
      await tx.auditLog.create({
        data: {
          company_id: companyId,
          employee_id: employeeId,
          action: AuditAction.SALE_CREATE,
          entity: 'Sale',
          entity_id: sale.id,
          new_value: { total_amount: totalAmount, profit: profit },
        },
      });

      return sale;
    });
  }

  async findAll(
    companyId: number,
    pagination: PaginationDto,
  ): Promise<PaginatedResult<any>> {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.sale.findMany({
        where: { company_id: companyId },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
        include: {
          customer: { select: { name: true, id: true } },
          employee: { select: { name: true, id: true } },
          items: {
            include: {
              bulkProduct: true,
              singleDevice: true,
            },
          },
        },
      }),
      this.prisma.sale.count({
        where: { company_id: companyId },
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
    const sale = await this.prisma.sale.findFirst({
      where: { id, company_id: companyId },
      include: {
        customer: true,
        employee: { select: { name: true, id: true } },
        items: {
          include: {
            bulkProduct: true,
            singleDevice: true,
          },
        },
        returns: true,
      },
    });

    if (!sale) {
      throw new NotFoundException('Satış bulunamadı');
    }

    return sale;
  }

  async updatePayment(companyId: number, id: number, newAmount: number, employeeId: number) {
    const sale = await this.prisma.sale.findFirst({
      where: { id, company_id: companyId },
    });

    if (!sale) throw new NotFoundException('Satış bulunamadı');
    if (sale.status === 'RETURNED') throw new BadRequestException('İade edilmiş satışın ödemesi değiştirilemez');

    const oldAmount = Number(sale.paid_amount);
    const diff = newAmount - oldAmount;

    if (diff === 0) return sale;

    return this.prisma.$transaction(async (tx) => {
      // 1. Satışı güncelle
      const updatedSale = await tx.sale.update({
        where: { id },
        data: { paid_amount: newAmount },
      });

      // 2. Kasayı güncelle
      await tx.cashRegister.update({
        where: { company_id: companyId },
        data: { balance: { increment: diff } },
      });

      // 3. Müşteri bakiyesini güncelle (Müşteri borcu azalırsa bakiye azalır)
      if (sale.customer_id) {
        await tx.customer.update({
          where: { id: sale.customer_id },
          data: { balance: { decrement: diff } },
        });
      }

      // 4. Nakit hareket kaydı oluştur
      await tx.cashTransaction.create({
        data: {
          company_id: companyId,
          cash_register_id: (await tx.cashRegister.findUnique({ where: { company_id: companyId } })).id,
          type: 'OTHER_INCOME', // Veya düzeltme tipi
          amount: diff,
          description: `Satış #${id} ödeme düzeltmesi (${oldAmount} -> ${newAmount})`,
          reference_id: id,
        },
      });

      return updatedSale;
    });
  }
}