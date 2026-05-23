'use client';

import { Wallet } from 'lucide-react';
import { PageHeader } from '@/components/shared/PageHeader';
import { SectionCard } from '@/components/shared/SectionCard';

export default function FinancePage() {
  return (
    <div className="page-container">
      <PageHeader
        title="Cari & Finans"
        description="Cari hesap bakiyeleri, gelir-gider tabloları ve özet raporlar"
        icon={<Wallet className="h-5 w-5 text-primary" />}
      />

      <SectionCard title="Finansal Durum" description="Cari hesap bakiyeleri, gelir-gider tabloları ve özet raporlar.">
        <div className="flex h-64 items-center justify-center rounded-xl border-2 border-dashed border-border/60 bg-muted/10">
          <p className="text-sm text-muted-foreground font-medium">Finansal veriler ve grafikler yakında eklenecek</p>
        </div>
      </SectionCard>
    </div>
  );
}