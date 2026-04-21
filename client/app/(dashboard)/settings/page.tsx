'use client';

import { Settings } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center gap-3">
        <Settings className="size-7 text-muted-foreground" />
        <h1 className="text-2xl font-semibold tracking-tight">Ayarlar</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Genel Ayarlar</CardTitle>
          <CardDescription>
            Firma bilgileri, kullanıcı rolleri, fatura ve yazdırma tercihleri.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex h-64 items-center justify-center rounded-lg border border-dashed">
            <p className="text-sm text-muted-foreground">Ayarlar formları ve sekmeler buraya gelecek</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}