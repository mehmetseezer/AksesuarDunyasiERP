import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PublicController } from './public.controller';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { CustomerModule } from './customer/customer.module';
import { SupplierModule } from './supplier/supplier.module';
import { ProductModule } from './product/product.module';
import { SaleModule } from './sale/sale.module';
import { PurchaseModule } from './purchase/purchase.module';
import { ExpenseModule } from './expense/expense.module';
import { ReportModule } from './report/report.module';
import { ReturnModule } from './return/return.module';
import { TradeModule } from './trade/trade.module';
import { EmployeeModule } from './employee/employee.module';
import { CommissionModule } from './commission/commission.module';
import { AuditModule } from './audit/audit.module';
import { SupplierReturnModule } from './supplier-return/supplier-return.module';
import { IncomeModule } from './income/income.module';
import { SuperAdminModule } from './super-admin/super-admin.module';
import { CarouselModule } from './carousel/carousel.module';
import { BackupModule } from './backup/backup.module';
import { ReversalModule } from './reversal/reversal.module';

import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ThrottlerModule.forRoot([{
      ttl: 60000,
      limit: 100,
    }]),ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    CustomerModule,
    SupplierModule,
    ProductModule,
    SaleModule,
    PurchaseModule,
    ExpenseModule,
    ReportModule,
    ReturnModule,
    TradeModule,
    EmployeeModule,
    CommissionModule,
    AuditModule,
    SupplierReturnModule,
    IncomeModule,
    SuperAdminModule,
    CarouselModule,
    BackupModule,
    ReversalModule,
  ],
  controllers: [AppController, PublicController],
  providers: [AppService],
})
export class AppModule {}
