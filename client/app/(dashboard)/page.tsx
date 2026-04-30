'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowRightLeft,
  ArrowUpRight,
  Briefcase,
  DollarSign,
  Eye,
  EyeOff,
  Loader2,
  MonitorPlay,
  Package,
  RotateCcw,
  ShoppingCart,
  Smartphone,
  TrendingUp,
  Users,
  Wallet,
  AlertTriangle,
  Truck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { usePagination } from '@/hooks/usePagination';
import api from '@/lib/axios';
import { cn } from '@/lib/utils';

import { Money } from '@/components/ui/money';


// Removed MoneyValue component

function dateStr(d: string) {
  return new Date(d).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}

interface DashboardSummary {
  today: {
    salesTotal: number;
    salesCount: number;
    purchasesTotal: number;
    expensesTotal: number;
    incomeTotal: number;
    profit: number;
    netProfit: number;
    returnsTotal: number;
    supplierReturnsTotal: number;
  };
  cashBalance: number;
  totalReceivable: number;
  totalPayable: number;
  lowStockCount: number;
  usedStockCount: number;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const companyName = user?.company_name || user?.subdomain || 'Nexus';

  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(true);

  // Recent sales
  const { data: recentSales, isLoading: salesLoading, limit, changeLimit } = usePagination<import('@/lib/types').Sale>(
    '/sales', {}, { initialLimit: 6 },
  );

  useEffect(() => {
    api.get<DashboardSummary>('/reports/dashboard')
      .then((r) => setSummary(r.data))
      .catch(() => {})
      .finally(() => setIsLoadingSummary(false));
  }, []);

    const labelPrefix = 'Bugünkü';

    const kpis = [
    {
      label: 'Bugünkü Satış',
      value: isLoadingSummary ? 0 : (summary?.today.salesTotal ?? 0),
      sub: `${summary?.today.salesCount ?? 0} işlem`,
      icon: ShoppingCart,
      color: 'text-primary',
      bg: 'bg-primary/8',
      trend: null,
    },
    {
      label: `${labelPrefix} Net Kâr`,
      value: isLoadingSummary ? 0 : (summary?.today.netProfit ?? 0),
      sub: `Gelir: ₺${Number(summary?.today.incomeTotal ?? 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`,
      icon: TrendingUp,
      color: 'text-success',
      bg: 'bg-success/8',
      trend: null,
    },
    {
      label: 'Kasa Bakiyesi',
      value: isLoadingSummary ? 0 : (summary?.cashBalance ?? 0),
      sub: null,
      icon: Wallet,
      color: 'text-warning',
      bg: 'bg-warning/8',
      trend: null,
    },
    {
      label: 'Müşteri Alacağı',
      value: isLoadingSummary ? 0 : (summary?.totalReceivable ?? 0),
      sub: summary?.totalPayable ? `Tedarikçi borcu: ₺${Number(summary.totalPayable).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}` : null,
      icon: Users,
      color: Number(summary?.totalReceivable) > 0 ? 'text-destructive' : 'text-muted-foreground',
      bg: 'bg-muted/60',
      trend: null,
    },
  ];

  const quickActions = [
    { href: '/pos', label: 'POS — Yeni Satış', icon: MonitorPlay, color: 'text-primary' },
    { href: '/pos', label: 'POS — Alım/Takas', icon: ArrowRightLeft, color: 'text-success' },
    { href: '/customers', label: 'Yeni Müşteri', icon: Users, color: 'text-warning' },
    { href: '/transactions', label: 'İade Oluştur', icon: RotateCcw, color: 'text-destructive' },
    { href: '/suppliers', label: 'Tedarikçiler', icon: Truck, color: 'text-primary' },
    { href: '/devices', label: 'Stok Yönetimi', icon: Smartphone, color: 'text-muted-foreground' },
  ];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 pb-8">

      {/* ── Hero Section ── */}
      <section className="relative overflow-hidden rounded-2xl border border-border/50 bg-white p-6 shadow-sm sm:p-8">
        <div className="absolute left-0 top-0 h-full w-1.5 bg-primary" />
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-primary/5 text-primary border-primary/10 font-bold uppercase tracking-widest text-[10px]">
                {companyName}
              </Badge>
              <div className="h-1 w-1 rounded-full bg-border" />
              <p className="text-xs font-medium text-muted-foreground">Panel — Özet</p>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Hoş geldiniz, <span className="text-primary">{user?.name ?? 'Kullanıcı'}</span> 👋
            </h2>
            <p className="text-sm text-muted-foreground font-medium">
              {new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm" className="gap-2 shadow-sm">
              <Link href="/pos"><MonitorPlay className="h-4 w-4" />Yeni Satış</Link>
            </Button>
            <Button asChild size="sm" variant="outline" className="gap-2 bg-background shadow-sm">
              <Link href="/transactions"><ArrowRightLeft className="h-4 w-4" />Tüm İşlemler</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── Alerts & Status ── */}
      {!isLoadingSummary && summary && (
        <div className="flex flex-wrap gap-2 px-1">
          {summary.lowStockCount > 0 && (
            <Link href="/devices" className="flex items-center gap-2 rounded-lg border border-warning/20 bg-warning/5 px-3 py-1.5 text-[11px] font-bold text-warning transition-all hover:bg-warning/10">
              <AlertTriangle className="h-3 w-3" />
              {summary.lowStockCount} ÜRÜN KRİTİK STOKTA
              <ArrowRight className="h-2.5 w-2.5 opacity-50" />
            </Link>
          )}
          {Number(summary.totalPayable) > 0 && (
            <Link href="/suppliers" className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-1.5 text-[11px] font-bold text-destructive transition-all hover:bg-destructive/10">
              <Truck className="h-3 w-3" />
              TOPLAM BORÇ: <Money amount={summary.totalPayable} hideUsd className="font-black" />
              <ArrowRight className="h-2.5 w-2.5 opacity-50" />
            </Link>
          )}
          <div className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-1.5 text-[11px] font-bold text-primary uppercase">
            <span>İadeler: <Money amount={summary.today.returnsTotal} hideUsd /></span>
            <span className="opacity-20">|</span>
            <span>Ted. İade: <Money amount={summary.today.supplierReturnsTotal} hideUsd /></span>
          </div>
          {summary.usedStockCount > 0 && (
            <div className="flex items-center gap-2 rounded-lg border border-border/80 bg-muted/30 px-3 py-1.5 text-[11px] font-bold text-muted-foreground uppercase">
              <Smartphone className="h-3 w-3" />
              {summary.usedStockCount} İKİNCİ EL STOK
            </div>
          )}
        </div>
      )}

      {/* ── KPI Cards ── */}
      <section className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="group relative overflow-hidden border-border/50 bg-white shadow-sm transition-all hover:border-primary/30 hover:shadow-md">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl transition-colors', kpi.bg, "group-hover:bg-primary group-hover:text-white")}>
                  <kpi.icon className={cn('h-5 w-5 transition-colors', kpi.color, "group-hover:text-white")} />
                </div>
                {kpi.sub && (
                   <span className="text-[10px] font-black bg-primary/5 px-2 py-1 rounded-md text-primary/70 uppercase tracking-tight border border-primary/10">
                     {kpi.sub}
                   </span>
                )}
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.1em]">{kpi.label}</p>
                <div className="flex flex-col">
                  <Money 
                    amount={kpi.value} 
                    layout="vertical"
                    valueClassName="text-2xl font-black tracking-tight text-foreground leading-tight" 
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* ── Financial Details Breakdown ── */}
      {!isLoadingSummary && summary && (
        <section className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-center justify-between rounded-xl border border-border/40 bg-muted/10 p-4">
            <div className="space-y-0.5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Brüt Satışlar</p>
              <Money amount={summary.today.salesTotal} layout="vertical" valueClassName="text-base font-bold" />
            </div>
            <div className="rounded-full bg-white p-2 shadow-sm border border-border/20">
              <ShoppingCart className="h-4 w-4 text-primary" />
            </div>
          </div>
          
          <div className="flex items-center justify-between rounded-xl border border-destructive/10 bg-destructive/[0.02] p-4">
            <div className="space-y-0.5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-destructive/60">Müşteri İadeleri</p>
              <Money amount={summary.today.returnsTotal} layout="vertical" valueClassName="text-base font-bold text-destructive" />
            </div>
            <div className="rounded-full bg-white p-2 shadow-sm border border-destructive/10">
              <RotateCcw className="h-4 w-4 text-destructive" />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-success/10 bg-success/[0.02] p-4">
            <div className="space-y-0.5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-success/60">Tedarikçi İadeleri</p>
              <Money amount={summary.today.supplierReturnsTotal} layout="vertical" valueClassName="text-base font-bold text-success" />
            </div>
            <div className="rounded-full bg-white p-2 shadow-sm border border-success/10">
              <Truck className="h-4 w-4 text-success" />
            </div>
          </div>
        </section>
      )}

      {/* ── Bottom row ── */}
      <section className="grid gap-6 xl:grid-cols-[1fr_340px]">

        {/* Recent Sales */}
        <Card className="border-border/50 bg-white shadow-sm overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border/40 px-6 py-5">
            <div>
              <CardTitle className="text-base font-bold">Son İşlemler</CardTitle>
              <CardDescription className="text-xs font-medium">Günün en yeni hareketleri</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm" className="h-8 text-xs font-bold text-primary hover:bg-primary/5">
              <Link href="/transactions" className="flex items-center gap-1.5">
                Tümünü Gör <ArrowRight className="h-3 w-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {salesLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-primary/40" />
              </div>
            ) : recentSales.length === 0 ? (
              <div className="py-16 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted/30">
                  <ShoppingCart className="h-6 w-6 text-muted-foreground/40" />
                </div>
                <p className="text-sm font-medium text-muted-foreground">Bugün henüz işlem kaydedilmedi</p>
              </div>
            ) : (
              <div className="divide-y divide-border/30">
                {recentSales.map((sale) => {
                  const isPositive = Number(sale.profit) >= 0;
                  return (
                    <div key={sale.id} className="group flex items-center gap-4 px-6 py-4 transition-colors hover:bg-muted/[0.15]">
                      <div className={cn(
                        'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-all',
                        isPositive 
                          ? 'border-success/20 bg-success/[0.03] text-success group-hover:bg-success group-hover:text-white group-hover:border-success' 
                          : 'border-destructive/20 bg-destructive/[0.03] text-destructive group-hover:bg-destructive group-hover:text-white group-hover:border-destructive',
                      )}>
                        {isPositive
                          ? <ArrowUpRight className="h-5 w-5" />
                          : <ArrowDownRight className="h-5 w-5" />}
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-bold text-foreground">
                            {sale.customer?.name ?? 'Anonim Müşteri'}
                          </p>
                          {sale.status === 'RETURNED' && (
                            <Badge variant="destructive" className="h-4 px-1.5 text-[8px] font-black uppercase">İade</Badge>
                          )}
                        </div>
                        <p className="text-[11px] font-medium text-muted-foreground">
                          {sale.items?.length ?? 0} Ürün • {sale.employee?.name ?? '—'} • {dateStr(sale.created_at)}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className={cn('text-sm font-black tabular-nums', sale.status === 'RETURNED' && 'line-through text-muted-foreground/40')}>
                          <Money amount={sale.total_amount} hideUsd />
                        </p>
                        <p className={cn('text-[11px] font-bold tabular-nums', isPositive ? 'text-success' : 'text-destructive')}>
                          {isPositive ? '+' : ''}<Money amount={sale.profit} hideUsd />
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="border-border/50 bg-white shadow-sm overflow-hidden">
          <CardHeader className="border-b border-border/40 px-6 py-5">
            <CardTitle className="text-base font-bold">Hızlı İşlemler</CardTitle>
            <CardDescription className="text-xs font-medium">Sık kullanılan kısayollar</CardDescription>
          </CardHeader>
          <CardContent className="p-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {quickActions.map((action) => (
                <Link
                  key={action.label}
                  href={action.href}
                  className="group flex flex-col items-center gap-3 rounded-2xl border border-border/40 bg-white p-4 text-center transition-all hover:border-primary/40 hover:shadow-md hover:bg-primary/[0.02]"
                >
                  <div className={cn('flex h-12 w-12 items-center justify-center rounded-2xl border border-border/30 bg-muted/20 transition-all group-hover:scale-110 group-hover:border-primary/20 group-hover:bg-white')}>
                    <action.icon className={cn('h-6 w-6 transition-colors', action.color)} />
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-tight text-foreground leading-tight">{action.label}</span>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
