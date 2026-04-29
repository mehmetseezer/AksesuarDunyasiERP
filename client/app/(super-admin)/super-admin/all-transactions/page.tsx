'use client';

import { useState } from 'react';
import { usePagination } from '@/hooks/usePagination';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { PaginationBar } from '@/components/ui/pagination';
import { Money } from '@/components/ui/money';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Search, History, ArrowUpRight, ArrowDownLeft, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function GlobalTransactionsPage() {
  const [search, setSearch] = useState('');
  const [type, setType] = useState<string>('');

  const { data: transactions, meta, page, isLoading, goToPage, limit, changeLimit } = usePagination<any>(
    '/super-admin/global/transactions',
    { type: type || undefined },
    { initialLimit: 15 }
  );

  const columns: ColumnDef<any>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => (
        <div className="flex flex-col">
          <span className="text-sm font-medium">{new Date(row.created_at).toLocaleDateString('tr-TR')}</span>
          <span className="text-[10px] text-muted-foreground">{new Date(row.created_at).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      ),
    },
    {
      key: 'tx_type',
      header: 'İşlem',
      render: (row) => {
        const variants: any = {
          'SATIS': { label: 'Satış', icon: ArrowUpRight, color: 'text-emerald-600 bg-emerald-50' },
          'ALIS': { label: 'Alış', icon: ArrowDownLeft, color: 'text-blue-600 bg-blue-50' },
          'IADE': { label: 'İade', icon: RotateCcw, color: 'text-rose-600 bg-rose-50' },
        };
        const config = variants[row.tx_type] || { label: row.tx_type, icon: History, color: 'text-slate-600 bg-slate-50' };
        const Icon = config.icon;
        return (
          <div className={cn("inline-flex items-center gap-1.5 px-2 py-1 rounded-lg font-bold text-[10px] uppercase", config.color)}>
            <Icon className="h-3 w-3" />
            {config.label}
          </div>
        );
      },
    },
    {
      key: 'company',
      header: 'Firma',
      render: (row) => (
        <div className="flex flex-col">
          <span className="font-semibold text-slate-900">{row.company?.name}</span>
          <span className="text-[10px] text-slate-500 uppercase font-black">{row.company?.subdomain}.nexus</span>
        </div>
      ),
    },
    {
      key: 'employee',
      header: 'Personel',
      render: (row) => <span className="text-sm font-medium">{row.employee?.name}</span>,
    },
    {
      key: 'total_amount',
      header: 'Tutar',
      render: (row) => <span className="font-mono font-bold text-slate-900"><Money amount={row.total_amount} /></span>,
    },
  ];

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-black tracking-tight text-slate-900">Tüm İşlemler</h1>
        <p className="text-slate-500 font-medium">Tüm firmalar genelindeki satış, alış ve iade hareketleri.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Toplam İşlem', value: meta.total, icon: History, color: 'text-indigo-600' },
          { label: 'Filtrelenmiş', value: transactions.length, icon: Search, color: 'text-amber-600' },
        ].map((stat, i) => (
          <Card key={i} className="border-none shadow-sm bg-white/50 backdrop-blur-sm">
            <CardContent className="p-6 flex items-center gap-4">
              <div className={cn("h-10 w-10 rounded-xl bg-white shadow-sm flex items-center justify-center", stat.color)}>
                <stat.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">{stat.label}</p>
                <p className="text-2xl font-black text-slate-900">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-none shadow-xl rounded-[2rem] overflow-hidden bg-white">
        <div className="p-6 border-b border-slate-50 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            {['', 'sale', 'purchase', 'return'].map((t) => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={cn(
                  "px-4 py-2 rounded-xl text-xs font-bold transition-all uppercase tracking-widest",
                  type === t 
                    ? "bg-slate-900 text-white shadow-lg shadow-slate-200" 
                    : "text-slate-500 hover:bg-slate-50"
                )}
              >
                {t === '' ? 'Hepsi' : (t === 'sale' ? 'Satış' : (t === 'purchase' ? 'Alış' : 'İade'))}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Firma veya personel ara..." 
              className="pl-10 bg-slate-50 border-none h-10 rounded-xl"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <DataTable 
          columns={columns} 
          data={transactions} 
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
