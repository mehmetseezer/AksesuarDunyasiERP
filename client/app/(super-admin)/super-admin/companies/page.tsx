'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { Plus, Building2, Calendar, Edit2, Play, Pause } from 'lucide-react';
import api from '@/lib/axios';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { EditCompanyDialog } from '@/components/super-admin/EditCompanyDialog';

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCompany, setSelectedCompany] = useState<any>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const fetchCompanies = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/super-admin/companies');
      setCompanies(res.data);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleEdit = (company: any) => {
    setSelectedCompany(company);
    setIsEditOpen(true);
  };

  const handleToggleStatus = async (id: number) => {
    try {
      await api.patch(`/super-admin/companies/${id}/toggle-status`);
      toast.success('Durum güncellendi');
      fetchCompanies();
    } catch (error) {
      toast.error('İşlem başarısız');
    }
  };

  const columns: ColumnDef<any>[] = [
    { key: 'id', header: '#', render: (row) => <span className="font-mono text-[10px] font-bold text-muted-foreground/60">{row.id}</span> },
    { key: 'name', header: 'Firma Detayları', render: (row) => (
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center font-bold text-primary text-sm">
          {row.name.substring(0, 2).toUpperCase()}
        </div>
        <div>
          <p className="font-bold text-sm tracking-tight">{row.name}</p>
        </div>
      </div>
    )},
    { key: 'package', header: 'Abonelik Paketi', render: (row) => (
      row.package ? (
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-100/50">
          <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
          <span className="text-xs font-bold text-indigo-700">{row.package.name}</span>
        </div>
      ) : (
        <span className="text-muted-foreground italic text-[11px]">Paket Atanmamış</span>
      )
    )},
    { key: 'stats', header: 'Sistem Yükü', render: (row) => (
      <div className="flex items-center gap-4 text-[11px]">
        <div className="space-y-0.5 text-center">
          <p className="text-muted-foreground font-medium uppercase tracking-tighter text-[9px]">Personel</p>
          <p className="font-bold">{row._count.employees}</p>
        </div>
        <div className="space-y-0.5 text-center">
          <p className="text-muted-foreground font-medium uppercase tracking-tighter text-[9px]">Envanter</p>
          <p className="font-bold">{row._count.bulkProducts + row._count.singleDevices}</p>
        </div>
      </div>
    )},
    { key: 'expires_at', header: 'Vade Durumu', render: (row) => {
      if (!row.subscription_ends_at) return <span className="text-muted-foreground text-xs">—</span>;
      const date = new Date(row.subscription_ends_at);
      const isExpired = date < new Date();
      return (
        <div className={cn(
          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border",
          isExpired ? "bg-rose-50 border-rose-100 text-rose-700" : "bg-emerald-50 border-emerald-100 text-emerald-700"
        )}>
          <Calendar className="h-3 w-3 opacity-70" />
          <span className="text-xs font-bold">
            {date.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' })}
          </span>
        </div>
      );
    }},
    { key: 'status', header: 'Durum', render: (row) => (
      row.is_active 
        ? <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 uppercase tracking-wider">Aktif</span> 
        : <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 uppercase tracking-wider">Pasif</span>
    )},
    { key: 'actions', header: '', headerClassName: 'w-28', render: (row) => (
      <div className="flex items-center justify-end gap-2">
        <Button 
          variant="secondary" 
          size="icon" 
          className="h-8 w-8 rounded-lg text-slate-600 hover:text-primary transition-colors"
          onClick={() => handleEdit(row)}
        >
          <Edit2 className="h-4 w-4" />
        </Button>
        <Button 
          variant="secondary" 
          size="icon" 
          className={cn(
            "h-8 w-8 rounded-lg transition-all",
            row.is_active ? "text-rose-500 hover:bg-rose-100" : "text-emerald-500 hover:bg-emerald-100"
          )}
          onClick={() => handleToggleStatus(row.id)}
          title={row.is_active ? "Erişimi Durdur" : "Erişime Aç"}
        >
          {row.is_active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </Button>
      </div>
    )}
  ];

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-end justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Building2 className="h-5 w-5 text-primary" />
            <span className="text-xs font-bold text-primary uppercase tracking-[0.2em]">Sistem Yönetimi</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Kiracı Firmalar</h1>
          <p className="text-muted-foreground mt-2 text-sm max-w-md">Nexus ekosistemine dahil olan tüm şirketleri, limitlerini ve abonelik durumlarını buradan yönetebilirsiniz.</p>
        </div>
        <Button 
          className="gap-2.5 px-6 h-11 rounded-xl shadow-lg shadow-primary/20 font-bold"
          onClick={() => {
            setSelectedCompany(null);
            setIsEditOpen(true);
          }}
        >
          <Plus className="h-5 w-5" /> Yeni Firma Tanımla
        </Button>
      </div>

      <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden rounded-3xl">
        <CardContent className="p-0">
          <DataTable
            columns={columns}
            data={companies}
            isLoading={isLoading}
            emptyText="Sistemde henüz kayıtlı bir firma bulunamadı."
            emptyIcon={<Building2 className="h-12 w-12 text-muted-foreground/20" />}
            rowKey={(r) => r.id}
          />
        </CardContent>
      </Card>

      <EditCompanyDialog 
        company={selectedCompany}
        isOpen={isEditOpen}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedCompany(null);
        }}
        onSuccess={fetchCompanies}
      />
    </div>
  );
}
