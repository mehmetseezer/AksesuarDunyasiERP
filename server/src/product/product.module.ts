import { Module } from '@nestjs/common';
import { BulkProductController } from './bulk-product/bulk-product.controller';
import { BulkProductService } from './bulk-product/bulk-product.service';
import { SingleDeviceController } from './single-device/single-device.controller';
import { SingleDeviceService } from './single-device/single-device.service';

import { ShowcaseController } from './single-device/showcase.controller';

@Module({
  controllers: [
    BulkProductController,
    SingleDeviceController,
    ShowcaseController,
  ],
  providers: [BulkProductService, SingleDeviceService],
  exports: [SingleDeviceService],
})
export class ProductModule {}
