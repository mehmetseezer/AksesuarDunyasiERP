'use client';

import { useState } from 'react';
import { usePagination } from '@/hooks/usePagination';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { PaginationBar } from '@/components/ui/pagination';
import { Money } from '@/components/ui/money';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Search, Box, Smartphone, LayoutGrid } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function GlobalProductsPage() {
  const [search, setSearch] = useState('');
  const [view, setView] = useState<'bulk' | 'device'>('bulk');

  const { data, meta, page, isLoading, goToPage, limit, changeLimit } = usePagination<any>(
    view === 'bulk' ? '/super-admin/global/products' : '/super-admin/global/devices',
    {},
    { initialLimit: 15 }
  );

  const bulkColumns: ColumnDef<any>[] = [
    {
      key: 'brand',
      header: 'Ürün',
      render: (row) => (
        <div className="flex flex-col">
          <span className="font-bold text-slate-900">{row.brand} {row.model}</span>
          <span className="text-[10px] text-slate-500 font-mono">{row.barcode || 'Barkodsuz'}</span>
        </div>
      ),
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
      key: 'quantity',
      header: 'Stok',
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className={cn("h-2 w-2 rounded-full", row.quantity > 5 ? "bg-emerald-500" : "bg-amber-500")} />
          <span className="text-sm font-black text-slate-700">{row.quantity} Adet</span>
        </div>
      ),
    },
    {
      key: 'selling_price',
      header: 'Satış Fiyatı',
      render: (row) => <span className="font-mono font-bold text-slate-900"><Money amount={row.selling_price} /></span>,
    },
  ];

  const deviceColumns: ColumnDef<any>[] = [
    {
      key: 'name',
      header: 'Cihaz',
      render: (row) => (
        <div className="flex flex-col">
          <span className="font-bold text-slate-900">{row.name}</span>
          <span className="text-[10px] text-slate-500 font-mono tracking-wider">{row.imei}</span>
        </div>
      ),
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
      key: 'status',
      header: 'Durum',
      render: (row) => {
        const variants: any = {
          'IN_STOCK': { label: 'Stokta', color: 'bg-emerald-50 text-emerald-600' },
          'SOLD': { label: 'Satıldı', color: 'bg-blue-50 text-blue-600' },
          'REPAIR': { label: 'Serviste', color: 'bg-amber-50 text-amber-600' },
          'RETURNED': { label: 'İade', color: 'bg-rose-50 text-rose-600' },
        };
        const config = variants[row.status] || { label: row.status, color: 'bg-slate-50 text-slate-600' };
        return <span className={cn("px-2 py-1 rounded-lg font-black text-[10px] uppercase", config.color)}>{config.label}</span>;
      },
    },
    {
      key: 'selling_price',
      header: 'Satış Fiyatı',
      render: (row) => <span className="font-mono font-bold text-slate-900"><Money amount={row.selling_price || 0} /></span>,
    },
  ];

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-black tracking-tight text-slate-900">Tüm Ürünler</h1>
        <p className="text-slate-500 font-medium">Tüm firmaların stokları ve cihazları.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="h-10 w-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-indigo-600">
              <LayoutGrid className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Toplam Kayıt</p>
              <p className="text-2xl font-black text-slate-900">{meta.total}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-xl rounded-[2rem] overflow-hidden bg-white">
        <div className="p-6 border-b border-slate-50 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setView('bulk')}
              className={cn(
                "flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all uppercase tracking-widest",
                view === 'bulk' 
                  ? "bg-slate-900 text-white shadow-lg shadow-slate-200" 
                  : "text-slate-500 hover:bg-slate-50"
              )}
            >
              <Box className="h-4 w-4" />
              Sarf Malzeme
            </button>
            <button
              onClick={() => setView('device')}
              className={cn(
                "flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all uppercase tracking-widest",
                view === 'device' 
                  ? "bg-slate-900 text-white shadow-lg shadow-slate-200" 
                  : "text-slate-500 hover:bg-slate-50"
              )}
            >
              <Smartphone className="h-4 w-4" />
              Tekil Cihaz
            </button>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Marka, model veya IMEI..." 
              className="pl-10 bg-slate-50 border-none h-10 rounded-xl"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <DataTable 
          columns={view === 'bulk' ? bulkColumns : deviceColumns} 
          data={data} 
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
