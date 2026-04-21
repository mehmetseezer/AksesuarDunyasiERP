'use client';

import { Wallet } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function FinancePage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center gap-3">
        <Wallet className="size-7 text-muted-foreground" />
        <h1 className="text-2xl font-semibold tracking-tight">Cari & Finans</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Finansal Durum</CardTitle>
          <CardDescription>
            Cari hesap bakiyeleri, gelir-gider tabloları ve özet raporlar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-64 items-center justify-center rounded-lg border border-dashed">
            <p className="text-sm text-muted-foreground">Finansal veriler ve grafikler yakında eklenecek</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}