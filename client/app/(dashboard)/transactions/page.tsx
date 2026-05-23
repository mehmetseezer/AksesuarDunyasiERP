'use client';

import { useState, useEffect } from 'react';
import { ArrowRightLeft, ShoppingCart, ShoppingBag, RotateCcw, Truck } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageHeader } from '@/components/shared/PageHeader';
import {
  SalesTab,
  PurchasesTab,
  ReturnsTab,
  SupplierReturnsTab,
  TradesTab,
} from '@/components/features/transactions';
import api from '@/lib/axios';

export default function TransactionsPage() {
  const [employees, setEmployees] = useState<{ id: number; name: string }[]>([]);
  const [customers, setCustomers] = useState<{ id: number; name: string }[]>([]);
  const [suppliers, setSuppliers] = useState<{ id: number; name: string }[]>([]);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const [empRes, custRes, supRes] = await Promise.all([
          api.get<{ data: { id: number; name: string }[] }>('/employees'),
          api.get<{ data: { id: number; name: string }[] }>('/customers?limit=1000'),
          api.get<{ data: { id: number; name: string }[] }>('/suppliers?limit=1000'),
        ]);
        setEmployees(empRes.data.data || []);
        setCustomers(custRes.data.data || []);
        setSuppliers(supRes.data.data || []);
      } catch (e: unknown) {
        console.error('Filtre seçenekleri yüklenemedi:', e);
      }
    };
    fetchOptions();
  }, []);

  const employeeOptions = employees.map((e) => ({ value: String(e.id), label: e.name }));
  const customerOptions = customers.map((c) => ({ value: String(c.id), label: c.name }));
  const supplierOptions = suppliers.map((s) => ({ value: String(s.id), label: s.name }));

  return (
    <div className="page-container">
      <PageHeader
        title="İşlemler"
        description="Satış, alım, iade ve takas geçmişi"
        icon={<ArrowRightLeft className="h-5 w-5 text-primary" />}
      />

      <Tabs defaultValue="sales">
        <TabsList className="flex w-full overflow-x-auto justify-start md:grid md:grid-cols-5 max-w-4xl gap-2 h-auto p-1 bg-muted/20 border border-border/40 scrollbar-hide">
          <TabsTrigger value="sales" className="gap-1.5 whitespace-nowrap min-w-[120px] md:min-w-0">
            <ShoppingCart className="h-3.5 w-3.5" />
            Satışlar
          </TabsTrigger>
          <TabsTrigger value="purchases" className="gap-1.5 whitespace-nowrap min-w-[120px] md:min-w-0">
            <ShoppingBag className="h-3.5 w-3.5" />
            Alımlar
          </TabsTrigger>
          <TabsTrigger value="returns" className="gap-1.5 whitespace-nowrap min-w-[120px] md:min-w-0">
            <RotateCcw className="h-3.5 w-3.5" />
            İadeler
          </TabsTrigger>
          <TabsTrigger value="supplier-returns" className="gap-1.5 whitespace-nowrap min-w-[160px] md:min-w-0">
            <Truck className="h-3.5 w-3.5" />
            Tedarikçi İadeleri
          </TabsTrigger>
          <TabsTrigger value="trades" className="gap-1.5 whitespace-nowrap min-w-[120px] md:min-w-0">
            <ArrowRightLeft className="h-3.5 w-3.5" />
            Takaslar
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sales">
          <SalesTab employees={employeeOptions} customers={customerOptions} />
        </TabsContent>
        <TabsContent value="purchases">
          <PurchasesTab employees={employeeOptions} customers={customerOptions} suppliers={supplierOptions} />
        </TabsContent>
        <TabsContent value="returns">
          <ReturnsTab employees={employeeOptions} customers={customerOptions} />
        </TabsContent>
        <TabsContent value="supplier-returns">
          <SupplierReturnsTab employees={employeeOptions} suppliers={supplierOptions} />
        </TabsContent>
        <TabsContent value="trades">
          <TradesTab employees={employeeOptions} customers={customerOptions} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
