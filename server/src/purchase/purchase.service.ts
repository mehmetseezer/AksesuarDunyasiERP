import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import { MovementType, DeviceStatus, AuditAction, CashTransactionType } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PaginatedResult } from '../common/interfaces/pagination.interface';

@Injectable()
export class PurchaseService {
  constructor(private prisma: PrismaService) {}

  async create(companyId: number, employeeId: number, dto: CreatePurchaseDto) {
    // ---------- 1. İş Kuralı Validasyonları ----------
    const hasBulkProduct = dto.items.some((item) => !!item.bulk_product_id);
    const hasSingleDevice = dto.items.some(
      (item) => !!item.single_device_id || !!item.single_device_imei,
    );

    // Sıfır ürün varsa tedarikçi zorunlu, müşteri olamaz
    if (hasBulkProduct) {
      if (!dto.supplier_id) {
        throw new BadRequestException(
          'Sıfır ürün alımlarında tedarikçi (supplier_id) zorunludur',
        );
      }
      if (dto.customer_id) {
        throw new BadRequestException(
          'Sıfır ürünler müşteriden alınamaz, sadece tedarikçiden alınabilir',
        );
      }
    }

    // Tedarikçi kontrolü
    if (dto.supplier_id) {
      const supplier = await this.prisma.supplier.findFirst({
        where: {
          id: dto.supplier_id,
          company_id: companyId,
          deleted_at: null,
        },
      });
      if (!supplier) throw new NotFoundException('Tedarikçi bulunamadı');
    }

    // Müşteri kontrolü
    if (dto.customer_id) {
      const customer = await this.prisma.customer.findFirst({
        where: {
          id: dto.customer_id,
          company_id: companyId,
          deleted_at: null,
        },
      });
      if (!customer) throw new NotFoundException('Müşteri bulunamadı');
    }

    // ---------- 2. Toplam Tutarı Önceden Hesapla (Validation & Amount) ----------
    let totalAmount = 0;
    for (const item of dto.items) {
      totalAmount += item.unit_cost * item.quantity;
    }


    const targetEmployeeId = dto.employee_id || employeeId;
    const remaining = totalAmount - dto.paid_amount;

    // ---------- 3. Transaction ----------
    return this.prisma.$transaction(async (tx) => {
      // a. Alım kaydı
      const purchase = await tx.purchase.create({
        data: {
          company_id: companyId,
          employee_id: targetEmployeeId,
          supplier_id: dto.supplier_id,
          customer_id: dto.customer_id,
          total_amount: totalAmount,
          paid_amount: dto.paid_amount,
          trade_id: uuidv4(),
        },
      });

      // b. Alım kalemleri ve Ürün oluşturma/güncelleme
      for (const item of dto.items) {
        let finalSingleDeviceId = item.single_device_id;

        // Yeni ikinci el ürün ise önce ürünü oluştur
        if (!finalSingleDeviceId && item.single_device_imei) {
          const created = await tx.singleDevice.create({
            data: {
              company_id: companyId,
              imei: item.single_device_imei,
              name: item.name || 'İsimsiz Cihaz',
              specs: item.specs,
              device_condition: item.device_condition,
              condition_note: item.condition_note,
              purchase_price: item.unit_cost,
              battery_health: item.battery_health || null,
              status: DeviceStatus.IN_STOCK,
            } as any,
          });
          finalSingleDeviceId = created.id;
        }

        // Alım kalemini oluştur
        await tx.purchaseItem.create({
          data: {
            purchase_id: purchase.id,
            bulk_product_id: item.bulk_product_id,
            single_device_id: finalSingleDeviceId,
            quantity: item.quantity,
            unit_cost: item.unit_cost,
          },
        });

        // Stok hareketlerini ve durumları güncelle
        if (item.bulk_product_id) {
          await tx.bulkProduct.update({
            where: { id: item.bulk_product_id },
            data: { quantity: { increment: item.quantity } },
          });
          await tx.stockMovement.create({
            data: {
              company_id: companyId,
              bulk_product_id: item.bulk_product_id,
              type: MovementType.IN,
              quantity: item.quantity,
              reason: `Alım #${purchase.id}`,
            },
          });
        } else if (finalSingleDeviceId) {
          await tx.singleDevice.update({
            where: { id: finalSingleDeviceId },
            data: {
              status: DeviceStatus.IN_STOCK,
              purchase_price: item.unit_cost,
            },
          });
          await tx.stockMovement.create({
            data: {
              company_id: companyId,
              single_device_id: finalSingleDeviceId,
              type: MovementType.IN,
              quantity: 1,
              reason: `Alım #${purchase.id}`,
            },
          });
        }
      }


      // e. Tedarikçi borcu
      if (dto.supplier_id && remaining > 0) {
        await tx.supplier.update({
          where: { id: dto.supplier_id },
          data: { total_debt: { increment: remaining } },
        });
      }

      // f. Müşteri bakiyesi
      if (dto.customer_id) {
        const balanceChange = dto.paid_amount - totalAmount;
        if (balanceChange !== 0) {
          await tx.customer.update({
            where: { id: dto.customer_id },
            data: { balance: { increment: balanceChange } },
          });
        }
      }

      // g. Kasa çıkışı - DÜZELTİLDİ (enum kullanıldı)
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

      // h. Audit log - DÜZELTİLDİ (enum kullanıldı)
      await tx.auditLog.create({
        data: {
          company_id: companyId,
          employee_id: employeeId,
          action: AuditAction.PURCHASE_CREATE,
          entity: 'Purchase',
          entity_id: purchase.id,
          new_value: { totalAmount, paidAmount: dto.paid_amount, targetEmployeeId },
        },
      });

      // i. Gider tablosuna ALIM olarak yansıt
      await tx.expense.create({
        data: {
          company_id: companyId,
          employee_id: targetEmployeeId,
          title: `Alım Bedeli #${purchase.id}`,
          amount: totalAmount,
          category: 'ALIM',
          description: dto.supplier_id
            ? `Tedarikçi ID: ${dto.supplier_id} üzerinden yapılan ürün alımı`
            : `Müşteri ID: ${dto.customer_id} üzerinden yapılan cihaz alımı`,
        },
      });

      return purchase;
    });
  }

  // ==================== LİSTELEME (SAYFALAMA) ====================
  async findAll(
    companyId: number,
    pagination: PaginationDto,
  ): Promise<PaginatedResult<any>> {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.purchase.findMany({
        where: { company_id: companyId },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
        include: {
          supplier: { select: { name: true } },
          customer: { select: { name: true } },
          employee: { select: { name: true } },
          items: {
            include: {
              bulkProduct: { select: { brand: true, model: true, barcode: true } },
              singleDevice: { select: { name: true, imei: true } },
            },
          },
        },
      }),
      this.prisma.purchase.count({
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

  // ==================== DETAY GÖRÜNTÜLEME ====================
  async findOne(companyId: number, id: number) {
    const purchase = await this.prisma.purchase.findFirst({
      where: { id, company_id: companyId },
      include: {
        supplier: { select: { name: true } },
        customer: { select: { name: true } },
        employee: { select: { name: true } },
        items: {
          include: {
            bulkProduct: { select: { brand: true, model: true, barcode: true } },
            singleDevice: { select: { name: true, imei: true } },
          },
        },
      },
    });

    if (!purchase) {
      throw new NotFoundException('Alım kaydı bulunamadı');
    }

    return purchase;
  }
}