'use client';

import { RotateCcw } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { SectionCard } from '@/components/shared/SectionCard';

export default function SupplierReturnsPage() {
  return (
    <div className="page-container">
      <PageHeader
        title="Tedarikçi İadeleri"
        description="Tedarikçilere yapılan ürün iade süreçleri ve takibi"
        icon={<RotateCcw className="h-5 w-5 text-primary" />}
      />

      <SectionCard title="Tedarikçi İade İşlemleri" description="Satın alınan ürünlerin iade kayıtları ve iade faturaları.">
        <div className="flex h-64 items-center justify-center rounded-xl border-2 border-dashed border-border/60 bg-muted/10">
          <p className="text-sm text-muted-foreground font-medium">Tedarikçi iade işlemleri ve modülü yakında eklenecek</p>
        </div>
      </SectionCard>
    </div>
  );
}
