import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateSingleDeviceDto } from './dto/create-single-device.dto';
import { UpdateSingleDeviceDto } from './dto/update-single-device.dto';
import { MovementType, DeviceStatus, Prisma, TransactionStatus, AuditAction } from '@prisma/client';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { PaginatedResult } from '../../common/interfaces/pagination.interface';
import { Response } from 'express';
import { streamExcelSheet } from '../../common/utils/excel.util';

@Injectable()
export class SingleDeviceService {
  constructor(private prisma: PrismaService) {}

  async create(companyId: number, dto: CreateSingleDeviceDto) {
    const existing = await this.prisma.singleDevice.findUnique({
      where: {
        company_id_imei: {
          company_id: companyId,
          imei: dto.imei,
        },
      },
    });

    if (existing) {
      throw new ConflictException('Bu IMEI numarası zaten sistemde kayıtlı');
    }

    const product = await this.prisma.singleDevice.create({
      data: {
        ...dto,
        company: { connect: { id: companyId } },
      },
    } as any);

    if (product.status === DeviceStatus.IN_STOCK) {
      await this.prisma.stockMovement.create({
        data: {
          company_id: companyId,
          single_device_id: product.id,
          type: MovementType.IN,
          quantity: 1,
          reason: 'Ürün stoğa eklendi',
        },
      });
    }

    return product;
  }

  async findAll(
    companyId: number,
    pagination: PaginationDto,
    search?: string,
  ): Promise<PaginatedResult<any>> {
    const {
      page = 1,
      limit = 10,
      supplierId,
      deviceCondition,
      minBattery,
      maxBattery,
    } = pagination;
    const skip = (page - 1) * limit;

    const where: Prisma.SingleDeviceWhereInput = {
      company_id: companyId,
      deleted_at: null,
    };

    if (deviceCondition) {
      where.device_condition = deviceCondition as any;
    }

    if (minBattery !== undefined || maxBattery !== undefined) {
      where.battery_health = {};
      if (minBattery !== undefined) {
        (where.battery_health as Prisma.IntFilter).gte = Number(minBattery);
      }
      if (maxBattery !== undefined) {
        (where.battery_health as Prisma.IntFilter).lte = Number(maxBattery);
      }
    }

    if (supplierId) {
      where.purchaseItems = {
        some: {
          purchase: {
            supplier_id: supplierId,
          },
        },
      };
    }

    if (search) {
      where.AND = [
        {
          OR: [{ name: { contains: search } }, { imei: { contains: search } }],
        },
      ];
    }

    const [data, total, statsData] = await Promise.all([
      this.prisma.singleDevice.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
        include: {
          purchaseItems: {
            include: {
              purchase: {
                include: {
                  supplier: {
                    select: { name: true, id: true },
                  },
                },
              },
            },
          },
        },
      }),
      this.prisma.singleDevice.count({
        where,
      }),
      this.calculateStats(companyId),
    ]);

    // Tedarikçi bilgisini düzleştirelim (flatten)
    const formattedData = data.map((device) => {
      const supplier = device.purchaseItems?.[0]?.purchase?.supplier;
      return {
        ...device,
        supplier: supplier || null,
      };
    });

    return {
      data: formattedData,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      stats: statsData,
    };
  }

  private async calculateStats(companyId: number) {
    const [inStockData, totalSold] = await Promise.all([
      this.prisma.singleDevice.aggregate({
        where: {
          company_id: companyId,
          status: DeviceStatus.IN_STOCK,
          deleted_at: null,
        },
        _sum: { purchase_price: true },
        _count: { id: true },
      }),
      this.prisma.singleDevice.count({
        where: {
          company_id: companyId,
          status: DeviceStatus.SOLD,
          deleted_at: null,
        },
      }),
    ]);

    return {
      totalInStock: inStockData._count.id || 0,
      totalStockValue: Number(inStockData._sum.purchase_price || 0),
      totalSold: totalSold || 0,
    };
  }

  async findByStatus(
    companyId: number,
    status: DeviceStatus,
    pagination: PaginationDto,
    search?: string,
  ): Promise<PaginatedResult<any>> {
    const {
      page = 1,
      limit = 10,
      supplierId,
      deviceCondition,
      minBattery,
      maxBattery,
    } = pagination;
    const skip = (page - 1) * limit;

    const where: Prisma.SingleDeviceWhereInput = {
      company_id: companyId,
      status,
      deleted_at: null,
    };

    if (deviceCondition) {
      where.device_condition = deviceCondition as any;
    }

    if (minBattery !== undefined || maxBattery !== undefined) {
      where.battery_health = {};
      if (minBattery !== undefined) {
        (where.battery_health as Prisma.IntFilter).gte = Number(minBattery);
      }
      if (maxBattery !== undefined) {
        (where.battery_health as Prisma.IntFilter).lte = Number(maxBattery);
      }
    }

    if (supplierId) {
      where.purchaseItems = {
        some: {
          purchase: {
            supplier_id: supplierId,
          },
        },
      };
    }

    if (search) {
      const orConditions: Prisma.SingleDeviceWhereInput[] = [
        { name: { contains: search } },
        { imei: { contains: search } },
      ];

      if (
        search.toUpperCase().startsWith('T') &&
        /^\d+$/.test(search.substring(1))
      ) {
        orConditions.push({ id: parseInt(search.substring(1)) });
      } else if (/^\d+$/.test(search) && search.length < 10) {
        orConditions.push({ id: parseInt(search) });
      }

      where.AND = [
        {
          OR: orConditions,
        },
      ];
    }

    const [data, total, statsData] = await Promise.all([
      this.prisma.singleDevice.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
        include: {
          purchaseItems: {
            include: {
              purchase: {
                include: {
                  supplier: {
                    select: { name: true, id: true },
                  },
                },
              },
            },
          },
        },
      }),
      this.prisma.singleDevice.count({
        where,
      }),
      this.calculateStats(companyId),
    ]);

    const formattedData = data.map((device) => {
      const supplier = device.purchaseItems?.[0]?.purchase?.supplier;
      return {
        ...device,
        supplier: supplier || null,
      };
    });

    return {
      data: formattedData,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      stats: statsData,
    };
  }

  async findOne(companyId: number, id: number) {
    const product = await this.prisma.singleDevice.findFirst({
      where: {
        id,
        company_id: companyId,
        deleted_at: null,
      },
    });

    if (!product) {
      throw new NotFoundException('Ürün bulunamadı');
    }

    return product;
  }

  async findByImei(companyId: number, imei: string) {
    const product = await this.prisma.singleDevice.findFirst({
      where: {
        imei,
        company_id: companyId,
        deleted_at: null,
      },
    });

    if (!product) {
      throw new NotFoundException('Bu IMEI numarasına ait ürün bulunamadı');
    }

    return product;
  }

  async getCommercialHistory(
    companyId: number,
    id: number,
    pagination: PaginationDto,
  ) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [purchaseItems, saleItems, returnItems, supplierReturnItems] =
      await Promise.all([
        this.prisma.purchaseItem.findMany({
          where: {
            single_device_id: id,
            purchase: {
              company_id: companyId,
              status: { not: TransactionStatus.CANCELLED },
            },
          },
          include: {
            purchase: {
              include: { supplier: true, customer: true, employee: true },
            },
          },
        }),
        this.prisma.saleItem.findMany({
          where: {
            single_device_id: id,
            sale: {
              company_id: companyId,
              status: { not: TransactionStatus.CANCELLED },
            },
          },
          include: { sale: { include: { customer: true, employee: true } } },
        }),
        this.prisma.returnItem.findMany({
          where: {
            single_device_id: id,
            return: {
              company_id: companyId,
              status: { not: TransactionStatus.CANCELLED },
            },
          },
          include: { return: { include: { customer: true, employee: true } } },
        }),
        this.prisma.supplierReturnItem.findMany({
          where: {
            single_device_id: id,
            supplierReturn: {
              company_id: companyId,
              status: { not: TransactionStatus.CANCELLED },
            },
          },
          include: {
            supplierReturn: { include: { supplier: true, employee: true } },
          },
        }),
      ]);

    const allItems = [
      ...purchaseItems.map((item) => ({
        ...item,
        type: 'PURCHASE',
        date: item.purchase.created_at,
      })),
      ...saleItems.map((item) => ({
        ...item,
        type: 'SALE',
        date: item.sale.created_at,
      })),
      ...returnItems.map((item) => ({
        ...item,
        type: 'RETURN',
        date: item.return.created_at,
      })),
      ...supplierReturnItems.map((item) => ({
        ...item,
        type: 'SUPPLIER_RETURN',
        date: item.supplierReturn.created_at,
      })),
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const total = allItems.length;
    const data = allItems.slice(skip, skip + limit);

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

  async getStockMovements(
    companyId: number,
    id: number,
    pagination: PaginationDto,
  ) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.stockMovement.findMany({
        where: { single_device_id: id, company_id: companyId },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.stockMovement.count({
        where: { single_device_id: id, company_id: companyId },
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

  async update(companyId: number, id: number, dto: UpdateSingleDeviceDto) {
    const product = await this.prisma.singleDevice.findFirst({
      where: { id, company_id: companyId, deleted_at: null },
    });

    if (!product) {
      throw new NotFoundException('Ürün bulunamadı');
    }

    if (dto.imei && dto.imei !== product.imei) {
      const existing = await this.prisma.singleDevice.findUnique({
        where: {
          company_id_imei: {
            company_id: companyId,
            imei: dto.imei,
          },
        },
      });
      if (existing) {
        throw new ConflictException('Bu IMEI numarası zaten sistemde kayıtlı');
      }
    }

    const oldStatus = product.status;
    const newStatus = dto.status !== undefined ? dto.status : oldStatus;

    const updated = await this.prisma.singleDevice.update({
      where: { id },
      data: dto,
    });

    if (newStatus !== oldStatus) {
      let movementType: MovementType | null = null;
      let reason = '';

      if (
        newStatus === DeviceStatus.IN_STOCK &&
        oldStatus !== DeviceStatus.IN_STOCK
      ) {
        movementType = MovementType.IN;
        reason = 'Ürün stoğa geri alındı';
      } else if (
        newStatus !== DeviceStatus.IN_STOCK &&
        oldStatus === DeviceStatus.IN_STOCK
      ) {
        movementType = MovementType.OUT;
        reason = `Ürün durumu değişti: ${newStatus}`;
      }

      if (movementType) {
        await this.prisma.stockMovement.create({
          data: {
            company_id: companyId,
            single_device_id: id,
            type: movementType,
            quantity: 1,
            reason,
          },
        });
      }
    }

    return updated;
  }

  async remove(companyId: number, id: number, employeeId?: number, forceType?: 'LOST' | 'SCRAPPED') {
    const product = await this.prisma.singleDevice.findFirst({
      where: { id, company_id: companyId, deleted_at: null },
    });

    if (!product) {
      throw new NotFoundException('Ürün bulunamadı');
    }

    if (product.status !== DeviceStatus.IN_STOCK) {
      throw new BadRequestException(
        'Sadece stokta olan cihazlar silinebilir. Satılmış veya iade edilmiş cihazlar finansal kayıtlara bağlı olduğu için silinemez.',
      );
    }

    // 1. Cihazın satın alma ilişkisini ve tedarikçi borç durumunu kontrol et
    const purchaseItem = await this.prisma.purchaseItem.findFirst({
      where: {
        single_device_id: id,
        purchase: {
          status: { not: TransactionStatus.CANCELLED },
        },
      },
      include: {
        purchase: {
          include: {
            supplier: true,
          },
        },
      },
    });

    let targetStatus: DeviceStatus = DeviceStatus.SCRAPPED;

    if (purchaseItem && purchaseItem.purchase.supplier_id) {
      const purchase = purchaseItem.purchase;
      const unpaidAmount = Number(purchase.total_amount) - Number(purchase.paid_amount);

      if (unpaidAmount > 0) {
        if (!forceType) {
          throw new BadRequestException(
            `Bu cihaz, #${purchase.id} nolu Alım faturası ile ${purchase.supplier.name} tedarikçisinden borçlu olarak alınmıştır (Kalan Borç: ${unpaidAmount} TL). Cihazı doğrudan silemezsiniz. Lütfen alımı iptal edin veya cihazı zayiat/fire olarak stoktan düşürün. Zayiat olarak stoktan düşmek istiyorsanız parametre olarak 'LOST' veya 'SCRAPPED' değeri göndermelisiniz.`
          );
        }
        targetStatus = forceType === 'LOST' ? DeviceStatus.LOST : DeviceStatus.SCRAPPED;
      }
    }

    if (forceType) {
      targetStatus = forceType === 'LOST' ? DeviceStatus.LOST : DeviceStatus.SCRAPPED;
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.stockMovement.create({
        data: {
          company_id: companyId,
          single_device_id: id,
          type: MovementType.OUT,
          quantity: 1,
          reason: `Ürün sistemden silindi (Durum: ${targetStatus === DeviceStatus.LOST ? 'Kayıp' : 'Hurda/Zayiat'})`,
        },
      });

      const updated = await tx.singleDevice.update({
        where: { id },
        data: { 
          deleted_at: new Date(), 
          status: targetStatus,
          imei: product.imei ? `${product.imei}_deleted_${Date.now()}` : null
        },
      });

      if (employeeId) {
        await tx.eventStore.create({
          data: {
            company_id: companyId,
            aggregate_type: 'DEVICE_DELETE',
            aggregate_id: id,
            event_type: 'CREATED',
            employee_id: employeeId,
            payload: {
              device_id: id,
              original_imei: product.imei,
              original_status: product.status,
              name: product.name,
            },
          },
        });
      }

      return updated;
    });
  }

  async cancelDeviceDelete(companyId: number, id: number, employeeId: number) {
    const device = await this.prisma.singleDevice.findFirst({
      where: { id, company_id: companyId },
    });

    if (!device) {
      throw new NotFoundException('Cihaz bulunamadı');
    }

    if (device.deleted_at === null) {
      throw new BadRequestException('Bu cihaz zaten silinmemiş');
    }

    // Retrieve original imei and status from EventStore
    const deleteEvent = await this.prisma.eventStore.findFirst({
      where: {
        company_id: companyId,
        aggregate_type: 'DEVICE_DELETE',
        aggregate_id: id,
        event_type: 'CREATED',
      },
      orderBy: { created_at: 'desc' },
    });

    if (!deleteEvent) {
      throw new NotFoundException('Silme işlemine ait olay kaydı bulunamadı.');
    }

    const payload = deleteEvent.payload as any;
    const originalImei = payload?.original_imei || null;
    const originalStatus = payload?.original_status || DeviceStatus.IN_STOCK;

    // Check if another active device with same IMEI exists
    if (originalImei) {
      const existing = await this.prisma.singleDevice.findFirst({
        where: {
          company_id: companyId,
          imei: originalImei,
          deleted_at: null,
          NOT: { id },
        },
      });

      if (existing) {
        throw new ConflictException(
          'Aynı IMEI numarasına sahip başka bir aktif cihaz mevcut, geri alma iptal edildi.',
        );
      }
    }

    return this.prisma.$transaction(async (tx) => {
      // Restore stock movement as well (create an IN movement since we deleted it with OUT)
      await tx.stockMovement.create({
        data: {
          company_id: companyId,
          single_device_id: id,
          type: MovementType.IN,
          quantity: 1,
          reason: 'Cihaz silme işlemi geri alındı (Stoka geri eklendi)',
        },
      });

      // Restore the device
      return tx.singleDevice.update({
        where: { id },
        data: {
          deleted_at: null,
          status: originalStatus,
          imei: originalImei,
        },
      });
    });
  }

  async findShowcaseItems(companyId: number) {
    return this.prisma.singleDevice.findMany({
      where: {
        company_id: companyId,
        is_showcase: true,
        deleted_at: null,
        status: DeviceStatus.IN_STOCK,
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async exportExcel(
    companyId: number,
    employeeId: number,
    query: any,
    res: Response,
  ): Promise<void> {
    const {
      status,
      supplierId,
      deviceCondition,
      minBattery,
      maxBattery,
      search,
    } = query;

    const where: Prisma.SingleDeviceWhereInput = {
      company_id: companyId,
      deleted_at: null,
    };

    if (status) {
      where.status = status;
    }

    if (deviceCondition) {
      where.device_condition = deviceCondition;
    }

    if (minBattery !== undefined && minBattery !== null && minBattery !== '') {
      where.battery_health = where.battery_health || {};
      (where.battery_health as Prisma.IntFilter).gte = Number(minBattery);
    }
    if (maxBattery !== undefined && maxBattery !== null && maxBattery !== '') {
      where.battery_health = where.battery_health || {};
      (where.battery_health as Prisma.IntFilter).lte = Number(maxBattery);
    }

    if (supplierId) {
      where.purchaseItems = {
        some: {
          purchase: {
            supplier_id: Number(supplierId),
          },
        },
      };
    }

    if (search) {
      where.AND = [
        {
          OR: [{ name: { contains: search } }, { imei: { contains: search } }],
        },
      ];
    }

    const data = await this.prisma.singleDevice.findMany({
      where,
      orderBy: { created_at: 'desc' },
      select: {
        name: true,
        imei: true,
        capacity: true,
        warranty: true,
        device_condition: true,
        battery_health: true,
        purchase_price: true,
        status: true,
        condition_note: true,
        purchaseItems: {
          take: 1,
          select: {
            purchase: {
              select: {
                supplier: {
                  select: {
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    await this.prisma.auditLog.create({
      data: {
        company_id: companyId,
        employee_id: employeeId,
        action: AuditAction.REPORT_EXPORT,
        entity: 'SingleDevice',
        new_value: { query, count: data.length },
      },
    });

    const columns = [
      { header: 'Cihaz Adı', key: 'name', width: 25 },
      { header: 'IMEI / Seri No', key: 'imei', width: 20 },
      { header: 'Hafıza', key: 'capacity', width: 12 },
      { header: 'Garanti', key: 'warranty', width: 15 },
      { header: 'Kozmetik Durum', key: 'device_condition', width: 15 },
      { header: 'Batarya Sağlığı', key: 'battery_health', width: 18 },
      { header: 'Alış Fiyatı', key: 'purchase_price', width: 15, isCurrency: true },
      { header: 'Stok Durumu', key: 'status', width: 15 },
      { header: 'Tedarikçi', key: 'supplier', width: 25 },
      { header: 'Durum Notu', key: 'condition_note', width: 30 },
    ];

    const conditionMap: Record<string, string> = {
      NEW: 'Sıfır',
      USED: 'İkinci El',
      DISPLAY: 'Teşhir',
    };

    const statusMap: Record<string, string> = {
      IN_STOCK: 'Stokta',
      SOLD: 'Satıldı',
      REPAIR: 'Tamirde',
      RETURNED: 'İade Edildi',
    };

    const formattedData = data.map((device) => {
      const supplierName = device.purchaseItems?.[0]?.purchase?.supplier?.name || 'Belirtilmemiş';
      return {
        name: device.name,
        imei: device.imei || '',
        capacity: device.capacity || '',
        warranty: device.warranty || '',
        device_condition: conditionMap[device.device_condition] || device.device_condition,
        battery_health: device.battery_health !== null ? `%${device.battery_health}` : '',
        purchase_price: Number(device.purchase_price),
        status: statusMap[device.status] || device.status,
        supplier: supplierName,
        condition_note: device.condition_note || '',
      };
    });

    await streamExcelSheet(res, 'Tekil Cihazlar', columns, formattedData);
  }
}
