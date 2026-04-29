'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { Plus, Building, Edit2, Play, Pause, Search, ExternalLink, Trash2 } from 'lucide-react';
import api from '@/lib/axios';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { EditCompanyDialog } from '@/components/super-admin/EditCompanyDialog';
import { usePagination } from '@/hooks/usePagination';
import { PaginationBar } from '@/components/ui/pagination';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

export default function CompaniesPage() {
  const [search, setSearch] = useState('');
  const { data: companies, meta, page, isLoading, goToPage, refetch, limit, changeLimit } = usePagination<any>(
    '/super-admin/companies',
    { search: search || undefined },
    { initialLimit: 15 }
  );
  const [selectedCompany, setSelectedCompany] = useState<any>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const handleEdit = (company: any) => {
    setSelectedCompany(company);
    setIsEditOpen(true);
  };

  const handleToggleStatus = async (id: number) => {
    try {
      await api.patch(`/super-admin/companies/${id}/toggle-status`);
      toast.success('Durum güncellendi');
      refetch();
    } catch (error) {
      toast.error('İşlem başarısız');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bu şirketi silmek istediğinize emin misiniz?')) return;
    
    try {
      await api.delete(`/super-admin/companies/${id}`);
      toast.success('Şirket silindi');
      refetch();
    } catch (error) {
      toast.error('Silme işlemi başarısız');
    }
  };

  const handleImpersonate = async (id: number) => {
    try {
      const { data } = await api.get(`/super-admin/companies/${id}/impersonate`);
      // We stay on the same host (localhost:3000) and just go to /impersonate
      const impersonateUrl = `/impersonate?token=${data.access_token}`;
      
      window.open(impersonateUrl, '_blank');
      toast.success('Yönlendiriliyor...');
    } catch (error) {
      toast.error('Giriş başarısız');
    }
  };

  const columns: ColumnDef<any>[] = [
    { 
      key: 'name', 
      header: 'Şirket', 
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center font-bold text-muted-foreground text-xs border border-border">
            {row.name.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-sm">{row.name}</p>
            <p className="text-[10px] text-muted-foreground font-medium tracking-tight">{row.subdomain}.nexus.com</p>
          </div>
        </div>
      )
    },
    { 
      key: 'package', 
      header: 'Paket', 
      render: (row) => (
        row.package ? (
          <Badge variant="secondary" className="font-semibold text-primary bg-primary/10 border-primary/20">
            {row.package.name}
          </Badge>
        ) : (
          <span className="text-[11px] text-muted-foreground">Tanımsız</span>
        )
      )
    },
    { 
      key: 'stats', 
      header: 'Kullanım', 
      render: (row) => (
        <div className="text-[11px] text-muted-foreground font-medium">
          {row._count.employees} Pers. / {row._count.bulkProducts + row._count.singleDevices} Ürün
        </div>
      )
    },
    { 
      key: 'expires_at', 
      header: 'Bitiş Tarihi', 
      render: (row) => {
        if (!row.subscription_ends_at) return <span className="text-muted-foreground text-xs">—</span>;
        const date = new Date(row.subscription_ends_at);
        const isExpired = date < new Date();
        return (
          <Badge variant={isExpired ? "destructive" : "secondary"} className={cn(
            "font-bold",
            !isExpired && "text-emerald-600 bg-emerald-50 border-emerald-100"
          )}>
            {date.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' })}
          </Badge>
        );
      }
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
      headerClassName: 'w-24', 
      render: (row) => (
        <div className="flex items-center justify-end gap-1">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-muted-foreground hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
            onClick={() => handleImpersonate(row.id)}
            title="Şirket Olarak Giriş Yap"
          >
            <ExternalLink className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg"
            onClick={() => handleEdit(row)}
          >
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className={cn(
              "h-8 w-8 rounded-lg transition-all",
              row.is_active ? "text-muted-foreground hover:text-destructive hover:bg-destructive/10" : "text-muted-foreground hover:text-emerald-600 hover:bg-emerald-50"
            )}
            onClick={() => handleToggleStatus(row.id)}
          >
            {row.is_active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg"
            onClick={() => handleDelete(row.id)}
            title="Şirketi Sil"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Şirket Yönetimi</h1>
          <p className="text-muted-foreground text-sm">Sistemdeki tüm kayıtlı firmaları yönetin</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative w-64">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
             <Input 
               placeholder="Şirket ara..." 
               className="pl-9 h-10 rounded-xl" 
               value={search}
               onChange={(e) => setSearch(e.target.value)}
             />
          </div>
          <Button 
            className="rounded-xl px-5 h-10 font-semibold"
            onClick={() => {
              setSelectedCompany(null);
              setIsEditOpen(true);
            }}
          >
            <Plus className="h-4 w-4 mr-2" /> Yeni Firma
          </Button>
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden flex flex-col">
        <DataTable
          columns={columns}
          data={companies}
          isLoading={isLoading}
          emptyText="Henüz bir firma bulunamadı."
          emptyIcon={<Building className="h-8 w-8 text-muted-foreground" />}
          rowKey={(r) => r.id}
          tableId="companies_table"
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
        <EditCompanyDialog 
          key={selectedCompany?.id || 'new'}
          company={selectedCompany}
          isOpen={isEditOpen}
          onClose={() => {
            setIsEditOpen(false);
            setSelectedCompany(null);
          }}
          onSuccess={refetch}
        />
      )}
    </div>
  );
}
