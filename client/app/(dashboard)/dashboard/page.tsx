'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowRightLeft,
  MonitorPlay,
  Smartphone,
  ShoppingCart,
  TrendingUp,
  Users,
  Wallet,
  AlertTriangle,
  Truck,
  RotateCcw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { usePagination } from '@/hooks/usePagination';
import api from '@/lib/axios';
import { Money } from '@/components/ui/money';

import { KpiGrid } from '@/components/dashboard/KpiCards';
import { RecentTransactions } from '@/components/dashboard/RecentTransactions';
import { QuickActions } from '@/components/dashboard/QuickActions';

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

  const { data: recentSales, isLoading: salesLoading } = usePagination<import('@/lib/types').Sale>(
    '/sales', {}, { initialLimit: 6 },
  );

  useEffect(() => {
    api.get<DashboardSummary>('/reports/dashboard')
      .then((r) => setSummary(r.data))
      .catch(() => {})
      .finally(() => setIsLoadingSummary(false));
  }, []);

  const kpis = [
    {
      label: 'Bugünkü Satış',
      value: summary?.today.salesTotal ?? 0,
      sub: `${summary?.today.salesCount ?? 0} işlem`,
      icon: ShoppingCart,
      color: 'text-primary',
      bg: 'bg-primary/8',
    },
    {
      label: 'Bugünkü Net Kâr',
      value: summary?.today.netProfit ?? 0,
      sub: `Gelir: ₺${Number(summary?.today.incomeTotal ?? 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`,
      icon: TrendingUp,
      color: 'text-success',
      bg: 'bg-success/8',
    },
    {
      label: 'Kasa Bakiyesi',
      value: summary?.cashBalance ?? 0,
      sub: null,
      icon: Wallet,
      color: 'text-warning',
      bg: 'bg-warning/8',
    },
    {
      label: 'Müşteri Alacağı',
      value: summary?.totalReceivable ?? 0,
      sub: summary?.totalPayable ? `Tedarikçi borcu: ₺${Number(summary.totalPayable).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}` : null,
      icon: Users,
      color: Number(summary?.totalReceivable) > 0 ? 'text-destructive' : 'text-muted-foreground',
      bg: 'bg-muted/60',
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
      <section className="relative overflow-hidden rounded-2xl border border-border/50 bg-white p-6 shadow-sm sm:p-8 animate-fade-in-up">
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
            <Button asChild size="sm" className="gap-2 shadow-sm hover-lift">
              <Link href="/pos"><MonitorPlay className="h-4 w-4" />Yeni Satış</Link>
            </Button>
            <Button asChild size="sm" variant="outline" className="gap-2 bg-background shadow-sm hover-lift">
              <Link href="/transactions"><ArrowRightLeft className="h-4 w-4" />Tüm İşlemler</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── Alerts & Status ── */}
      {!isLoadingSummary && summary && (
        <div className="flex flex-wrap gap-2 px-1 animate-fade-in-up stagger-1">
          {summary.lowStockCount > 0 && (
            <Link href="/devices" className="flex items-center gap-2 rounded-lg border border-warning/20 bg-warning/5 px-3 py-1.5 text-[11px] font-bold text-warning transition-all hover:bg-warning/10">
              <AlertTriangle className="h-3 w-3" />
              {summary.lowStockCount} ÜRÜN KRİTİK STOKTA
              <ArrowRight className="h-2.5 w-2.5 opacity-50" />
            </Link>
          )}
        </div>
      )}

      {/* ── KPI Cards ── */}
      <KpiGrid kpis={kpis} isLoading={isLoadingSummary} />

      {/* ── Financial Details Breakdown ── */}
      {!isLoadingSummary && summary && (
        <section className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 animate-fade-in-up stagger-2">
          <div className="flex items-center justify-between rounded-xl border border-border/40 bg-muted/10 p-4 hover-lift">
            <div className="space-y-0.5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Brüt Satışlar</p>
              <Money amount={summary.today.salesTotal} layout="vertical" valueClassName="text-base font-bold" />
            </div>
            <div className="rounded-full bg-white p-2 shadow-sm border border-border/20">
              <ShoppingCart className="h-4 w-4 text-primary" />
            </div>
          </div>
          
          <div className="flex items-center justify-between rounded-xl border border-destructive/10 bg-destructive/[0.02] p-4 hover-lift">
            <div className="space-y-0.5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-destructive/60">Müşteri İadeleri</p>
              <Money amount={summary.today.returnsTotal} layout="vertical" valueClassName="text-base font-bold text-destructive" />
            </div>
            <div className="rounded-full bg-white p-2 shadow-sm border border-destructive/10">
              <RotateCcw className="h-4 w-4 text-destructive" />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-success/10 bg-success/[0.02] p-4 hover-lift">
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
        <RecentTransactions sales={recentSales} isLoading={salesLoading} />
        <QuickActions actions={quickActions} />
      </section>
    </div>
  );
}
