'use client';

import { RotateCcw } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function SupplierReturnsPage() {
  return (
    <div className="page-container">
      <div className="page-header">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-xl text-primary shrink-0">
            <RotateCcw className="h-6 w-6" />
          </div>
          <div>
            <h1 className="page-title">Tedarikçi İadeleri</h1>
            <p className="page-description">Tedarikçilere yapılan ürün iade süreçleri ve takibi</p>
          </div>
        </div>
      </div>
      <Card className="border-border/60 shadow-sm mt-2">
        <CardHeader>
          <CardTitle>Tedarikçi İade İşlemleri</CardTitle>
          <CardDescription>
            Satın alınan ürünlerin iade kayıtları ve iade faturaları.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-64 items-center justify-center rounded-xl border-2 border-dashed border-border/60 bg-muted/10">
            <p className="text-sm text-muted-foreground font-medium">Tedarikçi iade işlemleri ve modülü yakında eklenecek</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
