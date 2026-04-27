'use client';

import { useState, useMemo } from 'react';
import {
  ShieldCheck,
  Search,
  Filter,
  Clock,
  Tag,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PaginationBar } from '@/components/ui/pagination';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { usePagination } from '@/hooks/usePagination';
import { useRole } from '@/hooks/useRole';
import { AuditLog } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

const ACTION_LABEL: Record<string, string> = {
  LOGIN: 'Giriş',
  LOGOUT: 'Çıkış',
  REGISTER: 'Kayıt',
  EMPLOYEE_CREATE: 'Personel Oluşturuldu',
  EMPLOYEE_UPDATE: 'Personel Güncellendi',
  EMPLOYEE_DELETE: 'Personel Silindi',
  SALE_CREATE: 'Satış Oluşturuldu',
  SALE_UPDATE: 'Satış Güncellendi',
  SALE_DELETE: 'Satış Silindi',
  PURCHASE_CREATE: 'Alım Oluşturuldu',
  EXPENSE_CREATE: 'Gider Eklendi',
  EXPENSE_DELETE: 'Gider Silindi',
  INCOME_CREATE: 'Gelir Eklendi',
  INCOME_DELETE: 'Gelir Silindi',
  PRICE_UPDATE: 'Fiyat Güncellendi',
  STOCK_ADJUSTMENT: 'Stok Düzeltmesi',
};

const ACTION_BADGE: Record<string, string> = {
  LOGIN: 'badge-emerald',
  LOGOUT: 'badge-slate',
  REGISTER: 'badge-indigo',
  EMPLOYEE_CREATE: 'badge-indigo',
  EMPLOYEE_UPDATE: 'badge-amber',
  EMPLOYEE_DELETE: 'badge-rose',
  SALE_CREATE: 'badge-emerald',
  SALE_UPDATE: 'badge-amber',
  SALE_DELETE: 'badge-rose',
  PURCHASE_CREATE: 'badge-indigo',
  EXPENSE_CREATE: 'badge-amber',
  EXPENSE_DELETE: 'badge-rose',
  INCOME_CREATE: 'badge-indigo',
  INCOME_DELETE: 'badge-rose',
  PRICE_UPDATE: 'badge-amber',
  STOCK_ADJUSTMENT: 'badge-amber',
};

function dateStr(d: string) {
  return new Date(d).toLocaleDateString('tr-TR', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
}

export default function AuditPage() {
  const { isAdmin } = useRole();
  const router = useRouter();

  if (!isAdmin) {
    router.replace('/dashboard');
    return null;
  }

  return <AuditContent />;
}

function AuditContent() {
  const [actionFilter, setActionFilter] = useState('');
  const [search, setSearch] = useState('');

  // Parametreleri memoize ederek sonsuz döngüyü ve filtreleme hatalarını önle
  const params = useMemo(() => ({
    action: actionFilter || undefined
  }), [actionFilter]);

  const { data, meta, page, isLoading, goToPage, limit, changeLimit } = usePagination<AuditLog>(
    '/audit-logs',
    params,
    { initialLimit: 20 },
  );

  const filtered = useMemo(() => {
    if (!search) return data;
    return data.filter(
      (log) =>
        (log.employee?.name ?? '').toLowerCase().includes(search.toLowerCase()) ||
        log.entity.toLowerCase().includes(search.toLowerCase()),
    );
  }, [data, search]);

  const columns: ColumnDef<AuditLog>[] = [
    {
      key: 'created_at',
      header: 'Zaman',
      render: (row) => (
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono whitespace-nowrap">
          <Clock className="h-3 w-3 shrink-0" />
          {dateStr(row.created_at)}
        </span>
      ),
    },
    {
      key: 'employee',
      header: 'Personel',
      render: (row) => (
        <div className="flex flex-col">
          <span className="text-sm font-medium">{row.employee?.name ?? 'Sistem'}</span>
          {row.employee?.role && (
            <span className={cn('text-[10px] font-semibold mt-0.5',
              row.employee.role === 'ADMIN' ? 'text-primary' :
              row.employee.role === 'MANAGER' ? 'text-warning' : 'text-muted-foreground'
            )}>
              {row.employee.role}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'action',
      header: 'İşlem',
      render: (row) => (
        <span className={cn(ACTION_BADGE[row.action] ?? 'badge-slate')}>
          {ACTION_LABEL[row.action] ?? row.action}
        </span>
      ),
    },
    {
      key: 'entity',
      header: 'Kayıt Türü',
      render: (row) => (
        <div className="flex items-center gap-1.5 text-sm">
          <Tag className="h-3.5 w-3.5 text-muted-foreground" />
          {row.entity}
          {row.entity_id && <span className="text-muted-foreground text-xs">#{row.entity_id}</span>}
        </div>
      ),
    },
    {
      key: 'changes',
      header: 'Detay',
      className: 'max-w-xs',
      render: (row) => {
        if (!row.new_value && !row.old_value) return <span className="text-muted-foreground text-xs">—</span>;
        return (
          <div className="text-xs text-muted-foreground font-mono truncate max-w-xs">
            {row.new_value ? JSON.stringify(row.new_value).slice(0, 80) : ''}
          </div>
        );
      },
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10">
            <ShieldCheck className="h-5 w-5 text-destructive" />
          </div>
          <div>
            <h1 className="page-title flex items-center gap-2">
              <ShieldCheck className="h-6 w-6 text-primary" />
              Denetim Günlüğü
            </h1>
            <p className="page-description">Sistemdeki tüm kritik işlemler</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Toplam Kayıt', value: meta.total },
          { label: 'Satış İşlemi', value: data.filter((l) => l.action === 'SALE_CREATE').length },
          { label: 'Silme İşlemi', value: data.filter((l) => l.action.endsWith('_DELETE')).length },
          { label: 'Giriş', value: data.filter((l) => l.action === 'LOGIN').length },
        ].map((s) => (
          <Card key={s.label} className="border-border/60">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">{s.label}</p>
              <p className="text-3xl font-bold mt-1">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Personel veya kayıt türü ara..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={actionFilter || 'all'} onValueChange={(v) => setActionFilter(v === 'all' ? '' : v)}>
          <SelectTrigger className="w-52">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="İşlem Filtrele" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tüm İşlemler</SelectItem>
            {Object.entries(ACTION_LABEL).map(([key, label]) => (
              <SelectItem key={key} value={key}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={filtered}
        isLoading={isLoading}
        emptyText="Denetim kaydı bulunamadı"
        emptyIcon={<ShieldCheck className="h-8 w-8 text-muted-foreground/40" />}
        rowKey={(r) => r.id}
        tableId="audit_logs"
      />

      <PaginationBar page={page} totalPages={meta.totalPages} onPageChange={goToPage}  limit={limit} onLimitChange={changeLimit} />
    </div>
  );
}
