import { Module } from '@nestjs/common';
import { NewProductController } from './new-product/new-product.controller';
import { NewProductService } from './new-product/new-product.service';
import { UsedProductController } from './used-product/used-product.controller';
import { UsedProductService } from './used-product/used-product.service';

@Module({
  controllers: [NewProductController, UsedProductController],
  providers: [NewProductService, UsedProductService]
})
export class ProductModule {}
