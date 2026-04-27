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

function fmt(n: number | string) {
  return `₺${Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`;
}

function MoneyValue({ value, sub, valueClassName }: { value: string; sub?: string | null; valueClassName?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative group/money">
      <div className="flex items-center justify-between gap-2">
        <p className={cn(
          valueClassName || "text-2xl font-black tracking-tight",
          !show && "text-muted-foreground/50 tracking-[0.2em]"
        )}>
          {show ? value : "••••••"}
        </p>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-7 w-7 shrink-0 text-muted-foreground hover:text-foreground"
          onClick={() => setShow(!show)}
        >
          {show ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
        </Button>
      </div>
      {sub && (
        <p className={cn(
          "text-[10px] font-medium mt-0.5",
          show ? "text-muted-foreground" : "text-muted-foreground/30 blur-[2px]"
        )}>
          {show ? sub : "••••••••••"}
        </p>
      )}
    </div>
  );
}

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
  const { data: recentSales, isLoading: salesLoading, limit, changeLimit } = usePagination<any>(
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
      value: isLoadingSummary ? '...' : fmt(summary?.today.salesTotal ?? 0),
      sub: `${summary?.today.salesCount ?? 0} işlem`,
      icon: ShoppingCart,
      color: 'text-primary',
      bg: 'bg-primary/8',
      trend: null,
    },
    {
      label: `${labelPrefix} Net Kâr`,
      value: isLoadingSummary ? '...' : fmt(summary?.today.netProfit ?? 0),
      sub: `Gelir: ${fmt(summary?.today.incomeTotal ?? 0)}`,
      icon: TrendingUp,
      color: 'text-success',
      bg: 'bg-success/8',
      trend: null,
    },
    {
      label: 'Kasa Bakiyesi',
      value: isLoadingSummary ? '...' : fmt(summary?.cashBalance ?? 0),
      sub: null,
      icon: Wallet,
      color: 'text-warning',
      bg: 'bg-warning/8',
      trend: null,
    },
    {
      label: 'Müşteri Alacağı',
      value: isLoadingSummary ? '...' : fmt(summary?.totalReceivable ?? 0),
      sub: summary?.totalPayable ? `Tedarikçi borcu: ${fmt(summary.totalPayable)}` : null,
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
    <div className="mx-auto flex max-w-7xl flex-col gap-5 pb-8">

      {/* ── Hero banner ── */}
      <section className="overflow-hidden rounded-2xl border border-border/60 bg-gradient-to-br from-primary/8 via-card to-card p-5 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-widest text-primary/70">
              {companyName} — Günlük Özet
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Hoş geldiniz, {user?.name ?? 'Kullanıcı'} 👋
            </h2>
            <p className="text-sm text-muted-foreground">
              {new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <div className="flex gap-2">
            <Button asChild className="gap-2 h-9">
              <Link href="/pos"><MonitorPlay className="h-4 w-4" />POS Ekranı</Link>
            </Button>
            <Button asChild variant="outline" className="gap-2 h-9">
              <Link href="/transactions"><ArrowRightLeft className="h-4 w-4" />İşlemler</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── Alerts ── */}
      {!isLoadingSummary && summary && (
        <div className="flex flex-wrap gap-2">
          {summary.lowStockCount > 0 && (
            <Link href="/devices" className="flex items-center gap-2 rounded-xl border border-warning/30 bg-warning/5 px-3 py-2 text-xs font-medium text-warning transition-colors hover:bg-warning/10">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              {summary.lowStockCount} ürün kritik stokta
              <ArrowRight className="h-3 w-3 ml-1" />
            </Link>
          )}
          {Number(summary.totalPayable) > 0 && (
            <Link href="/suppliers" className="flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10">
              <Truck className="h-3.5 w-3.5 shrink-0" />
              Tedarikçi borcu: {fmt(summary.totalPayable)}
              <ArrowRight className="h-3 w-3 ml-1" />
            </Link>
          )}
          {summary.usedStockCount > 0 && (
            <div className="flex items-center gap-2 rounded-xl border border-border/60 bg-muted/40 px-3 py-2 text-xs font-medium text-muted-foreground">
              <Smartphone className="h-3.5 w-3.5" />
              {summary.usedStockCount} adet 2. el stokta
            </div>
          )}
          <div className="flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-[11px] font-semibold text-primary">
            İadeler: {fmt(summary.today.returnsTotal)} | Ted. İade: {fmt(summary.today.supplierReturnsTotal)}
          </div>
        </div>
      )}

      {/* ── KPI Cards ── */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="border-border/60 shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className={cn('flex h-9 w-9 items-center justify-center rounded-xl', kpi.bg)}>
                  <kpi.icon className={cn('h-4 w-4', kpi.color)} />
                </div>
              </div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">{kpi.label}</p>
              <MoneyValue value={kpi.value} sub={kpi.sub} />
            </CardContent>
          </Card>
        ))}
      </section>

      {/* ── Financial Details Breakdown ── */}
      {!isLoadingSummary && summary && (
        <section className="grid gap-4 sm:grid-cols-3">
          <Card className="border-border/60 bg-muted/20 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-1">
                <p className="text-[10px] font-bold uppercase text-muted-foreground">Brüt Satışlar</p>
                <ShoppingCart className="h-4 w-4 text-muted-foreground/40" />
              </div>
              <MoneyValue value={fmt(summary.today.salesTotal)} valueClassName="text-lg font-bold" />
            </CardContent>
          </Card>
          <Card className="border-border/60 bg-destructive/5 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-1">
                <p className="text-[10px] font-bold uppercase text-destructive/70">Müşteri İadeleri</p>
                <RotateCcw className="h-4 w-4 text-destructive/40" />
              </div>
              <MoneyValue value={fmt(summary.today.returnsTotal)} valueClassName="text-lg font-bold text-destructive" />
            </CardContent>
          </Card>
          <Card className="border-border/60 bg-success/5 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-1">
                <p className="text-[10px] font-bold uppercase text-success/70">Tedarikçi İadeleri</p>
                <Truck className="h-4 w-4 text-success/40" />
              </div>
              <MoneyValue value={fmt(summary.today.supplierReturnsTotal)} valueClassName="text-lg font-bold text-success" />
            </CardContent>
          </Card>
        </section>
      )}

      {/* ── Bottom row ── */}
      <section className="grid gap-4 xl:grid-cols-[1fr_320px]">

        {/* Recent Sales */}
        <Card className="border-border/60 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 pb-4">
            <div>
              <CardTitle className="text-base">Son Satışlar</CardTitle>
              <CardDescription>Günün işlemleri</CardDescription>
            </div>
            <Link href="/transactions" className="text-xs font-medium text-primary hover:underline flex items-center gap-1">
              Tümü <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            {salesLoading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : recentSales.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">Bugün henüz satış yok</div>
            ) : (
              <div className="divide-y divide-border/40">
                {recentSales.map((sale: any) => {
                  const isPositive = Number(sale.profit) >= 0;
                  return (
                    <div key={sale.id} className="flex items-center gap-3 px-5 py-3 hover:bg-muted/30 transition-colors">
                      <div className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
                        isPositive ? 'bg-success/10' : 'bg-destructive/10',
                      )}>
                        {isPositive
                          ? <ArrowUpRight className="h-4 w-4 text-success" />
                          : <ArrowDownRight className="h-4 w-4 text-destructive" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-medium text-foreground">
                            {sale.customer?.name ?? 'Anonim Müşteri'}
                          </p>
                          {sale.status === 'RETURNED' && (
                            <Badge variant="destructive" className="h-4 px-1.5 text-[9px] uppercase">İade</Badge>
                          )}
                          {sale.status === 'PARTIALLY_RETURNED' && (
                            <Badge variant="warning" className="h-4 px-1.5 text-[9px] uppercase">Kısmi İade</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {(sale.items?.length ?? 0)} kalem • {sale.employee?.name ?? '—'}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className={cn('text-sm font-semibold', sale.status === 'RETURNED' && 'line-through text-muted-foreground/60')}>
                          {fmt(sale.total_amount)}
                        </p>
                        <p className={cn('text-xs font-medium', isPositive ? 'text-success' : 'text-destructive')}>
                          {isPositive ? '+' : ''}{fmt(sale.profit)}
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
        <Card className="border-border/60 shadow-sm">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="text-base">Hızlı Aksiyonlar</CardTitle>
            <CardDescription>En çok kullanılan kısayollar</CardDescription>
          </CardHeader>
          <CardContent className="p-3">
            <div className="grid grid-cols-2 gap-2">
              {quickActions.map((action) => (
                <Link
                  key={action.label}
                  href={action.href}
                  className="flex flex-col items-start gap-2 rounded-xl border border-border/60 bg-card p-3 text-xs font-medium text-foreground transition-all hover:border-primary/30 hover:bg-accent/30"
                >
                  <action.icon className={cn('h-5 w-5', action.color)} />
                  <span className="leading-tight">{action.label}</span>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
