import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTradeDto } from './dto/create-trade.dto';
import { MovementType, UsedStatus, CashTransactionType } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TradeService {
  constructor(private prisma: PrismaService) {}

  async create(companyId: number, employeeId: number, dto: CreateTradeDto) {
    const targetEmployeeId = dto.employee_id || employeeId;
    // 1. Müşteri kontrolü
    const customer = await this.prisma.customer.findFirst({
      where: { id: dto.customer_id, company_id: companyId, deleted_at: null },
    });
    if (!customer) {
      throw new NotFoundException('Müşteri bulunamadı');
    }

    // 2. Eski ürünlerin toplam değerini hesapla
    let tradeInValue = 0;
    for (const item of dto.trade_in_items) {
      tradeInValue += item.unit_cost * item.quantity;
    }

    // 3. Yeni satışın toplam tutarını hesapla
    let saleTotal = 0;
    for (const item of dto.sale_items) {
      saleTotal += item.unit_price * item.quantity;
    }

    const remainingAmount = saleTotal - tradeInValue;
    const paidAmount = dto.paid_amount;

    // 4. Transaction başlat
    return this.prisma.$transaction(async (tx) => {
      // ========== A. ALIM (PURCHASE) İŞLEMİ ==========
      const purchase = await tx.purchase.create({
        data: {
          company_id: companyId,
          employee_id: targetEmployeeId,
          customer_id: customer.id,
          total_amount: tradeInValue,
          paid_amount: 0,
          trade_id: uuidv4(),
        },
      });

      // Alım kalemleri ve stok güncellemeleri
      for (const item of dto.trade_in_items) {
        let usedProductId = item.used_product_id;

        // Yeni IMEI girilmişse ürünü oluştur - DÜZELTİLDİ (company_id_imei kontrolü)
        if (!usedProductId && item.used_product_imei) {
          const existing = await tx.usedProduct.findUnique({
            where: {
              company_id_imei: {
                company_id: companyId,
                imei: item.used_product_imei,
              },
            },
          });
          if (existing) {
            throw new BadRequestException(`IMEI ${item.used_product_imei} zaten kayıtlı`);
          }

          const newUsed = await tx.usedProduct.create({
            data: {
              company_id: companyId,
              imei: item.used_product_imei,
              name: item.name || 'İsimsiz Cihaz',
              specs: item.specs,
              condition: item.condition,
              purchase_price: item.unit_cost,
              selling_price: item.unit_cost, // Takas bedeli satış fiyatı olsun (kafa karışıklığı önleme)
              status: UsedStatus.IN_STOCK,
              condition_note: item.condition_note,
            },
          });
          usedProductId = newUsed.id;
        } else if (usedProductId) {
          // Mevcut ürün ise durumunu ve fiyatlarını güncelle (takas bedeline göre)
          await tx.usedProduct.update({
            where: { id: usedProductId },
            data: {
              status: UsedStatus.IN_STOCK,
              purchase_price: item.unit_cost,
              selling_price: item.unit_cost,
            },
          });
        }

        if (!usedProductId) {
          throw new BadRequestException('Geçersiz ikinci el ürün bilgisi');
        }

        await tx.purchaseItem.create({
          data: {
            purchase_id: purchase.id,
            used_product_id: usedProductId,
            quantity: item.quantity,
            unit_cost: item.unit_cost,
          },
        });

        await tx.stockMovement.create({
          data: {
            company_id: companyId,
            used_product_id: usedProductId,
            type: MovementType.IN,
            quantity: item.quantity,
            reason: `Takas Alım #${purchase.id}`,
          },
        });
      }

      // ========== B. SATIŞ (SALE) İŞLEMİ ==========
      const newProductIds = dto.sale_items
        .filter((i) => i.new_product_id)
        .map((i) => i.new_product_id);
      const usedProductIds = dto.sale_items
        .filter((i) => i.used_product_id)
        .map((i) => i.used_product_id);

      const [newProducts, usedProducts] = await Promise.all([
        newProductIds.length > 0
          ? tx.newProduct.findMany({
              where: { id: { in: newProductIds }, company_id: companyId, deleted_at: null },
            })
          : [],
        usedProductIds.length > 0
          ? tx.usedProduct.findMany({
              where: { id: { in: usedProductIds }, company_id: companyId, deleted_at: null },
            })
          : [],
      ]);

      for (const item of dto.sale_items) {
        if (item.new_product_id) {
          const product = newProducts.find((p) => p.id === item.new_product_id);
          if (!product) throw new NotFoundException(`Ürün bulunamadı: ${item.new_product_id}`);
          if (product.quantity < item.quantity) {
            throw new BadRequestException(
              `${product.brand} ${product.model} için yetersiz stok`,
            );
          }
        } else if (item.used_product_id) {
          const product = usedProducts.find((p) => p.id === item.used_product_id);
          if (!product) throw new NotFoundException(`Ürün bulunamadı: ${item.used_product_id}`);
          if (product.status !== UsedStatus.IN_STOCK) {
            throw new BadRequestException(
              `${product.name} stokta değil`,
            );
          }
        }
      }

      const sale = await tx.sale.create({
        data: {
          company_id: companyId,
          employee_id: targetEmployeeId,
          customer_id: customer.id,
          total_amount: saleTotal,
          paid_amount: remainingAmount > 0 ? paidAmount : saleTotal,
          profit: 0,
          trade_id: uuidv4(),
        },
      });

      let totalCost = 0;
      for (const item of dto.sale_items) {
        let cost = 0;

        if (item.new_product_id) {
          const product = newProducts.find((p) => p.id === item.new_product_id);
          cost = Number(product.purchase_price) * item.quantity;

          await tx.newProduct.update({
            where: { id: product.id },
            data: { quantity: { decrement: item.quantity } },
          });

          await tx.stockMovement.create({
            data: {
              company_id: companyId,
              new_product_id: product.id,
              type: MovementType.OUT,
              quantity: item.quantity,
              reason: `Takas Satış #${sale.id}`,
            },
          });
        } else if (item.used_product_id) {
          const product = usedProducts.find((p) => p.id === item.used_product_id);
          cost = Number(product.purchase_price);

          await tx.usedProduct.update({
            where: { id: product.id },
            data: { status: UsedStatus.SOLD },
          });

          await tx.stockMovement.create({
            data: {
              company_id: companyId,
              used_product_id: product.id,
              type: MovementType.OUT,
              quantity: 1,
              reason: `Takas Satış #${sale.id}`,
            },
          });
        }

        await tx.saleItem.create({
          data: {
            sale_id: sale.id,
            new_product_id: item.new_product_id,
            used_product_id: item.used_product_id,
            quantity: item.quantity,
            unit_price: item.unit_price,
          },
        });

        totalCost += cost;
      }

      const profit = saleTotal - totalCost;
      await tx.sale.update({
        where: { id: sale.id },
        data: { profit },
      });

      // ========== C. TAKAS KAYDI ==========
      const trade = await tx.trade.create({
        data: {
          company_id: companyId,
          employee_id: targetEmployeeId,
          customer_id: customer.id,
          sale_id: sale.id,
          purchase_id: purchase.id,
          trade_in_value: tradeInValue,
          sale_total: saleTotal,
          remaining_amount: remainingAmount,
          paid_amount: paidAmount,
          trade_id: uuidv4(),
          description: dto.description,
        },
      });


      // ========== D. MÜŞTERİ BAKİYESİ ==========
      if (remainingAmount > 0) {
        const stillOwed = remainingAmount - paidAmount;
        if (stillOwed > 0) {
          await tx.customer.update({
            where: { id: customer.id },
            data: { balance: { increment: stillOwed } },
          });
        }
      } else if (remainingAmount < 0) {
        const refund = -remainingAmount;
        if (Number(customer.balance) > 0) {
          const reduceFromBalance = Math.min(Number(customer.balance), refund);
          await tx.customer.update({
            where: { id: customer.id },
            data: { balance: { decrement: reduceFromBalance } },
          });
        }
      }

      // ========== E. KASA İŞLEMLERİ ========== (enum kullanıldı)
      const cashRegister = await tx.cashRegister.findUnique({
        where: { company_id: companyId },
      });
      if (!cashRegister) throw new BadRequestException('Kasa bulunamadı');

      if (paidAmount > 0) {
        await tx.cashRegister.update({
          where: { id: cashRegister.id },
          data: { balance: { increment: paidAmount } },
        });

        await tx.cashTransaction.create({
          data: {
            company_id: companyId,
            cash_register_id: cashRegister.id,
            type: CashTransactionType.SALE_INCOME,
            amount: paidAmount,
            reference_id: sale.id,
            description: `Takas Satış #${sale.id}`,
          },
        });
      }

      if (remainingAmount < 0) {
        const refundAmount = -remainingAmount;
        if (Number(customer.balance) < refundAmount) {
          const cashRefund = refundAmount - Number(customer.balance);
          if (cashRefund > 0) {
            await tx.cashRegister.update({
              where: { id: cashRegister.id },
              data: { balance: { decrement: cashRefund } },
            });

            await tx.cashTransaction.create({
              data: {
                company_id: companyId,
                cash_register_id: cashRegister.id,
                type: CashTransactionType.REFUND_OUT,
                amount: cashRefund,
                reference_id: trade.id,
                description: `Takas Para Üstü #${trade.id}`,
              },
            });
          }
        }
      }

      // ========== F. KOMİSYON ==========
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
      }

      // ========== G. AUDIT LOG KALDIRILDI ==========

      return trade;
    });
  }

  // ==================== LİSTELEME ====================
  async findAll(companyId: number, pagination: { page?: number; limit?: number }) {
    const page = pagination.page ?? 1;
    const limit = pagination.limit ?? 10;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.trade.findMany({
        where: { company_id: companyId },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
        include: {
          customer: { select: { name: true, phone: true } },
          employee: { select: { name: true } },
          sale: {
            select: {
              id: true,
              total_amount: true,
              items: {
                include: {
                  newProduct: { select: { brand: true, model: true } },
                  usedProduct: { select: { name: true, imei: true } },
                },
              },
            },
          },
          purchase: {
            select: {
              id: true,
              total_amount: true,
              items: {
                include: {
                  usedProduct: { select: { name: true, imei: true } },
                },
              },
            },
          },
        },
      }),
      this.prisma.trade.count({ where: { company_id: companyId } }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(companyId: number, id: number) {
    const trade = await this.prisma.trade.findFirst({
      where: { id, company_id: companyId },
      include: {
        customer: { select: { name: true, phone: true } },
        employee: { select: { name: true } },
        sale: {
          include: {
            items: {
              include: {
                newProduct: { select: { brand: true, model: true } },
                usedProduct: { select: { name: true, imei: true } },
              },
            },
          },
        },
        purchase: {
          include: {
            items: {
              include: {
                usedProduct: { select: { name: true, imei: true } },
              },
            },
          },
        },
      },
    });

    if (!trade) throw new Error('Takas kaydı bulunamadı');
    return trade;
  }
}