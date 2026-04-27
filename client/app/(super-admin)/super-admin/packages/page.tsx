'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { Edit2, PackageSearch, Play, Pause, Plus } from 'lucide-react';
import api from '@/lib/axios';
import { cn } from '@/lib/utils';
import { EditPackageDialog } from '@/components/super-admin/EditPackageDialog';

export default function PackagesPage() {
  const [packages, setPackages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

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

  const handleEdit = (pkg: any) => {
    setSelectedPackage(pkg);
    setIsEditOpen(true);
  };

  const columns: ColumnDef<any>[] = [
    { 
      key: 'name', 
      header: 'Paket Adı', 
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-indigo-50 border border-indigo-100/50 flex items-center justify-center">
            <PackageSearch className="h-4 w-4 text-indigo-600" />
          </div>
          <span className="font-semibold text-slate-900">{row.name}</span>
        </div>
      )
    },
    { 
      key: 'price', 
      header: 'Aylık Fiyat', 
      render: (row) => <span className="font-bold text-indigo-600">₺{row.price}</span> 
    },
    { 
      key: 'limits', 
      header: 'Kapasite', 
      render: (row) => (
        <div className="text-xs text-slate-500 font-medium">
          {row.max_employees} Pers. / {row.max_products} Ürün
        </div>
      )
    },
    { 
      key: 'status', 
      header: 'Durum', 
      render: (row) => (
        <span className={cn(
          "inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border",
          row.is_active ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-slate-50 text-slate-500 border-slate-200"
        )}>
          {row.is_active ? "Aktif" : "Pasif"}
        </span>
      )
    },
    { 
      key: 'actions', 
      header: '', 
      headerClassName: 'w-20', 
      render: (row) => (
        <div className="flex justify-end">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
            onClick={() => handleEdit(row)}
          >
            <Edit2 className="h-4 w-4" />
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-7xl mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Abonelik Paketleri</h1>
          <p className="text-slate-500 text-sm mt-1">SaaS abonelik tipleri ve sistem limitlerinin yönetimi.</p>
        </div>
        <Button 
          className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm rounded-xl px-5 h-11 font-semibold"
          onClick={() => {
            setSelectedPackage(null);
            setIsEditOpen(true);
          }}
        >
          <Plus className="h-4 w-4 mr-2" /> Yeni Paket
        </Button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
        <DataTable
          columns={columns}
          data={packages}
          isLoading={isLoading}
          emptyText="Henüz bir paket tanımlanmamış."
          emptyIcon={<PackageSearch className="h-8 w-8 text-slate-300" />}
          rowKey={(r) => r.id}
          tableId="packages_table"
        />
      </div>

      {isEditOpen && (
        <EditPackageDialog 
          key={selectedPackage?.id || 'new'}
          pkg={selectedPackage}
          isOpen={isEditOpen}
          onClose={() => {
            setIsEditOpen(false);
            setSelectedPackage(null);
          }}
          onSuccess={fetchPackages}
        />
      )}
    </div>
  );
}
