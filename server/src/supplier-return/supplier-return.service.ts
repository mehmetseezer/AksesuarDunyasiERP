import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSupplierReturnDto } from './dto/create-supplier-return.dto';
import { MovementType, DeviceStatus, CashTransactionType } from '@prisma/client';

@Injectable()
export class SupplierReturnService {
  constructor(private prisma: PrismaService) {}

  async create(companyId: number, employeeId: number, dto: CreateSupplierReturnDto) {
    const supplier = await this.prisma.supplier.findFirst({
      where: { id: dto.supplier_id, company_id: companyId },
    });
    if (!supplier) throw new NotFoundException('Tedarikçi bulunamadı');

    return this.prisma.$transaction(async (tx) => {
      // 1. İade kaydı oluştur
      const supplierReturn = await tx.supplierReturn.create({
        data: {
          company_id: companyId,
          supplier_id: dto.supplier_id,
          employee_id: employeeId,
          purchase_id: dto.purchase_id,
          total_amount: dto.total_amount,
          received_amount: dto.received_amount,
          reason: dto.reason,
        },
      });

      // 2. Kalemleri ekle ve stokları güncelle
      for (const item of dto.items) {
        await tx.supplierReturnItem.create({
          data: {
            supplier_return_id: supplierReturn.id,
            purchase_item_id: item.purchase_item_id,
            bulk_product_id: item.bulk_product_id,
            single_device_id: item.single_device_id,
            quantity: item.quantity,
            unit_price: item.unit_price,
          },
        });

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
              reason: `Tedarikçi İadesi #${supplierReturn.id}`,
            },
          });
        } else if (item.single_device_id) {
          await tx.singleDevice.update({
            where: { id: item.single_device_id },
            data: { status: DeviceStatus.RETURNED },
          });
          await tx.stockMovement.create({
            data: {
              company_id: companyId,
              single_device_id: item.single_device_id,
              type: MovementType.OUT,
              quantity: 1,
              reason: `Tedarikçi İadesi #${supplierReturn.id}`,
            },
          });
        }
      }

      // 3. Borçtan düşme mantığı
      const debtAdjustment = dto.total_amount - dto.received_amount;
      if (debtAdjustment > 0) {
        await tx.supplier.update({
          where: { id: dto.supplier_id },
          data: { total_debt: { decrement: debtAdjustment } },
        });
      }

      // 4. Nakit girişi varsa kasaya ekle
      if (dto.received_amount > 0) {
        const cashRegister = await tx.cashRegister.findUnique({
          where: { company_id: companyId },
        });
        if (!cashRegister) throw new BadRequestException('Kasa bulunamadı');

        await tx.cashRegister.update({
          where: { id: cashRegister.id },
          data: { balance: { increment: dto.received_amount } },
        });

        await tx.cashTransaction.create({
          data: {
            company_id: companyId,
            cash_register_id: cashRegister.id,
            type: CashTransactionType.SUPPLIER_PAYMENT,
            amount: dto.received_amount,
            reference_id: supplierReturn.id,
            description: `Tedarikçi İadesi #${supplierReturn.id} Nakit Girişi`,
          },
        });
      }

      return supplierReturn;
    });
  }

  async findAll(companyId: number, pagination: { page?: number; limit?: number }) {
    const page = Number(pagination.page) || 1;
    const limit = Number(pagination.limit) || 10;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.supplierReturn.findMany({
        where: { company_id: companyId },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
        include: {
          supplier: { select: { name: true } },
          employee: { select: { name: true } },
          items: {
            include: {
              bulkProduct: { select: { brand: true, model: true } },
              singleDevice: { select: { name: true, imei: true } },
              purchaseItem: { include: { purchase: { select: { id: true, created_at: true } } } },
            },
          },
        },
      }),
      this.prisma.supplierReturn.count({ where: { company_id: companyId } }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(companyId: number, id: number) {
    const res = await this.prisma.supplierReturn.findFirst({
      where: { id, company_id: companyId },
      include: {
        supplier: true,
        employee: { select: { name: true } },
        items: {
          include: {
            bulkProduct: true,
            singleDevice: true,
            purchaseItem: { include: { purchase: { select: { id: true, created_at: true } } } },
          },
        },
      },
    });
    if (!res) throw new NotFoundException('İade kaydı bulunamadı');
    return res;
  }
}
