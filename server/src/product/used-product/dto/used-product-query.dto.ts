import { IsOptional, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { UsedStatus } from '@prisma/client';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class UsedProductQueryDto extends PaginationDto {
  @ApiPropertyOptional({ enum: UsedStatus })
  @IsOptional()
  @IsEnum(UsedStatus)
  status?: UsedStatus;
}
