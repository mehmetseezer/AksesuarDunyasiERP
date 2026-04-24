import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReturnDto } from './dto/create-return.dto';
import { MovementType, DeviceStatus, CashTransactionType } from '@prisma/client';

@Injectable()
export class ReturnService {
  constructor(private prisma: PrismaService) {}

  async create(companyId: number, employeeId: number, dto: CreateReturnDto) {
    // 1. Satışı tüm detaylarıyla bul
    const sale = await this.prisma.sale.findFirst({
      where: { id: dto.sale_id, company_id: companyId },
      include: {
        items: {
          include: {
            bulkProduct: true,
            singleDevice: true,
          },
        },
        customer: true,
      },
    });

    if (!sale) {
      throw new NotFoundException('Satış bulunamadı');
    }

    // 2. İade edilecek kalemleri doğrula ve toplam tutarı hesapla
    let totalReturnAmount = 0;
    const returnItemsData: Array<{
      saleItemId: number;
      quantity: number;
      unitPrice: number;
      cost: number;
      bulkProductId?: number;
      singleDeviceId?: number;
    }> = [];

    for (const item of dto.items) {
      const saleItem = sale.items.find((si) => si.id === item.sale_item_id);
      if (!saleItem) {
        throw new BadRequestException(
          `Satış kalemi bulunamadı: ${item.sale_item_id}`,
        );
      }

      if (item.quantity > saleItem.quantity) {
        throw new BadRequestException(
          `En fazla ${saleItem.quantity} adet iade edilebilir (istenen: ${item.quantity})`,
        );
      }

      const unitPrice = Number(saleItem.unit_price);
      totalReturnAmount += unitPrice * item.quantity;

      let cost = 0;
      if (saleItem.bulk_product_id && saleItem.bulkProduct) {
        cost = Number(saleItem.bulkProduct.purchase_price);
      } else if (saleItem.single_device_id && saleItem.singleDevice) {
        cost = Number(saleItem.singleDevice.purchase_price);
      }

      returnItemsData.push({
        saleItemId: saleItem.id,
        quantity: item.quantity,
        unitPrice,
        cost,
        bulkProductId: saleItem.bulk_product_id ?? undefined,
        singleDeviceId: saleItem.single_device_id ?? undefined,
      });
    }

    // 3. Müşteri bakiyesi ve nakit iade hesabı
    const saleTotal = Number(sale.total_amount);
    const salePaid = Number(sale.paid_amount);
    const remainingAfterSale = saleTotal - salePaid;

    let refundToCustomer = 0;
    let balanceAdjustment = 0;

    if (remainingAfterSale > 0) {
      if (totalReturnAmount <= remainingAfterSale) {
        balanceAdjustment = -totalReturnAmount;
        refundToCustomer = 0;
      } else {
        balanceAdjustment = -remainingAfterSale;
        refundToCustomer = totalReturnAmount - remainingAfterSale;
      }
    } else {
      refundToCustomer = totalReturnAmount;
    }

    // Manual refund amount override
    if (dto.refund_amount !== undefined) {
      if (dto.refund_amount > totalReturnAmount) {
        throw new BadRequestException(
          `İade tutarı (${dto.refund_amount}), ürün bedelinden (${totalReturnAmount}) fazla olamaz`,
        );
      }
      refundToCustomer = dto.refund_amount;
    }

    const totalValueActuallyReturned = Math.abs(balanceAdjustment) + refundToCustomer;
    const refundRatio = totalReturnAmount > 0 ? totalValueActuallyReturned / totalReturnAmount : 0;

    // 4. Transaction ile tüm işlemleri gerçekleştir
    return this.prisma.$transaction(async (tx) => {
      // a. Kâr revizesi ve Komisyon kontrolü
      const returnedProfit = returnItemsData.reduce((sum, item) => sum + ((item.unitPrice - item.cost) * item.quantity), 0);
      const newProfit = Number(sale.profit) - returnedProfit;

      await tx.sale.update({
        where: { id: sale.id },
        data: { profit: newProfit },
      });

      const rule = await tx.commissionRule.findFirst({
        where: { company_id: companyId, employee_id: sale.employee_id, is_active: true },
        orderBy: { min_profit: 'desc' },
      });

      if (rule && newProfit >= Number(rule.min_profit)) {
        let newCommissionAmount = 0;
        if (rule.type === 'PERCENTAGE') {
          newCommissionAmount = (newProfit * Number(rule.value)) / 100;
        } else {
          newCommissionAmount = Number(rule.value);
        }

        const existingCommission = await tx.commission.findUnique({ where: { sale_id: sale.id } });
        if (existingCommission) {
          await tx.commission.update({
             where: { sale_id: sale.id },
             data: { amount: newCommissionAmount }
          });
        }

        await tx.expense.updateMany({
           where: { company_id: companyId, employee_id: sale.employee_id, title: `Satış Komisyonu #${sale.id}` },
           data: { amount: newCommissionAmount }
        });
      } else {
        const existingCommission = await tx.commission.findUnique({ where: { sale_id: sale.id } });
        if (existingCommission) {
          await tx.commission.delete({ where: { sale_id: sale.id } });
        }
        await tx.expense.deleteMany({
           where: { company_id: companyId, employee_id: sale.employee_id, title: `Satış Komisyonu #${sale.id}` }
        });
      }

      // b. İade kaydı oluştur
      const returnRecord = await tx.return.create({
        data: {
          company_id: companyId,
          sale_id: sale.id,
          employee_id: employeeId,
          customer_id: sale.customer_id,
          total_amount: totalReturnAmount,
          refund_amount: refundToCustomer,
          reason: dto.reason,
        },
      });

      // b. İade kalemlerini ekle ve stokları güncelle
      for (const data of returnItemsData) {
        await tx.returnItem.create({
          data: {
            return_id: returnRecord.id,
            sale_item_id: data.saleItemId,
            bulk_product_id: data.bulkProductId,
            single_device_id: data.singleDeviceId,
            quantity: data.quantity,
            unit_price: data.unitPrice,
          },
        });
        
        // Satış kalemi durumunu güncelle
        const saleItem = await tx.saleItem.findUnique({ where: { id: data.saleItemId } });
        if (saleItem) {
          const newReturnedQty = Number((saleItem as any).returned_quantity) + data.quantity;
          const status = newReturnedQty >= Number(saleItem.quantity) ? 'RETURNED' : 'PARTIALLY_RETURNED';
          await tx.saleItem.update({
            where: { id: data.saleItemId },
            data: { 
              returned_quantity: newReturnedQty,
              status: status
            } as any
          });
        }

        // Stok güncellemeleri
        if (data.bulkProductId) {
          await tx.bulkProduct.update({
            where: { id: data.bulkProductId },
            data: { quantity: { increment: data.quantity } },
          });

          await tx.stockMovement.create({
            data: {
              company_id: companyId,
              bulk_product_id: data.bulkProductId,
              type: MovementType.IN,
              quantity: data.quantity,
              reason: `İade #${returnRecord.id} - Satış #${sale.id}`,
            },
          });
        } else if (data.singleDeviceId) {
          const newItemPurchasePrice = data.unitPrice * refundRatio;

          await tx.singleDevice.update({
            where: { id: data.singleDeviceId },
            data: { 
              status: DeviceStatus.IN_STOCK,
              purchase_price: newItemPurchasePrice,
            },
          });

          await tx.stockMovement.create({
            data: {
              company_id: companyId,
              single_device_id: data.singleDeviceId,
              type: MovementType.IN,
              quantity: 1,
              reason: `İade #${returnRecord.id} - Satış #${sale.id}`,
            },
          });
        }
      }

      // e. Sale durumunu güncelle
      const allItems = await tx.saleItem.findMany({
        where: { sale_id: sale.id }
      });
      if (allItems.length > 0) {
        const allItemsReturned = allItems.every(i => (i as any).status === 'RETURNED');
        const anyItemReturned = allItems.some(i => (i as any).status === 'RETURNED' || (i as any).status === 'PARTIALLY_RETURNED');
        const saleStatus = allItemsReturned ? 'RETURNED' : (anyItemReturned ? 'PARTIALLY_RETURNED' : 'COMPLETED');
        await tx.sale.update({
          where: { id: sale.id },
          data: { status: saleStatus } as any
        });
      }

      // c. Müşteri bakiyesini güncelle
      if (sale.customer_id && balanceAdjustment !== 0) {
        await tx.customer.update({
          where: { id: sale.customer_id },
          data: { balance: { increment: balanceAdjustment } },
        });
      }

      // d. Nakit iade varsa kasadan düş
      if (refundToCustomer > 0) {
        const cashRegister = await tx.cashRegister.findUnique({
          where: { company_id: companyId },
        });
        if (!cashRegister) throw new BadRequestException('Kasa bulunamadı');

        await tx.cashRegister.update({
          where: { id: cashRegister.id },
          data: { balance: { decrement: refundToCustomer } },
        });

        await tx.cashTransaction.create({
          data: {
            company_id: companyId,
            cash_register_id: cashRegister.id,
            type: CashTransactionType.REFUND_OUT, // ✅ enum kullanıldı
            amount: refundToCustomer,
            reference_id: returnRecord.id,
            description: `Satış İadesi #${returnRecord.id} (Satış #${sale.id})`,
          },
        });
      }

      // f. Komisyon Geri Alımı
      const commission = await tx.commission.findUnique({
        where: { sale_id: sale.id }
      });
      if (commission) {
        const allItemsReturned = allItems.every(i => (i as any).status === 'RETURNED');
        if (allItemsReturned) {
          // Tam iade durumunda komisyonu ve gider kaydını siliyoruz
          await tx.commission.delete({ where: { id: commission.id } });
          await tx.expense.deleteMany({
            where: { 
              company_id: companyId,
              title: `Satış Komisyonu #${sale.id}`,
              category: 'KOMİSYON'
            }
          });
        }
      }

      // g. Tedarikçi Ödeme İptali (Redirection Reversal)
      // Eğer satış yapılırken bir tedarikçiye ödeme aktarıldıysa ve satış tam iade ediliyorsa,
      // tedarikçinin borcunu eski haline getiriyoruz.
      if (sale.supplier_id && sale.supplier_amount && Number(sale.supplier_amount) > 0) {
        const allItemsReturned = allItems.every(i => (i as any).status === 'RETURNED');
        if (allItemsReturned) {
          await tx.supplier.update({
            where: { id: sale.supplier_id },
            data: { total_debt: { increment: sale.supplier_amount } }
          });
          
          const cashRegister = await tx.cashRegister.findUnique({ where: { company_id: companyId } });
          if (cashRegister) {
            await tx.cashRegister.update({
              where: { id: cashRegister.id },
              data: { balance: { increment: sale.supplier_amount } }
            });
            await tx.cashTransaction.create({
              data: {
                company_id: companyId,
                cash_register_id: cashRegister.id,
                type: CashTransactionType.OTHER_INCOME,
                amount: sale.supplier_amount,
                reference_id: returnRecord.id,
                description: `Tedarikçi Ödeme İptali (İade #${sale.id})`,
              }
            });
          }
        }
      }

      // e. Audit log kaldırıldı (sadeleştirme)

      return returnRecord;
    });
  }

  // ==================== LİSTELEME ====================
  async findAll(companyId: number, pagination: { page?: number; limit?: number }) {
    const page = pagination.page ?? 1;
    const limit = pagination.limit ?? 10;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.return.findMany({
        where: { company_id: companyId },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
        include: {
          customer: { select: { name: true, phone: true } },
          employee: { select: { name: true } },
          sale: { select: { id: true, trade_id: true } },
          items: {
            include: {
              bulkProduct: { select: { brand: true, model: true } },
              singleDevice: { select: { name: true, imei: true } },
            },
          },
        },
      }),
      this.prisma.return.count({ where: { company_id: companyId } }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(companyId: number, id: number) {
    const ret = await this.prisma.return.findFirst({
      where: { id, company_id: companyId },
      include: {
        customer: { select: { name: true, phone: true } },
        employee: { select: { name: true } },
        sale: { select: { id: true, trade_id: true, total_amount: true } },
        items: {
          include: {
            bulkProduct: { select: { brand: true, model: true, barcode: true } },
            singleDevice: { select: { name: true, imei: true } },
          },
        },
      },
    });

    if (!ret) throw new Error('İade kaydı bulunamadı');
    return ret;
  }
}