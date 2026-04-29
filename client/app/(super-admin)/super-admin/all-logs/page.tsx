'use client';

import { useState } from 'react';
import { usePagination } from '@/hooks/usePagination';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { PaginationBar } from '@/components/ui/pagination';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Search, ShieldAlert, User, Building, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function GlobalLogsPage() {
  const [search, setSearch] = useState('');

  const { data: logs, meta, page, isLoading, goToPage, limit, changeLimit } = usePagination<any>(
    '/super-admin/global/audit-logs',
    {},
    { initialLimit: 20 }
  );

  const columns: ColumnDef<any>[] = [
    {
      key: 'created_at',
      header: 'Zaman',
      render: (row) => (
        <div className="flex items-center gap-2 text-slate-500">
          <Clock className="h-3 w-3" />
          <span className="text-xs font-medium">
            {new Date(row.created_at).toLocaleString('tr-TR')}
          </span>
        </div>
      ),
    },
    {
      key: 'company',
      header: 'Firma',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Building className="h-3.5 w-3.5 text-slate-400" />
          <div className="flex flex-col">
            <span className="font-semibold text-slate-900 text-sm">{row.company?.name}</span>
            <span className="text-[10px] text-slate-500 uppercase font-black">{row.company?.subdomain}.nexus</span>
          </div>
        </div>
      ),
    },
    {
      key: 'employee',
      header: 'Personel',
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 rounded-full bg-slate-100 flex items-center justify-center">
            <User className="h-3 w-3 text-slate-500" />
          </div>
          <span className="text-sm font-medium text-slate-700">{row.employee?.name}</span>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Eylem',
      render: (row) => (
        <span className="px-2 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold text-[10px] uppercase tracking-wider">
          {row.action}
        </span>
      ),
    },
    {
      key: 'entity',
      header: 'Nesne',
      render: (row) => (
        <div className="flex flex-col">
          <span className="text-sm font-bold text-slate-900">{row.entity}</span>
          <span className="text-[10px] text-slate-500 font-mono">ID: {row.entity_id || '—'}</span>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-slate-900 flex items-center justify-center text-white shadow-lg shadow-slate-200">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900">Sistem Logları</h1>
        </div>
        <p className="text-slate-500 font-medium ml-13">Tüm şirketlerde gerçekleşen kritik işlemlerin denetim kaydı.</p>
      </div>

      <Card className="border-none shadow-xl rounded-[2rem] overflow-hidden bg-white mt-4">
        <div className="p-6 border-b border-slate-50 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase text-slate-400 tracking-widest px-2">Denetim Geçmişi</span>
          </div>
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Firma, personel veya eylem ara..." 
              className="pl-10 bg-slate-50 border-none h-11 rounded-xl"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <DataTable 
          columns={columns} 
          data={logs} 
          isLoading={isLoading} 
          page={page}
          limit={limit}
        />
        <div className="p-6 border-t border-slate-50">
          <PaginationBar 
            page={page} 
            totalPages={meta.totalPages} 
            onPageChange={goToPage} 
            limit={limit}
            onLimitChange={changeLimit}
          />
        </div>
      </Card>
    </div>
  );
}
