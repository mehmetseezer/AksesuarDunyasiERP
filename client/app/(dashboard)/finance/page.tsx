'use client';

import { Wallet } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function FinancePage() {
  return (
    <div className="page-container">
      <div className="page-header">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-xl shrink-0">
            <Wallet className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="page-title">Cari & Finans</h1>
            <p className="page-description">Cari hesap bakiyeleri, gelir-gider tabloları ve özet raporlar</p>
          </div>
        </div>
      </div>
      <Card className="border-border/60 shadow-sm mt-2">
        <CardHeader>
          <CardTitle>Finansal Durum</CardTitle>
          <CardDescription>
            Cari hesap bakiyeleri, gelir-gider tabloları ve özet raporlar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-64 items-center justify-center rounded-xl border-2 border-dashed border-border/60 bg-muted/10">
            <p className="text-sm text-muted-foreground font-medium">Finansal veriler ve grafikler yakında eklenecek</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}