'use client';

import { useState } from 'react';
import { ShoppingCart, ArrowDownCircle, ArrowRightLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SaleTab } from '@/components/pos/SaleTab';
import { PurchaseTab } from '@/components/pos/PurchaseTab';
import { TradeTab } from '@/components/pos/TradeTab';
import { BarcodePrintModal } from '@/components/barcode-print-modal';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

type Tab = 'sale' | 'purchase' | 'trade';

export default function PosPage() {
  const [activeTab, setActiveTab] = useState<Tab>('sale');
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [printModalProduct, setPrintModalProduct] = useState<any>(null);

  const tabs = [
    { id: 'sale' as Tab, label: 'Satış', icon: ShoppingCart },
    { id: 'purchase' as Tab, label: 'Alım', icon: ArrowDownCircle },
    { id: 'trade' as Tab, label: 'Takas', icon: ArrowRightLeft },
  ];

  return (
    <div className="page-container">
      <div className="page-header mb-4">
        <div>
          <h1 className="page-title">POS Sistemi</h1>
          <p className="page-description">Satış, alım ve takas işlemlerini buradan yönetin</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as Tab)} className="w-full">
        <TabsList className="flex w-full overflow-x-auto justify-start md:grid md:grid-cols-3 max-w-2xl gap-2 h-auto p-1 bg-muted/20 border border-border/40 scrollbar-hide">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="gap-2 whitespace-nowrap min-w-[120px] md:min-w-0"
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      {/* Tab Content */}
      <div className="mt-4">
        {activeTab === 'sale' && <SaleTab activeTab={activeTab} />}
        {activeTab === 'purchase' && <PurchaseTab />}
        {activeTab === 'trade' && <TradeTab />}
      </div>

      {/* Global Barcode Print Modal */}
      <BarcodePrintModal
        open={printModalOpen}
        onClose={() => setPrintModalOpen(false)}
        product={printModalProduct}
      />
    </div>
  );
}
