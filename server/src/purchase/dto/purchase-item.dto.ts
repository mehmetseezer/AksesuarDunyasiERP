import { IsNumber, IsOptional, Min, ValidateIf, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class PurchaseItemDto {
  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  @IsNumber()
  @ValidateIf((o) => !o.used_product_id && o.used_product_imei === undefined)
  @Type(() => Number)
  new_product_id?: number;

  @ApiProperty({ example: 5, required: false })
  @IsOptional()
  @IsNumber()
  @ValidateIf((o) => !o.new_product_id)
  @Type(() => Number)
  used_product_id?: number;

  @ApiProperty({ example: '356789012345678', required: false })
  @IsString()
  @IsOptional()
  @ValidateIf((o) => !o.new_product_id && !o.used_product_id)
  used_product_imei?: string; // Yeni ikinci el ürün eklemek için IMEI

  @ApiPropertyOptional({ example: 'iPhone 13' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: '128GB, Blue' })
  @IsOptional()
  @IsString()
  specs?: string;

  @ApiPropertyOptional({ example: 'Sıfır gibi' })
  @IsOptional()
  @IsString()
  condition?: string;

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

  @ApiPropertyOptional({ example: 18000.0 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Type(() => Number)
  selling_price?: number;

  @ApiPropertyOptional({ example: 90 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  battery_health?: number;
}