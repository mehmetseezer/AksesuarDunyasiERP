import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSaleDto } from './dto/create-sale.dto';
import { MovementType, UsedStatus, AuditAction, CashTransactionType } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';
import { PaginationDto } from '../common/dto/pagination.dto';
import { PaginatedResult } from '../common/interfaces/pagination.interface';

@Injectable()
export class SaleService {
  constructor(private prisma: PrismaService) {}

  // ------------------- SATIŞ OLUŞTURMA -------------------
  async create(companyId: number, employeeId: number, dto: CreateSaleDto) {
    const targetEmployeeId = dto.employee_id || employeeId;
    // 1. Müşteri kontrolü
    if (dto.customer_id) {
      const customer = await this.prisma.customer.findFirst({
        where: { id: dto.customer_id, company_id: companyId, deleted_at: null },
      });
      if (!customer) {
        throw new NotFoundException('Müşteri bulunamadı');
      }
    }

    // 2. Ürünleri gruplandır
    const newProductIds = dto.items
      .filter(item => item.new_product_id)
      .map(item => item.new_product_id);
    const usedProductIds = dto.items
      .filter(item => item.used_product_id)
      .map(item => item.used_product_id);

    // 3. Veritabanından ürünleri çek
    const [newProducts, usedProducts] = await Promise.all([
      newProductIds.length > 0
        ? this.prisma.newProduct.findMany({
            where: { id: { in: newProductIds }, company_id: companyId, deleted_at: null },
          })
        : [],
      usedProductIds.length > 0
        ? this.prisma.usedProduct.findMany({
            where: { id: { in: usedProductIds }, company_id: companyId, deleted_at: null },
          })
        : [],
    ]);

    if (newProducts.length !== newProductIds.length || usedProducts.length !== usedProductIds.length) {
      throw new NotFoundException('Bazı ürünler bulunamadı');
    }

    // 4. Stok kontrolü, toplam tutar ve maliyet hesapla
    let totalAmount = 0;
    let totalCost = 0;
    const newProductUpdates: { id: number; newQuantity: number }[] = [];
    const usedProductUpdates: { id: number; newStatus: UsedStatus }[] = [];

    for (const item of dto.items) {
      let cost = 0;

      if (item.new_product_id) {
        const product = newProducts.find(p => p.id === item.new_product_id);
        if (!product) continue;

        if (product.quantity < item.quantity) {
          throw new BadRequestException(
            `${product.brand} ${product.model} için yetersiz stok (Mevcut: ${product.quantity})`,
          );
        }

        cost = Number(product.purchase_price) * item.quantity;
        newProductUpdates.push({
          id: product.id,
          newQuantity: product.quantity - item.quantity,
        });
      } else if (item.used_product_id) {
        const product = usedProducts.find(p => p.id === item.used_product_id);
        if (!product) continue;

        if (product.status !== UsedStatus.IN_STOCK) {
          throw new BadRequestException(
            `${product.name} (IMEI: ${product.imei}) şu anda stokta değil (Durum: ${product.status})`,
          );
        }

        cost = Number(product.purchase_price);
        usedProductUpdates.push({
          id: product.id,
          newStatus: UsedStatus.SOLD,
        });
      }

      totalAmount += item.unit_price * item.quantity;
      totalCost += cost;
    }

    const profit = totalAmount - totalCost;

    // 5. Transaction
    return this.prisma.$transaction(async (tx) => {
      const sale = await tx.sale.create({
        data: {
          company_id: companyId,
          employee_id: targetEmployeeId,
          customer_id: dto.customer_id,
          total_amount: totalAmount,
          paid_amount: dto.paid_amount,
          profit: profit,
          trade_id: uuidv4(),
        },
      });

      for (const item of dto.items) {
        await tx.saleItem.create({
          data: {
            sale_id: sale.id,
            new_product_id: item.new_product_id,
            used_product_id: item.used_product_id,
            quantity: item.quantity,
            unit_price: item.unit_price,
          },
        });
      }

      for (const update of newProductUpdates) {
        const product = await tx.newProduct.update({
          where: { id: update.id },
          data: { quantity: update.newQuantity },
        });

        await tx.stockMovement.create({
          data: {
            company_id: companyId,
            new_product_id: update.id,
            type: MovementType.OUT,
            quantity: product.quantity - update.newQuantity,
            reason: `Satış #${sale.id}`,
          },
        });
      }

      for (const update of usedProductUpdates) {
        await tx.usedProduct.update({
          where: { id: update.id },
          data: { status: update.newStatus },
        });

        await tx.stockMovement.create({
          data: {
            company_id: companyId,
            used_product_id: update.id,
            type: MovementType.OUT,
            quantity: 1,
            reason: `Satış #${sale.id}`,
          },
        });
      }

      const remaining = totalAmount - dto.paid_amount;
      if (dto.customer_id && remaining > 0) {
        await tx.customer.update({
          where: { id: dto.customer_id },
          data: { balance: { increment: remaining } },
        });
      }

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
          type: CashTransactionType.SALE_INCOME, // ✅ enum kullanıldı
          amount: dto.paid_amount,
          reference_id: sale.id,
          description: `Satış #${sale.id}`,
        },
      });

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

        await tx.expense.create({
          data: {
            company_id: companyId,
            employee_id: targetEmployeeId,
            title: `Satış Komisyonu #${sale.id}`,
            amount: commissionAmount,
            category: 'KOMİSYON',
            description: `Personel ID: ${targetEmployeeId} için #${sale.id} numaralı satıştan doğan komisyon`,
          },
        });
      }

      await tx.auditLog.create({
        data: {
          company_id: companyId,
          employee_id: employeeId, // Bu token'daki ID olabilir (işlemi asıl tetikleyen)
          action: AuditAction.SALE_CREATE, // ✅ enum kullanıldı
          entity: 'Sale',
          entity_id: sale.id,
          new_value: { totalAmount, paidAmount: dto.paid_amount, profit, targetEmployeeId },
        },
      });

      return sale;
    });
  }

  // ------------------- LİSTELEME (SAYFALAMA) -------------------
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
          customer: { select: { name: true } },
          employee: { select: { name: true } },
          items: {
            include: {
              newProduct: { select: { brand: true, model: true } },
              usedProduct: { select: { name: true, imei: true } },
            },
          },
          commission: true,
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

  // ------------------- DETAY GÖRÜNTÜLEME -------------------
  async findOne(companyId: number, id: number) {
    const sale = await this.prisma.sale.findFirst({
      where: { id, company_id: companyId },
      include: {
        customer: { select: { name: true, phone: true } },
        employee: { select: { name: true } },
        items: {
          include: {
            newProduct: { select: { brand: true, model: true, barcode: true } },
            usedProduct: { select: { name: true, imei: true } },
          },
        },
        commission: {
          include: { rule: { select: { name: true } } },
        },
      },
    });

    if (!sale) {
      throw new NotFoundException('Satış kaydı bulunamadı');
    }

    return sale;
  }
}