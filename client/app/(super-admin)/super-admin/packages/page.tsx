'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { Plus, PackageSearch } from 'lucide-react';
import api from '@/lib/axios';

export default function PackagesPage() {
  const [packages, setPackages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPackages = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/super-admin/packages');
      setPackages(res.data);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  const columns: ColumnDef<any>[] = [
    { key: 'id', header: 'ID', render: (row) => <span className="font-mono text-xs">{row.id}</span> },
    { key: 'name', header: 'Paket Adı', render: (row) => <span className="font-bold">{row.name}</span> },
    { key: 'price', header: 'Fiyat', render: (row) => <span className="font-semibold text-primary">₺{row.price}</span> },
    { key: 'limits', header: 'Limitler', render: (row) => (
      <div className="text-sm">
        <span className="text-muted-foreground mr-2">Personel:</span><span className="font-medium">{row.max_employees}</span>
        <span className="mx-2 text-border">|</span>
        <span className="text-muted-foreground mr-2">Ürün:</span><span className="font-medium">{row.max_products}</span>
      </div>
    )},
    { key: 'status', header: 'Durum', render: (row) => (
      row.is_active ? <span className="badge-emerald">Aktif</span> : <span className="badge-rose">Pasif</span>
    )}
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Abonelik Paketleri</h1>
          <p className="text-muted-foreground mt-1">Kiracılar için kullanılabilecek paketleri yönetin</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" /> Yeni Paket Ekle
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <DataTable
            columns={columns}
            data={packages}
            isLoading={isLoading}
            emptyText="Henüz paket tanımlanmamış"
            emptyIcon={<PackageSearch className="h-8 w-8 text-muted-foreground/40" />}
            rowKey={(r) => r.id}
          />
        </CardContent>
      </Card>
    </div>
  );
}
