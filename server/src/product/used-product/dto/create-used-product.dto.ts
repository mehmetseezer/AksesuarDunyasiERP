import { IsString, IsOptional, IsNumber, Min, Max, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { UsedStatus } from '@prisma/client';

export class CreateUsedProductDto {
  @ApiProperty({ example: '356789012345678' })
  @IsString()
  imei: string;

  @ApiProperty({ example: 'Samsung Galaxy S23 Ultra' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: '12GB RAM, 512GB SSD' })
  @IsOptional()
  @IsString()
  specs?: string;

  @ApiPropertyOptional({ example: 95, minimum: 0, maximum: 100 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  @Type(() => Number)
  battery_health?: number;

  @ApiPropertyOptional({ example: 'İyi durumda, çizik yok' })
  @IsOptional()
  @IsString()
  condition?: string;

  @ApiPropertyOptional({ example: 'Ekranda çizikler var' })
  @IsOptional()
  @IsString()
  condition_note?: string;

  @ApiPropertyOptional({ enum: UsedStatus, default: UsedStatus.IN_STOCK })
  @IsOptional()
  @IsEnum(UsedStatus)
  status?: UsedStatus;

  @ApiProperty({ example: 18000.0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Type(() => Number)
  purchase_price: number;

  @ApiProperty({ example: 22000.0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Type(() => Number)
  selling_price: number;
}