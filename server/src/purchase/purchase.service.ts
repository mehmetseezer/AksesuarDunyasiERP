import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import { PurchaseQueryDto } from './dto/purchase-query.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PaginatedResult } from '../common/interfaces/pagination.interface';
import {
  DeviceStatus,
  MovementType,
  CashTransactionType,
  ItemStatus,
  AuditAction,
  TransactionStatus,
  LedgerType,
} from '@prisma/client';

@Injectable()
export class PurchaseService {
  constructor(private prisma: PrismaService) {}

  async create(companyId: number, employeeId: number, dto: CreatePurchaseDto) {
    const targetEmployeeId = dto.employee_id || employeeId;

    return this.prisma.$transaction(async (tx) => {
      // 0. Güncel Kur Bilgisini Al
      const company = await tx.company.findUnique({
        where: { id: companyId },
        select: { usd_rate: true },
      });
      const currentRate = Number(company?.usd_rate || 0);

      if (
        (dto.cost_currency === 'USD' || dto.payment_currency === 'USD') &&
        currentRate <= 1
      ) {
        throw new BadRequestException(
          'Dolar kuru ayarlanmamış veya geçersiz! Lütfen ayarlardan güncel kuru giriniz.',
        );
      }

      // Ödeme hesaplamaları
      let totalReducedTlFromDebt = 0;
      let totalPaidTlForRegister = 0;

      if (dto.payment_currency === 'USD' && dto.paid_amount_usd > 0) {
        totalReducedTlFromDebt = dto.paid_amount_usd * currentRate;
        totalPaidTlForRegister = dto.paid_amount_usd * currentRate;
      } else {
        totalReducedTlFromDebt = dto.paid_amount || 0;
        totalPaidTlForRegister = dto.paid_amount || 0;
      }

      let sourceName = 'Bilinmiyor';
      if (dto.supplier_id) {
        const supplier = await tx.supplier.findUnique({
          where: { id: dto.supplier_id },
        });
        if (supplier) sourceName = supplier.name;
      } else if (dto.customer_id) {
        const customer = await tx.customer.findUnique({
          where: { id: dto.customer_id },
        });
        if (customer) sourceName = customer.name;
      }

      let totalAmount = 0;

      const purchase = await tx.purchase.create({
        data: {
          company_id: companyId,
          employee_id: targetEmployeeId,
          supplier_id: dto.supplier_id,
          customer_id: dto.customer_id,
          total_amount: 0,
          paid_amount: totalReducedTlFromDebt,
          paid_amount_usd: dto.payment_currency === 'USD' ? dto.paid_amount_usd : null,
          payment_currency: dto.payment_currency || 'TL',
          description: dto.description,
          usd_rate: currentRate,
        },
      });

      for (const item of dto.items) {
        let bulkProductId = item.bulk_product_id;
        let singleDeviceId = item.single_device_id;
        const unitCostTl =
          dto.cost_currency === 'USD'
            ? Number(item.unit_cost) * currentRate
            : Number(item.unit_cost);

        if (item.is_new_product || (!bulkProductId && !singleDeviceId)) {
          if (
            item.type === 'bulk' ||
            (item.brand && !item.single_device_imei)
          ) {
            const bulk = await tx.bulkProduct.create({
              data: {
                company_id: companyId,
                brand: item.brand || 'Bilinmiyor',
                model: item.model || '',
                category: item.category || 'Genel',
                purchase_price: unitCostTl,
                selling_price: unitCostTl,
                quantity: 0,
              },
            });
            bulkProductId = bulk.id;
          } else {
            const imei = item.imei || item.single_device_imei;
            let device;
            if (imei) {
              const existingDevice = await tx.singleDevice.findUnique({
                where: {
                  company_id_imei: { company_id: companyId, imei: imei },
                },
              });
              if (existingDevice) {
                if (existingDevice.status !== DeviceStatus.SOLD) {
                  const originalPurchaseItem = await tx.purchaseItem.findFirst({
                    where: { single_device_id: existingDevice.id },
                    include: {
                      purchase: {
                        include: {
                          supplier: { select: { name: true } },
                          customer: { select: { name: true } },
                        },
                      },
                    },
                    orderBy: { id: 'desc' },
                  });

                  let sourceName = 'Bilinmiyor';
                  if (originalPurchaseItem?.purchase) {
                    const p = originalPurchaseItem.purchase;
                    if (p.supplier) {
                      sourceName = p.supplier.name;
                    } else if (p.customer) {
                      sourceName = p.customer.name;
                    }
                  }

                  const addedDate = new Date(existingDevice.created_at).toLocaleDateString('tr-TR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                  throw new BadRequestException(
                    `Sistemde zaten bu IMEI'li (${imei}) cihaz var (Kayıp veya çalıntı olabilir). Eklenme Tarihi: ${addedDate}, Kimden Alındığı: ${sourceName}`,
                  );
                }
                device = await tx.singleDevice.update({
                  where: { id: existingDevice.id },
                  data: {
                    name: item.name || existingDevice.name,
                    device_condition:
                      item.condition || item.device_condition || 'USED',
                    purchase_price: unitCostTl,
                    battery_health: item.battery_health,
                    condition_note: item.condition_note,
                    status: DeviceStatus.IN_STOCK,
                    capacity: item.capacity,
                    warranty: item.warranty,
                    deleted_at: null,
                  },
                });
              }
            }
            if (!device) {
              device = await tx.singleDevice.create({
                data: {
                  company_id: companyId,
                  name:
                    item.name ||
                    `${item.brand || ''} ${item.model || ''}`.trim() ||
                    'Bilinmiyor',
                  imei: imei || `TEMP-${Date.now()}`,
                  device_condition:
                    item.condition || item.device_condition || 'USED',
                  purchase_price: unitCostTl,
                  battery_health: item.battery_health,
                  condition_note: item.condition_note,
                  capacity: item.capacity,
                  warranty: item.warranty,
                  status: DeviceStatus.IN_STOCK,
                },
              });
            }
            singleDeviceId = device.id;
          }
        }

        await tx.purchaseItem.create({
          data: {
            purchase_id: purchase.id,
            bulk_product_id: bulkProductId,
            single_device_id: singleDeviceId,
            quantity: item.quantity,
            unit_cost: unitCostTl,
            status: ItemStatus.NORMAL,
          },
        });

        totalAmount += unitCostTl * item.quantity;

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

      let absorbedCredit = 0;
      let finalPaidAmount = totalReducedTlFromDebt;
      let finalPaidAmountUsd = dto.payment_currency === 'USD' ? dto.paid_amount_usd : null;

      if (dto.supplier_id) {
        const supplier = await tx.supplier.findUnique({
          where: { id: dto.supplier_id },
        });
        if (supplier && Number(supplier.total_debt) < 0) {
          const creditAmount = Math.abs(Number(supplier.total_debt));
          const remainingPurchaseDebt = totalAmount - totalReducedTlFromDebt;
          absorbedCredit = Math.min(creditAmount, remainingPurchaseDebt);

          if (absorbedCredit > 0) {
            finalPaidAmount = totalReducedTlFromDebt + absorbedCredit;
            if (dto.payment_currency === 'USD' && currentRate > 0) {
              finalPaidAmountUsd = finalPaidAmount / currentRate;
            }
          }
        }
      }

      await tx.purchase.update({
        where: { id: purchase.id },
        data: {
          total_amount: totalAmount,
          paid_amount: finalPaidAmount,
          paid_amount_usd: finalPaidAmountUsd,
        },
      });

      const remaining = totalAmount - totalReducedTlFromDebt;

      if (dto.supplier_id && remaining > 0) {
        await tx.supplier.update({
          where: { id: dto.supplier_id },
          data: { total_debt: { increment: remaining } },
        });
      }

      if (dto.customer_id) {
        // Alım Kaydı (Müşteri bize mal verdi, borcu azaldı)
        await tx.customerLedger.create({
          data: {
            company_id: companyId,
            customer_id: dto.customer_id,
            type: LedgerType.RETURN,
            amount: -totalAmount,
            reference_id: purchase.id,
            description: `Alım #${purchase.id}`,
          },
        });

        // Ödeme Kaydı (Biz müşteriye ödeme yaptık, borcu arttı)
        if (totalReducedTlFromDebt > 0) {
          await tx.customerLedger.create({
            data: {
              company_id: companyId,
              customer_id: dto.customer_id,
              type: LedgerType.CUSTOMER_PAYMENT,
              amount: totalReducedTlFromDebt,
              reference_id: purchase.id,
              description: `Alım #${purchase.id} Ödemesi`,
            },
          });
        }

        const balanceChange = totalReducedTlFromDebt - totalAmount;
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
        data: { balance: { decrement: totalPaidTlForRegister } },
      });

      await tx.cashTransaction.create({
        data: {
          company_id: companyId,
          cash_register_id: cashRegister.id,
          type: CashTransactionType.PURCHASE_PAYMENT,
          amount: totalPaidTlForRegister,
          reference_id: purchase.id,
          description: `Alım #${purchase.id}${dto.payment_currency === 'USD' ? ` (${dto.paid_amount_usd} USD)` : ''}`,
        },
      });

      if (totalPaidTlForRegister > 0) {
        await tx.expense.create({
          data: {
            company_id: companyId,
            employee_id: targetEmployeeId,
            title: `Alım Gideri #${purchase.id}`,
            amount: totalPaidTlForRegister,
            amount_usd: dto.payment_currency === 'USD' ? dto.paid_amount_usd : null,
            usd_rate: currentRate,
            category: 'ALIM',
            description: `${dto.supplier_id ? 'Tedarikçi' : 'Müşteri'}: ${sourceName}${dto.payment_currency === 'USD' ? ` (${dto.paid_amount_usd} USD)` : ''}`,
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
          new_value: {
            total_amount: totalAmount,
            paid_tl: totalPaidTlForRegister,
          },
        },
      });

      const result = await tx.purchase.findUnique({
        where: { id: purchase.id },
        include: {
          items: {
            include: {
              bulkProduct: true,
              singleDevice: true,
            },
          },
        },
      });

      // 9.5 Event Store
      await tx.eventStore.create({
        data: {
          company_id: companyId,
          aggregate_type: 'PURCHASE',
          aggregate_id: purchase.id,
          event_type: 'CREATED',
          payload: {
            purchase_id: purchase.id,
            total_amount: Number(totalAmount),
            paid_amount: Number(finalPaidAmount),
            employee_id: targetEmployeeId,
            supplier_id: dto.supplier_id,
            customer_id: dto.customer_id,
          },
          employee_id: employeeId,
        },
      });

      return result;
    });
  }

  async findAll(
    companyId: number,
    pagination: PaginationDto,
  ): Promise<PaginatedResult<any>> {
    const {
      page,
      limit,
      search,
      imei,
      startDate,
      endDate,
      minAmount,
      maxAmount,
    } = pagination;
    const skip = (page - 1) * limit;

    const where: any = { company_id: companyId };

    // Support both camelCase and snake_case from various DTOs
    const supplier_id = pagination.supplier_id || pagination.supplierId;
    const customer_id = pagination.customer_id || pagination.customerId;
    const employee_id = pagination.employee_id || pagination.employeeId;

    if (supplier_id) where.supplier_id = supplier_id;
    if (customer_id) where.customer_id = customer_id;
    if (employee_id) where.employee_id = employee_id;

    if (startDate || endDate) {
      where.created_at = {};
      if (startDate) where.created_at.gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.created_at.lte = end;
      }
    }

    if (minAmount !== undefined || maxAmount !== undefined) {
      where.total_amount = {};
      if (minAmount !== undefined) where.total_amount.gte = minAmount;
      if (maxAmount !== undefined) where.total_amount.lte = maxAmount;
    }

    if (search) {
      where.OR = [
        { supplier: { name: { contains: search } } },
        { customer: { name: { contains: search } } },
        { employee: { name: { contains: search } } },
      ];
    }

    if (imei) {
      where.items = {
        some: {
          singleDevice: {
            imei: { contains: imei },
          },
        },
      };
    }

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
              bulkProduct: {
                select: {
                  id: true,
                  brand: true,
                  model: true,
                  quantity: true,
                  barcode: true,
                },
              },
              singleDevice: {
                select: { id: true, name: true, imei: true, status: true },
              },
            },
          },
        },
      }),
      this.prisma.purchase.count({ where }),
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

  async updatePayment(
    companyId: number,
    id: number,
    newAmount: number,
    employeeId: number,
  ) {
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
      const register = await tx.cashRegister.findUnique({
        where: { company_id: companyId },
      });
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

  async cancel(companyId: number, id: number, employeeId: number) {
    const purchase = await this.prisma.purchase.findFirst({
      where: { id, company_id: companyId },
      include: {
        items: true,
        supplierReturns: {
          where: { status: { not: TransactionStatus.CANCELLED } },
        },
      },
    });

    if (!purchase) throw new NotFoundException('Alım bulunamadı');
    if (purchase.status === TransactionStatus.CANCELLED)
      throw new BadRequestException('Bu alım zaten iptal edilmiş');
    if (purchase.trade_id) {
      throw new BadRequestException(
        'Bu alım bir takas işlemine bağlıdır. Lütfen işlemi iptal etmek için Takas ekranını kullanın.',
      );
    }
    if ((purchase as any).supplierReturns.length > 0) {
      throw new BadRequestException(
        'Bu alımın aktif tedarikçi iadeleri var. Önce iadeleri iptal etmelisiniz.',
      );
    }

    // Stok kontrolü yapalım (Ürünler hala stokta mı?)
    for (const item of purchase.items) {
      if (item.bulk_product_id) {
        const product = await this.prisma.bulkProduct.findUnique({
          where: { id: item.bulk_product_id },
        });
        if (product && product.quantity < item.quantity) {
          throw new BadRequestException(
            `Ürün (${product.brand} ${product.model}) stokta yeterli değil. Satılmış olabilir.`,
          );
        }
      } else if (item.single_device_id) {
        const device = await this.prisma.singleDevice.findUnique({
          where: { id: item.single_device_id },
        });
        if (device && device.status !== DeviceStatus.IN_STOCK) {
          throw new BadRequestException(
            `Cihaz (${device.name}) stokta değil (Durum: ${device.status}). Satılmış olabilir.`,
          );
        }
      }
    }

    return this.prisma.$transaction(async (tx) => {
      // 1. Stokları Geri Al (Düşür)
      for (const item of purchase.items) {
        if (item.bulk_product_id) {
          await tx.bulkProduct.update({
            where: { id: item.bulk_product_id },
            data: { quantity: { decrement: item.quantity } },
          });

          await tx.stockMovement.create({
            data: {
              company_id: companyId,
              bulk_product_id: item.bulk_product_id,
              type: MovementType.OUT,
              quantity: item.quantity,
              reason: `Alım İptali #${purchase.id}`,
            },
          });
        } else if (item.single_device_id) {
          await tx.singleDevice.update({
            where: { id: item.single_device_id },
            data: { deleted_at: new Date() },
          });

          await tx.stockMovement.create({
            data: {
              company_id: companyId,
              single_device_id: item.single_device_id,
              type: MovementType.OUT,
              quantity: 1,
              reason: `Alım İptali #${purchase.id}`,
            },
          });
        }
      }

      // 2. Borç/Bakiye Geri Al
      const debt = Number(purchase.total_amount) - Number(purchase.paid_amount);
      if (purchase.supplier_id && debt !== 0) {
        await tx.supplier.update({
          where: { id: purchase.supplier_id },
          data: { total_debt: { decrement: debt } },
        });
      } else if (purchase.customer_id) {
        // Alım İptal Kaydı (Ürün iade alındı, borç arttı)
        await tx.customerLedger.create({
          data: {
            company_id: companyId,
            customer_id: purchase.customer_id,
            type: LedgerType.ADJUSTMENT,
            amount: Number(purchase.total_amount),
            reference_id: purchase.id,
            description: `Alım İptali #${purchase.id} (Ürün Geri Alındı)`,
          },
        });

        // Ödeme İptal Kaydı (Ödenen nakit geri alındı, borç azaldı)
        if (Number(purchase.paid_amount) > 0) {
          await tx.customerLedger.create({
            data: {
              company_id: companyId,
              customer_id: purchase.customer_id,
              type: LedgerType.ADJUSTMENT,
              amount: -Number(purchase.paid_amount),
              reference_id: purchase.id,
              description: `Alım İptali #${purchase.id} (Ödeme Geri Alındı)`,
            },
          });
        }

        const balanceChange =
          Number(purchase.total_amount) - Number(purchase.paid_amount);
        if (balanceChange !== 0) {
          await tx.customer.update({
            where: { id: purchase.customer_id },
            data: { balance: { increment: balanceChange } },
          });
        }
      }

      // 3. Kasa ve Nakit İşlemlerini Geri Al
      if (Number(purchase.paid_amount) > 0) {
        const cashRegister = await tx.cashRegister.findUnique({
          where: { company_id: companyId },
        });

        if (cashRegister) {
          await tx.cashRegister.update({
            where: { id: cashRegister.id },
            data: { balance: { increment: purchase.paid_amount } },
          });

          await tx.cashTransaction.create({
            data: {
              company_id: companyId,
              cash_register_id: cashRegister.id,
              type: CashTransactionType.SALE_INCOME,
              amount: purchase.paid_amount,
              reference_id: purchase.id,
              description: `Alım İptali #${purchase.id} (Para İadesi)`,
            },
          });
        }

        await tx.expense.deleteMany({
          where: {
            company_id: companyId,
            title: `Alım Gideri #${purchase.id}`,
          },
        });
      }

      // 4. Alım Durumunu Güncelle
      const updatedPurchase = await tx.purchase.update({
        where: { id },
        data: { status: TransactionStatus.CANCELLED },
      });

      // 5. Audit Log
      await tx.auditLog.create({
        data: {
          company_id: companyId,
          employee_id: employeeId,
          action: AuditAction.STOCK_ADJUSTMENT,
          entity: 'Purchase',
          entity_id: purchase.id,
          old_value: { status: purchase.status },
          new_value: { status: 'CANCELLED' },
        },
      });

      return updatedPurchase;
    });
  }
}
