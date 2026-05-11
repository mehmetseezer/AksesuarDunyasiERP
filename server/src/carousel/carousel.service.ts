import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateCarouselSlideDto,
  UpdateCarouselSlideDto,
} from './dto/carousel.dto';

@Injectable()
export class CarouselService {
  constructor(private prisma: PrismaService) {}

  async create(
    companyId: number,
    dto: CreateCarouselSlideDto,
    imageUrl: string,
  ) {
    return this.prisma.carouselSlide.create({
      data: {
        ...dto,
        company_id: companyId,
        image_url: imageUrl,
      },
    });
  }

  async findAll(companyId: number, onlyActive = false) {
    return this.prisma.carouselSlide.findMany({
      where: {
        company_id: companyId,
        ...(onlyActive ? { is_active: true } : {}),
      },
      orderBy: {
        order: 'asc',
      },
    });
  }

  async findOne(companyId: number, id: number) {
    const slide = await this.prisma.carouselSlide.findFirst({
      where: { id, company_id: companyId },
    });
    if (!slide) throw new NotFoundException('Slayt bulunamadı');
    return slide;
  }

  async update(
    companyId: number,
    id: number,
    dto: UpdateCarouselSlideDto,
    imageUrl?: string,
  ) {
    await this.findOne(companyId, id);
    return this.prisma.carouselSlide.update({
      where: { id },
      data: {
        ...dto,
        ...(imageUrl ? { image_url: imageUrl } : {}),
      },
    });
  }

  async remove(companyId: number, id: number) {
    await this.findOne(companyId, id);
    return this.prisma.carouselSlide.delete({
      where: { id },
    });
  }
}
