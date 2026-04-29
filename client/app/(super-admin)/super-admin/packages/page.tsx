'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { Edit2, PackageSearch, Plus, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EditPackageDialog } from '@/components/super-admin/EditPackageDialog';
import { usePagination } from '@/hooks/usePagination';
import { PaginationBar } from '@/components/ui/pagination';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

export default function PackagesPage() {
  const [search, setSearch] = useState('');
  const { data: packages, meta, page, isLoading, goToPage, refetch, limit, changeLimit } = usePagination<any>(
    '/super-admin/packages',
    { search: search || undefined },
    { initialLimit: 15 }
  );
  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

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
          <div className="h-9 w-9 rounded-lg bg-muted border border-border flex items-center justify-center">
            <PackageSearch className="h-4 w-4 text-primary" />
          </div>
          <span className="font-semibold">{row.name}</span>
        </div>
      )
    },
    { 
      key: 'price', 
      header: 'Aylık Fiyat', 
      render: (row) => <span className="font-bold text-primary">₺{row.price}</span> 
    },
    { 
      key: 'limits', 
      header: 'Kapasite', 
      render: (row) => (
        <div className="text-xs text-muted-foreground font-medium">
          {row.max_employees} Pers. / {row.max_products} Ürün
        </div>
      )
    },
    { 
      key: 'status', 
      header: 'Durum', 
      render: (row) => (
        <Badge variant={row.is_active ? "secondary" : "outline"} className={cn(
          "font-bold uppercase tracking-wider",
          row.is_active && "bg-emerald-50 text-emerald-700 border-emerald-100"
        )}>
          {row.is_active ? "Aktif" : "Pasif"}
        </Badge>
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
            className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg"
            onClick={() => handleEdit(row)}
          >
            <Edit2 className="h-4 w-4" />
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Abonelik Paketleri</h1>
          <p className="text-muted-foreground text-sm">SaaS abonelik tipleri ve sistem limitlerinin yönetimi.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative w-64">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
             <Input 
               placeholder="Paket ara..." 
               className="pl-9 h-10 rounded-xl" 
               value={search}
               onChange={(e) => setSearch(e.target.value)}
             />
          </div>
          <Button 
            className="rounded-xl px-5 h-10 font-semibold"
            onClick={() => {
              setSelectedPackage(null);
              setIsEditOpen(true);
            }}
          >
            <Plus className="h-4 w-4 mr-2" /> Yeni Paket
          </Button>
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden flex flex-col">
        <DataTable
          columns={columns}
          data={packages}
          isLoading={isLoading}
          emptyText="Henüz bir paket tanımlanmamış."
          emptyIcon={<PackageSearch className="h-8 w-8 text-muted-foreground" />}
          rowKey={(r) => r.id}
          tableId="packages_table"
        />
        <div className="p-4 border-t border-border/50 bg-muted/30">
          <PaginationBar 
            page={page} 
            totalPages={meta.totalPages} 
            onPageChange={goToPage} 
            limit={limit} 
            onLimitChange={changeLimit} 
          />
        </div>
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
          onSuccess={refetch}
        />
      )}
    </div>
  );
}
