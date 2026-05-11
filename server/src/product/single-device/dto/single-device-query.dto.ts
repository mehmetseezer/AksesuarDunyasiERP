import { IsOptional, IsEnum, IsInt } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { DeviceStatus, DeviceCondition } from '@prisma/client';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class SingleDeviceQueryDto extends PaginationDto {
  @ApiPropertyOptional({ enum: DeviceStatus })
  @IsOptional()
  @IsEnum(DeviceStatus)
  status?: DeviceStatus;

}
