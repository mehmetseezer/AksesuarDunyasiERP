import {
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
  ValidateIf,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { PurchaseItemDto } from './purchase-item.dto';

export class CreatePurchaseDto {
  @ApiPropertyOptional({ example: 1 })
  @ValidateIf((o) => o.hasNewProduct()) // Eğer yeni ürün varsa zorunlu
  @IsNumber()
  @Type(() => Number)
  supplier_id?: number;

  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  customer_id?: number;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  employee_id?: number;

  @ApiProperty({ type: [PurchaseItemDto] })
  @ValidateNested({ each: true })
  @Type(() => PurchaseItemDto)
  items: PurchaseItemDto[];

  @ApiProperty({ example: 30000.0 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Type(() => Number)
  paid_amount: number;

  @ApiPropertyOptional({ example: 'Toptan alım' })
  @IsOptional()
  @IsString()
  description?: string;

  // Yardımcı metod (validasyon için)
  private hasNewProduct(): boolean {
    return this.items?.some(item => !!item.new_product_id) ?? false;
  }
}