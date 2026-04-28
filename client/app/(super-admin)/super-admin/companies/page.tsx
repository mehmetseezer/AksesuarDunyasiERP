'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { Plus, Building, Calendar, Edit2, Play, Pause, Search } from 'lucide-react';
import api from '@/lib/axios';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { EditCompanyDialog } from '@/components/super-admin/EditCompanyDialog';
import { usePagination } from '@/hooks/usePagination';
import { PaginationBar } from '@/components/ui/pagination';
import { Input } from '@/components/ui/input';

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

  const columns: ColumnDef<any>[] = [
    { 
      key: 'name', 
      header: 'Şirket', 
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center font-bold text-slate-600 text-xs">
            {row.name.substring(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-sm text-slate-900">{row.name}</p>
            <p className="text-[10px] text-slate-500 font-medium tracking-tight">{row.subdomain}.nexus.com</p>
          </div>
        </div>
      )
    },
    { 
      key: 'package', 
      header: 'Paket', 
      render: (row) => (
        row.package ? (
          <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md border border-indigo-100/50">
            {row.package.name}
          </span>
        ) : (
          <span className="text-[11px] text-slate-400">Tanımsız</span>
        )
      )
    },
    { 
      key: 'stats', 
      header: 'Kullanım', 
      render: (row) => (
        <div className="text-[11px] text-slate-600 font-medium">
          {row._count.employees} Pers. / {row._count.bulkProducts + row._count.singleDevices} Ürün
        </div>
      )
    },
    { 
      key: 'expires_at', 
      header: 'Bitiş Tarihi', 
      render: (row) => {
        if (!row.subscription_ends_at) return <span className="text-slate-400 text-xs">—</span>;
        const date = new Date(row.subscription_ends_at);
        const isExpired = date < new Date();
        return (
          <span className={cn(
            "text-xs font-bold px-2 py-1 rounded-md",
            isExpired ? "text-rose-600 bg-rose-50" : "text-emerald-600 bg-emerald-50"
          )}>
            {date.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' })}
          </span>
        );
      }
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
      headerClassName: 'w-24', 
      render: (row) => (
        <div className="flex items-center justify-end gap-1">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
            onClick={() => handleEdit(row)}
          >
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className={cn(
              "h-8 w-8 rounded-lg transition-all",
              row.is_active ? "text-slate-400 hover:text-rose-600 hover:bg-rose-50" : "text-slate-400 hover:text-emerald-600 hover:bg-emerald-50"
            )}
            onClick={() => handleToggleStatus(row.id)}
          >
            {row.is_active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-7xl mx-auto px-4 py-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Building className="h-8 w-8 text-indigo-600" />
            Şirket Yönetimi
          </h1>
          <p className="text-slate-500 font-medium mt-1">Sistemdeki tüm kayıtlı firmaları yönetin</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative w-64">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
             <Input 
               placeholder="Şirket ara..." 
               className="pl-9 h-11 rounded-xl bg-slate-50/50 border-slate-200 focus:bg-white transition-all" 
               value={search}
               onChange={(e) => setSearch(e.target.value)}
             />
          </div>
          <Button 
            className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm rounded-xl px-5 h-11 font-semibold"
            onClick={() => {
              setSelectedCompany(null);
              setIsEditOpen(true);
            }}
          >
            <Plus className="h-4 w-4 mr-2" /> Yeni Firma
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden flex flex-col gap-4">
        <DataTable
          columns={columns}
          data={companies}
          isLoading={isLoading}
          emptyText="Henüz bir firma bulunamadı."
          emptyIcon={<Building className="h-8 w-8 text-slate-300" />}
          rowKey={(r) => r.id}
          tableId="companies_table"
        />
        <div className="p-4 border-t border-slate-50 bg-slate-50/30">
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
          onSuccess={fetchCompanies}
        />
      )}
    </div>
  );
}
