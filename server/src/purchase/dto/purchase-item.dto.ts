import { IsNumber, IsOptional, Min, ValidateIf, IsString, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DeviceCondition } from '@prisma/client';
import { Type } from 'class-transformer';

export class PurchaseItemDto {
  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @IsNumber()
  @ValidateIf((o) => !o.single_device_id && o.single_device_imei === undefined)
  @Type(() => Number)
  bulk_product_id?: number;

  @ApiProperty({ example: 5, required: false })
  @IsOptional()
  @IsNumber()
  @ValidateIf((o) => !o.bulk_product_id)
  @Type(() => Number)
  single_device_id?: number;

  @ApiProperty({ example: '356789012345678', required: false })
  @IsString()
  @IsOptional()
  @ValidateIf((o) => !o.bulk_product_id && !o.single_device_id)
  single_device_imei?: string; // Yeni ikinci el ürün eklemek için IMEI

  @ApiPropertyOptional({ example: 'iPhone 13' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: '128GB, Blue' })
  @IsOptional()
  @IsString()
  specs?: string;

  @ApiPropertyOptional({ enum: DeviceCondition })
  @IsOptional()
  @IsEnum(DeviceCondition)
  device_condition?: DeviceCondition;

  @ApiPropertyOptional({ example: 'Kılcal çizikler mevcut' })
  @IsOptional()
  @IsString()
  condition_note?: string;

  @ApiProperty({ example: 2, default: 1 })
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  quantity: number;

  @ApiProperty({ example: 15000.0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Type(() => Number)
  unit_cost: number;

  @ApiPropertyOptional({ example: 90 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  battery_health?: number;
}