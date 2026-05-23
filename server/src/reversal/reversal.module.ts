import { Module } from '@nestjs/common';
import { ReversalService } from './reversal.service';
import { ReversalController } from './reversal.controller';
import { SaleModule } from '../sale/sale.module';
import { PurchaseModule } from '../purchase/purchase.module';
import { SupplierModule } from '../supplier/supplier.module';
import { CustomerModule } from '../customer/customer.module';
import { ExpenseModule } from '../expense/expense.module';
import { ProductModule } from '../product/product.module';

@Module({
  imports: [
    SaleModule,
    PurchaseModule,
    SupplierModule,
    CustomerModule,
    ExpenseModule,
    ProductModule,
  ],
  controllers: [ReversalController],
  providers: [ReversalService],
  exports: [ReversalService],
})
export class ReversalModule {}
