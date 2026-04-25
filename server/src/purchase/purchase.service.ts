import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import { PurchaseQueryDto } from './dto/purchase-query.dto';
import { PaginatedResult } from '../common/interfaces/pagination.interface';
import { DeviceStatus, MovementType, CashTransactionType, ItemStatus, AuditAction } from '@prisma/client';

@Injectable()
export class PurchaseService {
  constructor(private prisma: PrismaService) {}

  async create(companyId: number, employeeId: number, dto: CreatePurchaseDto) {
    const targetEmployeeId = dto.employee_id || employeeId;

    return this.prisma.$transaction(async (tx) => {
      let totalAmount = 0;

      const purchase = await tx.purchase.create({
        data: {
          company_id: companyId,
          employee_id: targetEmployeeId,
          supplier_id: dto.supplier_id,
          customer_id: dto.customer_id,
          total_amount: 0,
          paid_amount: dto.paid_amount,
        },
      });

      for (const item of dto.items) {
        let bulkProductId = item.bulk_product_id;
        let singleDeviceId = item.single_device_id;

        // Yeni Ürün Oluşturma Mantığı
        if (item.is_new_product || (!bulkProductId && !singleDeviceId)) {
          if (item.type === 'bulk' || (item.brand && !item.single_device_imei)) {
            // Toptan Ürün Oluştur
            const bulk = await tx.bulkProduct.create({
              data: {
                company_id: companyId,
                brand: item.brand || 'Bilinmiyor',
                model: item.model || '',
                category: item.category || 'Genel',
                purchase_price: item.unit_cost,
                selling_price: item.unit_cost, 
                quantity: 0,
              },
            });
            bulkProductId = bulk.id;
          } else {
            // Tekil Cihaz Oluştur
            const device = await tx.singleDevice.create({
              data: {
                company_id: companyId,
                name: item.name || `${item.brand || ''} ${item.model || ''}`.trim() || 'Bilinmiyor',
                imei: item.imei || item.single_device_imei || `TEMP-${Date.now()}`,
                device_condition: item.condition || item.device_condition || 'USED',
                purchase_price: item.unit_cost,
                battery_health: item.battery_health,
                condition_note: item.condition_note,
                status: DeviceStatus.IN_STOCK,
              },
            });
            singleDeviceId = device.id;
          }
        }

        // Alım Kalemini Oluştur
        await tx.purchaseItem.create({
          data: {
            purchase_id: purchase.id,
            bulk_product_id: bulkProductId,
            single_device_id: singleDeviceId,
            quantity: item.quantity,
            unit_cost: item.unit_cost,
            status: ItemStatus.NORMAL,
          },
        });

        totalAmount += Number(item.unit_cost) * item.quantity;

        // Stok Güncelle
        if (bulkProductId) {
          await tx.bulkProduct.update({
            where: { id: bulkProductId },
            data: { quantity: { increment: item.quantity } },
          });

          await tx.stockMovement.create({
            data: {
              company_id: companyId,
              bulk_product_id: bulkProductId,
              type: MovementType.IN,
              quantity: item.quantity,
              reason: `Alım #${purchase.id}`,
            },
          });
        }

        if (singleDeviceId) {
          await tx.singleDevice.update({
            where: { id: singleDeviceId },
            data: { status: DeviceStatus.IN_STOCK },
          });

          // Kaynak bilgisini al
          let sourceName = 'Bilinmiyor';
          if (dto.supplier_id) {
            const supplier = await tx.supplier.findUnique({ where: { id: dto.supplier_id } });
            if (supplier) sourceName = supplier.name;
          } else if (dto.customer_id) {
            const customer = await tx.customer.findUnique({ where: { id: dto.customer_id } });
            if (customer) sourceName = customer.name;
          }

          await tx.stockMovement.create({
            data: {
              company_id: companyId,
              single_device_id: singleDeviceId,
              type: MovementType.IN,
              quantity: 1,
              reason: `Alım #${purchase.id}: ${sourceName} üzerinden alındı`,
            },
          });
        }
      }

      await tx.purchase.update({
        where: { id: purchase.id },
        data: { total_amount: totalAmount },
      });

      const remaining = totalAmount - dto.paid_amount;

      if (dto.supplier_id && remaining > 0) {
        await tx.supplier.update({
          where: { id: dto.supplier_id },
          data: { total_debt: { increment: remaining } },
        });
      }

      if (dto.customer_id) {
        const balanceChange = dto.paid_amount - totalAmount;
        if (balanceChange !== 0) {
          await tx.customer.update({
            where: { id: dto.customer_id },
            data: { balance: { increment: balanceChange } },
          });
        }
      }

      const cashRegister = await tx.cashRegister.upsert({
        where: { company_id: companyId },
        update: {},
        create: { company_id: companyId, balance: 0 },
      });

      await tx.cashRegister.update({
        where: { id: cashRegister.id },
        data: { balance: { decrement: dto.paid_amount } },
      });

      await tx.cashTransaction.create({
        data: {
          company_id: companyId,
          cash_register_id: cashRegister.id,
          type: CashTransactionType.PURCHASE_PAYMENT,
          amount: dto.paid_amount,
          reference_id: purchase.id,
          description: `Alım #${purchase.id}`,
        },
      });

      if (dto.paid_amount > 0) {
        await tx.expense.create({
          data: {
            company_id: companyId,
            employee_id: targetEmployeeId,
            title: `Alım Gideri #${purchase.id}`,
            amount: dto.paid_amount,
            category: 'ALIM',
            description: `Tedarikçi ID: ${dto.supplier_id || 'Anonim'}`,
          },
        });
      }

      await tx.auditLog.create({
        data: {
          company_id: companyId,
          employee_id: employeeId,
          action: AuditAction.PURCHASE_CREATE,
          entity: 'Purchase',
          entity_id: purchase.id,
          new_value: { total_amount: totalAmount },
        },
      });

      return purchase;
    });
  }

  async findAll(
    companyId: number,
    query: PurchaseQueryDto,
  ): Promise<PaginatedResult<any>> {
    const { page, limit, supplier_id, customer_id } = query;
    const skip = (page - 1) * limit;

    const where: any = { company_id: companyId };
    if (supplier_id) where.supplier_id = supplier_id;
    if (customer_id) where.customer_id = customer_id;

    const [data, total] = await Promise.all([
      this.prisma.purchase.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
        include: {
          supplier: { select: { name: true, id: true } },
          customer: { select: { name: true, id: true } },
          employee: { select: { name: true, id: true } },
          items: {
            include: {
              bulkProduct: { select: { brand: true, model: true, quantity: true } },
              singleDevice: { select: { name: true, imei: true, status: true } },
            },
          },
        },
      }),
      this.prisma.purchase.count({
        where,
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
    const purchase = await this.prisma.purchase.findFirst({
      where: { id, company_id: companyId },
      include: {
        supplier: true,
        customer: true,
        employee: { select: { name: true, id: true } },
        items: {
          include: {
            bulkProduct: true,
            singleDevice: true,
          },
        },
      },
    });

    if (!purchase) {
      throw new NotFoundException('Alım bulunamadı');
    }

    return purchase;
  }

  async updatePayment(companyId: number, id: number, newAmount: number, employeeId: number) {
    const purchase = await this.prisma.purchase.findFirst({
      where: { id, company_id: companyId },
    });

    if (!purchase) throw new NotFoundException('Alım bulunamadı');

    const oldAmount = Number(purchase.paid_amount);
    const diff = newAmount - oldAmount;

    if (diff === 0) return purchase;

    return this.prisma.$transaction(async (tx) => {
      // 1. Alımı güncelle
      const updatedPurchase = await tx.purchase.update({
        where: { id },
        data: { paid_amount: newAmount },
      });

      // 2. Kasayı güncelle (Ödenen para artarsa kasa azalır - Alım olduğu için)
      await tx.cashRegister.update({
        where: { company_id: companyId },
        data: { balance: { decrement: diff } },
      });

      // 3. Tedarikçi/Müşteri bakiyesini güncelle
      if (purchase.supplier_id) {
        await tx.supplier.update({
          where: { id: purchase.supplier_id },
          data: { total_debt: { decrement: diff } },
        });
      } else if (purchase.customer_id) {
        await tx.customer.update({
          where: { id: purchase.customer_id },
          data: { balance: { increment: diff } },
        });
      }

      // 4. Nakit hareket kaydı oluştur
      const register = await tx.cashRegister.findUnique({ where: { company_id: companyId } });
      await tx.cashTransaction.create({
        data: {
          company_id: companyId,
          cash_register_id: register.id,
          type: CashTransactionType.PURCHASE_PAYMENT,
          amount: diff,
          description: `Alım #${id} ödeme düzeltmesi (${oldAmount} -> ${newAmount})`,
          reference_id: id,
        },
      });

      // 5. Gider kaydı oluştur
      await tx.expense.create({
        data: {
          company_id: companyId,
          employee_id: employeeId,
          title: `Alım Ödeme Düzeltmesi #${id}`,
          amount: diff,
          category: 'ALIM',
          description: `Alım #${id} için yapılan ödeme güncellemesi`,
        },
      });

      return updatedPurchase;
    });
  }
}