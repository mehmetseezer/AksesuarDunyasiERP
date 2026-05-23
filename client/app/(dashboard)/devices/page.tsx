'use client';

import { useState, Suspense } from 'react';
import { Package, Smartphone, Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarcodePrintModal } from '@/components/barcode-print-modal';
import { useRole } from '@/hooks/useRole';
import { BulkProductsTab } from '@/components/devices/BulkProductsTab';
import { SingleDevicesTab } from '@/components/devices/SingleDevicesTab';
import { PageHeader } from '@/components/shared/PageHeader';

export default function DevicesPage() {
  const { isAdmin, isManager } = useRole();
  const canEdit = isAdmin || isManager;

  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [printModalProduct, setPrintModalProduct] = useState<any>(null);

  const handlePrintBarcode = (p: any) => {
    setPrintModalProduct(p);
    setPrintModalOpen(true);
  };

  return (
    <div className="page-container">
      <PageHeader
        title="Envanter Yönetimi"
        description="Toptan ürün stokları ve tekil cihaz takibi"
        icon={<Smartphone className="h-5 w-5 text-primary" />}
      />

      <Suspense fallback={<div className="flex h-60 items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary/40" /></div>}>
        <Tabs defaultValue="bulk" className="w-full">
        <TabsList className="flex w-full overflow-x-auto justify-start md:grid md:grid-cols-2 max-w-md gap-2 h-auto p-1 bg-muted/20 border border-border/40 scrollbar-hide">
          <TabsTrigger value="bulk" className="gap-1.5 whitespace-nowrap min-w-[120px] md:min-w-0">
            <Package className="h-3.5 w-3.5" /> Toptan Ürünler
          </TabsTrigger>
          <TabsTrigger value="single" className="gap-1.5 whitespace-nowrap min-w-[120px] md:min-w-0">
            <Smartphone className="h-3.5 w-3.5" /> Tekil Cihazlar
          </TabsTrigger>
        </TabsList>
          
          <TabsContent value="bulk" className="mt-8 border-none p-0 outline-none">
            <BulkProductsTab canEdit={canEdit} isAdmin={isAdmin} onPrintBarcode={handlePrintBarcode} />
          </TabsContent>
          
          <TabsContent value="single" className="mt-8 border-none p-0 outline-none">
            <SingleDevicesTab canEdit={canEdit} isAdmin={isAdmin} onPrintBarcode={handlePrintBarcode} />
          </TabsContent>
        </Tabs>
      </Suspense>

      <BarcodePrintModal
        open={printModalOpen}
        onClose={() => setPrintModalOpen(false)}
        product={printModalProduct}
      />
    </div>
  );
}
