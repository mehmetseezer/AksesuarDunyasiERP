import {
  Controller,
  Get,
  Param,
  Query,
  NotFoundException,
} from '@nestjs/common';
import { SingleDeviceService } from './single-device.service';
import { PrismaService } from '../../prisma/prisma.service';
import { DeviceStatus } from '@prisma/client';

@Controller('public/showcase')
export class ShowcaseController {
  constructor(
    private readonly singleDeviceService: SingleDeviceService,
    private readonly prisma: PrismaService,
  ) {}

  @Get(':subdomain')
  async getShowcaseItems(
    @Param('subdomain') subdomain: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 12,
    @Query('search') search?: string,
    @Query('minPrice') minPrice?: number,
    @Query('maxPrice') maxPrice?: number,
    @Query('color') color?: string,
    @Query('capacity') capacity?: string,
    @Query('hasBox') hasBox?: string,
    @Query('minBattery') minBattery?: number,
  ) {
    let company = await this.prisma.company.findUnique({
      where: { subdomain },
    });

    if (!company) {
      company = await this.prisma.company.findFirst();
    }

    if (!company) {
      throw new NotFoundException('No company found in system');
    }

    const skip = (page - 1) * limit;
    const where: any = {
      company_id: company.id,
      is_showcase: true,
      deleted_at: null,
      status: DeviceStatus.IN_STOCK,
    };

    // Filter Logic
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { color: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (minPrice || maxPrice) {
      where.selling_price = {};
      if (minPrice) where.selling_price.gte = Number(minPrice);
      if (maxPrice) where.selling_price.lte = Number(maxPrice);
    }

    if (color) where.color = { contains: color };
    if (capacity) where.capacity = { contains: capacity };
    if (hasBox !== undefined) where.has_box = hasBox === 'true';
    if (minBattery) where.battery_health = { gte: Number(minBattery) };

    const [data, total] = await Promise.all([
      this.prisma.singleDevice.findMany({
        where,
        orderBy: { created_at: 'desc' },
        skip: Number(skip),
        take: Number(limit),
      }),
      this.prisma.singleDevice.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  @Get(':subdomain/:id')
  async getShowcaseItem(
    @Param('subdomain') subdomain: string,
    @Param('id') id: string,
  ) {
    let company = await this.prisma.company.findUnique({
      where: { subdomain },
    });

    // Fallback for local testing
    if (!company) {
      company = await this.prisma.company.findFirst();
    }

    if (!company) {
      throw new NotFoundException('Company not found');
    }

    const device = await this.prisma.singleDevice.findFirst({
      where: {
        id: parseInt(id),
        company_id: company.id,
        is_showcase: true,
        status: DeviceStatus.IN_STOCK,
      },
    });

    if (!device) {
      throw new NotFoundException('Device not found in showcase');
    }

    return device;
  }
}
