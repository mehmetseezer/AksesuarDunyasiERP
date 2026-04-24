'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Briefcase,
  TrendingUp,
  ShoppingCart,
  Award,
  Calendar,
  Loader2,
  AlertCircle,
  Clock,
  DollarSign,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PaginationBar } from '@/components/ui/pagination';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { usePagination } from '@/hooks/usePagination';
import api from '@/lib/axios';
import { Employee, Sale, Commission, AuditLog } from '@/lib/types';
import { cn } from '@/lib/utils';

function fmt(n: string | number) {
  return `₺${Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`;
}
function dateStr(d: string) {
  return new Date(d).toLocaleDateString('tr-TR', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

const ACTION_LABEL: Record<string, string> = {
  LOGIN: 'Giriş', LOGOUT: 'Çıkış', SALE_CREATE: 'Satış', PURCHASE_CREATE: 'Alım',
  EMPLOYEE_UPDATE: 'Personel Güncellendi', PRICE_UPDATE: 'Fiyat Güncellendi', STOCK_ADJUSTMENT: 'Stok',
};

function RoleBadge({ role }: { role: string }) {
  const cls: Record<string, string> = { ADMIN: 'badge-indigo', MANAGER: 'badge-amber', STAFF: 'badge-slate' };
  const lbl: Record<string, string> = { ADMIN: 'Admin', MANAGER: 'Müdür', STAFF: 'Personel' };
  return <span className={cls[role] ?? 'badge-slate'}>{lbl[role] ?? role}</span>;
}
function StatusBadge({ status }: { status: string }) {
  if (status === 'ACTIVE') return <span className="badge-emerald">Aktif</span>;
  if (status === 'SUSPENDED') return <span className="badge-rose">Askıda</span>;
  return <span className="badge-slate">Pasif</span>;
}

export default function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [employee, setEmployee] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Paginated sub-lists
  const salesPagination = usePagination<Sale>(`/employees/${id}/sales`, {}, { initialLimit: 10 });
  const activitiesPagination = usePagination<AuditLog>(`/employees/${id}/activities`, {}, { initialLimit: 10 });

  useEffect(() => {
    if (!id) return;
    api.get<any>(`/employees/${id}`)
      .then((r) => setEmployee(r.data))
      .catch((e) => setError(e?.response?.data?.message ?? 'Personel yüklenemedi'))
      .finally(() => setIsLoading(false));
  }, [id]);

  const salesColumns: ColumnDef<Sale>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => <span className="text-sm text-muted-foreground">{dateStr(row.created_at)}</span>,
    },
    {
      key: 'customer',
      header: 'Müşteri',
      render: (row) => <span className="text-sm">{row.customer?.name ?? 'Anonim'}</span>,
    },
    {
      key: 'items',
      header: 'Ürünler',
      render: (row) => (
        <div className="text-sm text-muted-foreground">
          {(row.items ?? []).slice(0, 1).map((item, i) => (
            <span key={i}>
              {item.bulkProduct
                ? `${item.bulkProduct.brand} ${item.bulkProduct.model}`
                : item.singleDevice?.name ?? '—'}
            </span>
          ))}
          {(row.items?.length ?? 0) > 1 && <span> +{row.items!.length - 1} daha</span>}
        </div>
      ),
    },
    {
      key: 'total_amount',
      header: 'Tutar',
      render: (row) => <span className="font-semibold">{fmt(row.total_amount)}</span>,
    },
    {
      key: 'profit',
      header: 'Kâr',
      render: (row) => <span className={cn('font-semibold', Number(row.profit) >= 0 ? 'text-success' : 'text-destructive')}>{fmt(row.profit)}</span>,
    },
    {
      key: 'commission',
      header: 'Komisyon',
      render: (row) => (row as any).commission
        ? <span className="badge-indigo">{fmt((row as any).commission.amount)}</span>
        : <span className="text-muted-foreground text-sm">—</span>,
    },
  ];

  const activityColumns: ColumnDef<AuditLog>[] = [
    {
      key: 'created_at',
      header: 'Zaman',
      render: (row) => <span className="text-xs text-muted-foreground font-mono">{dateStr(row.created_at)}</span>,
    },
    {
      key: 'action',
      header: 'İşlem',
      render: (row) => <span className="badge-slate">{ACTION_LABEL[row.action] ?? row.action}</span>,
    },
    {
      key: 'entity',
      header: 'Kayıt',
      render: (row) => <span className="text-sm text-muted-foreground">{row.entity}{row.entity_id ? ` #${row.entity_id}` : ''}</span>,
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 text-center">
        <AlertCircle className="h-10 w-10 text-destructive" />
        <p className="text-destructive font-medium">{error ?? 'Personel bulunamadı'}</p>
        <Link href="/employees"><Button variant="outline">Geri Dön</Button></Link>
      </div>
    );
  }

  const recentCommissions: any[] = employee.commissions ?? [];
  const totalCommission = recentCommissions.reduce((s: number, c: any) => s + Number(c.amount), 0);

  return (
    <div className="page-container">
      {/* Back */}
      <div className="flex items-center gap-3">
        <Link href="/employees">
          <Button size="sm" variant="ghost" className="gap-1.5 h-8">
            <ArrowLeft className="h-4 w-4" />Çalışanlar
          </Button>
        </Link>
      </div>

      {/* Profile Card */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border/60 sm:col-span-2">
          <CardContent className="p-6 flex items-start gap-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10">
              <Briefcase className="h-7 w-7 text-primary" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold tracking-tight">{employee.name}</h1>
                <RoleBadge role={employee.role} />
                <StatusBadge status={employee.status} />
              </div>
              <p className="text-muted-foreground mt-1">{employee.email}</p>
              <div className="flex flex-wrap gap-4 mt-3 text-sm text-muted-foreground">
                {employee.last_login_at && (
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />Son giriş: {dateStr(employee.last_login_at)}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />Kayıt: {dateStr(employee.created_at)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <div className="flex flex-col gap-4">
          {[
            { label: 'Toplam Satış', value: employee._count?.sales ?? 0, icon: ShoppingCart, color: 'text-primary', bg: 'bg-primary/10' },
            { label: 'Toplam Alım', value: employee._count?.purchases ?? 0, icon: TrendingUp, color: 'text-success', bg: 'bg-success/10' },
            { label: 'Komisyon (Son 5)', value: fmt(totalCommission), icon: Award, color: 'text-warning', bg: 'bg-warning/10' },
          ].map((s) => (
            <Card key={s.label} className="border-border/60">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={cn('flex h-9 w-9 items-center justify-center rounded-xl', s.bg)}>
                  <s.icon className={cn('h-4 w-4', s.color)} />
                </div>
                <div>
                  <p className="text-lg font-bold">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Recent Commissions */}
      {recentCommissions.length > 0 && (
        <Card className="border-border/60">
          <CardHeader className="border-b border-border/60 pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Award className="h-4 w-4 text-warning" />Son Komisyonlar
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border/40">
              {recentCommissions.map((c: any) => (
                <div key={c.id} className="flex items-center justify-between p-4 text-sm">
                  <div>
                    <p className="font-medium">{c.rule_snapshot?.name ?? 'Komisyon'}</p>
                    {c.sale && <p className="text-xs text-muted-foreground">Satış: {fmt(c.sale.total_amount)} • {dateStr(c.sale.created_at)}</p>}
                  </div>
                  <span className="text-warning font-bold">{fmt(c.amount)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs defaultValue="sales">
        <TabsList>
          <TabsTrigger value="sales" className="gap-1.5">
            <ShoppingCart className="h-3.5 w-3.5" />Satış Geçmişi
          </TabsTrigger>
          <TabsTrigger value="activities" className="gap-1.5">
            <Clock className="h-3.5 w-3.5" />Aktiviteler
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sales" className="mt-4 flex flex-col gap-4">
          <DataTable
            columns={salesColumns}
            data={salesPagination.data}
            isLoading={salesPagination.isLoading}
            emptyText="Satış kaydı bulunamadı"
            emptyIcon={<ShoppingCart className="h-8 w-8 text-muted-foreground/40" />}
            rowKey={(r) => r.id}
          />
          <PaginationBar
            page={salesPagination.page}
            totalPages={salesPagination.meta.totalPages}
            onPageChange={salesPagination.goToPage}
           limit={salesPagination.limit} onLimitChange={salesPagination.changeLimit} />
        </TabsContent>

        <TabsContent value="activities" className="mt-4 flex flex-col gap-4">
          <DataTable
            columns={activityColumns}
            data={activitiesPagination.data}
            isLoading={activitiesPagination.isLoading}
            emptyText="Aktivite kaydı bulunamadı"
            emptyIcon={<Clock className="h-8 w-8 text-muted-foreground/40" />}
            rowKey={(r) => r.id}
          />
          <PaginationBar
            page={activitiesPagination.page}
            totalPages={activitiesPagination.meta.totalPages}
            onPageChange={activitiesPagination.goToPage}
           limit={activitiesPagination.limit} onLimitChange={activitiesPagination.changeLimit} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
