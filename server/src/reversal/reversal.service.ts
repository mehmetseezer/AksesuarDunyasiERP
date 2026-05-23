import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SaleService } from '../sale/sale.service';
import { PurchaseService } from '../purchase/purchase.service';
import { SupplierService } from '../supplier/supplier.service';
import { CustomerService } from '../customer/customer.service';
import { ExpenseService } from '../expense/expense.service';
import { SingleDeviceService } from '../product/single-device/single-device.service';

@Injectable()
export class ReversalService {
  constructor(
    private prisma: PrismaService,
    private saleService: SaleService,
    private purchaseService: PurchaseService,
    private supplierService: SupplierService,
    private customerService: CustomerService,
    private expenseService: ExpenseService,
    private singleDeviceService: SingleDeviceService,
  ) {}

  async undoLastAction(companyId: number, employeeId: number) {
    // Find the latest active event log for this company and employee within the last 15 seconds
    const latestEvent = await this.prisma.eventStore.findFirst({
      where: {
        company_id: companyId,
        employee_id: employeeId,
        event_type: 'CREATED',
        created_at: {
          gte: new Date(Date.now() - 15000), // Grace period of 15 seconds
        },
      },
      orderBy: { created_at: 'desc' },
    });

    if (!latestEvent) {
      throw new NotFoundException(
        'Geri alınabilecek son 15 saniyeye ait etkin bir işleminiz bulunamadı.',
      );
    }

    return this.reverseEvent(
      companyId,
      latestEvent.id,
      employeeId,
      'Ctrl+Z Klavye Kısayolu ile Geri Alma',
    );
  }

  async reverseEvent(
    companyId: number,
    eventId: number,
    employeeId: number,
    reason: string,
  ) {
    const event = await this.prisma.eventStore.findFirst({
      where: {
        id: eventId,
        company_id: companyId,
        event_type: 'CREATED',
      },
    });

    if (!event) {
      throw new NotFoundException(
        'İptal edilecek geçerli veya aktif bir olay bulunamadı.',
      );
    }

    const aggregateId = event.aggregate_id;
    let result: any;

    try {
      switch (event.aggregate_type) {
        case 'SALE':
          result = await this.saleService.cancel(companyId, aggregateId, employeeId);
          break;

        case 'PURCHASE':
          result = await this.purchaseService.cancel(companyId, aggregateId, employeeId);
          break;

        case 'SUPPLIER_PAYMENT':
          result = await this.supplierService.cancelSupplierPayment(
            companyId,
            aggregateId,
            employeeId,
            reason,
          );
          break;

        case 'CUSTOMER_PAYMENT':
          result = await this.customerService.cancelCustomerPayment(
            companyId,
            aggregateId,
            employeeId,
            reason,
          );
          break;

        case 'EXPENSE':
          result = await this.expenseService.remove(companyId, aggregateId, employeeId);
          break;

        case 'CUSTOMER_DELETE':
          result = await this.customerService.cancelCustomerDelete(
            companyId,
            aggregateId,
            employeeId,
          );
          break;

        case 'SUPPLIER_DELETE':
          result = await this.supplierService.cancelSupplierDelete(
            companyId,
            aggregateId,
            employeeId,
          );
          break;

        case 'DEVICE_DELETE':
          result = await this.singleDeviceService.cancelDeviceDelete(
            companyId,
            aggregateId,
            employeeId,
          );
          break;


        default:
          throw new BadRequestException(
            `Bilinmeyen geri alma işlem tipi: ${event.aggregate_type}`,
          );
      }

      // Mark the event as reversed in the event store to prevent duplicate reversals
      await this.prisma.eventStore.update({
        where: { id: event.id },
        data: { event_type: 'REVERSED' },
      });

      return {
        success: true,
        message: 'İşlem başarıyla geri alındı.',
        aggregateType: event.aggregate_type,
        aggregateId: event.aggregate_id,
        result,
      };
    } catch (error) {
      throw new BadRequestException(
        `İşlem geri alınırken hata oluştu: ${error.message}`,
      );
    }
  }
}
