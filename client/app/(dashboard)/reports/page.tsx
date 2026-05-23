'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { Money } from '@/components/ui/money';
import {
  BarChart3,
  TrendingUp,
  ShoppingCart,
  Package,
  DollarSign,
  LineChart,
  Loader2,
  RefreshCcw,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Users,
  Download,
  FileText,
  Search,
  ChevronDown,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Line,
  AreaChart,
  Area,
} from 'recharts';
import { format, subDays, startOfMonth, startOfYear, endOfDay } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PaginationBar } from '@/components/ui/pagination';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { usePagination } from '@/hooks/usePagination';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/axios';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { InventoryFilterBar, FilterOption } from '@/components/inventory/InventoryFilterBar';
import { PageHeader } from '@/components/shared/PageHeader';



// ─── Real backend shapes from report.service.ts ───────────────
interface DashboardData {
  today: { salesTotal: number; salesCount: number; purchasesTotal: number; expensesTotal: number; profit: number };
  cashBalance: number;
  totalReceivable: number;
  totalPayable: number;
  lowStockCount: number;
  usedStockCount: number;
}

interface InventoryData {
  bulkProductCount: number;
  singleDeviceCount: number;
  bulkProductValue: number;
  singleDeviceValue: number;
  totalInventoryValue: number;
}

interface SalesSummary {
  totalSales: number;
  totalProfit: number;
  totalCount: number;
  averageTicket: number;
}

interface DailySaleRecord {
  date: string;
  count: number;
  total: number;
  profit: number;
}

interface EmployeeProductivity {
  employee_id: number;
  employee_name: string;
  totalSales: number;
  totalProfit: number;
  salesCount: number;
  commissionEarned: number;
}

interface TopProduct {
  type: 'new' | 'used';
  id: number;
  brand?: string;
  model?: string;
  name?: string;
  quantitySold: number;
  imei?: string;
}

interface CashFlowRecord {
  date: string;
  income: number;
  expense: number;
  net: number;
}

interface CashFlowSummary {
  totalIncome: number;
  totalExpense: number;
  netCashFlow: number;
}



export default function ReportsPage() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [inventory, setInventory] = useState<InventoryData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);


  // Date Filtering
  const [dateRange, setDateRange] = useState('month'); // today, week, month, year, custom
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const { startDate, endDate } = useMemo(() => {
    const now = new Date();
    let start = new Date();
    const end = endOfDay(now);

    if (dateRange === 'today') {
      start.setHours(0, 0, 0, 0);
    } else if (dateRange === 'week') {
      start = subDays(now, 6);
      start.setHours(0, 0, 0, 0);
    } else if (dateRange === 'month') {
      start = startOfMonth(now);
    } else if (dateRange === 'year') {
      start = startOfYear(now);
    } else if (dateRange === 'custom') {
      return {
        startDate: customStart || undefined,
        endDate: customEnd || undefined,
      };
    }

    return {
      startDate: format(start, 'yyyy-MM-dd'),
      endDate: format(end, 'yyyy-MM-dd'),
    };
  }, [dateRange, customStart, customEnd]);

  const loadSummary = useCallback(async () => {
    setIsLoading(true);
    try {
      const [dash, inv] = await Promise.allSettled([
        api.get<DashboardData>(`/reports/dashboard?${startDate ? `startDate=${startDate}` : ''}${endDate ? `&endDate=${endDate}` : ''}`),
        api.get<InventoryData>('/reports/inventory-value'),
      ]);
      if (dash.status === 'fulfilled') setDashboard(dash.value.data);
      if (inv.status === 'fulfilled') setInventory(inv.value.data);
    } finally {
      setIsLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => { loadSummary(); }, [loadSummary]);


  const isDefaultRange = dateRange === 'today';
  const labelPrefix = isDefaultRange ? 'Bugünkü' : 'Dönemlik';

  const kpis = [
    {
      label: `${labelPrefix} Satış`,
      value: isLoading ? '...' : <Money amount={dashboard?.today.salesTotal ?? 0} layout="vertical" />,
      sub: `${dashboard?.today.salesCount ?? 0} işlem`,
      icon: ShoppingCart,
      color: 'text-primary',
      bg: 'bg-primary/10',
    },
    {
      label: `${labelPrefix} Kâr`,
      value: isLoading ? '...' : <Money amount={dashboard?.today.profit ?? 0} layout="vertical" />,
      sub: `Gider: ₺${Number(dashboard?.today.expensesTotal ?? 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`,
      icon: TrendingUp,
      color: 'text-success',
      bg: 'bg-success/10',
    },
    {
      label: "Kasa Bakiyesi",
      value: isLoading ? '...' : <Money amount={dashboard?.cashBalance ?? 0} layout="vertical" />,
      sub: `Alacak: ₺${Number(dashboard?.totalReceivable ?? 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: 'text-warning',
      bg: 'bg-warning/10',
    },
    {
      label: "Stok Değeri",
      value: isLoading ? '...' : <Money amount={inventory?.totalInventoryValue ?? 0} layout="vertical" />,
      sub: `${inventory?.bulkProductCount ?? 0} sıfır + ${inventory?.singleDeviceCount ?? 0} 2.el`,
      icon: Package,
      color: 'text-foreground',
      bg: 'bg-muted',
    },
  ];


  if (!isMounted) return null;

  return (
    <div className="page-container">
      <div className="flex flex-col gap-4 mb-6 md:flex-row md:items-center md:justify-between">
        <PageHeader
          title="Raporlar"
          description="İş performansı ve finansal özet"
          icon={<BarChart3 className="h-5 w-5 text-primary" />}
          className="mb-0 pb-0 border-none p-0"
        />
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-border bg-card p-1">
            <Button
              variant={dateRange === 'today' ? 'default' : 'ghost'}
              size="sm"
              className="h-8 text-xs rounded-lg px-3"
              onClick={() => setDateRange('today')}
            >Bugün</Button>
            <Button
              variant={dateRange === 'week' ? 'default' : 'ghost'}
              size="sm"
              className="h-8 text-xs rounded-lg px-3"
              onClick={() => setDateRange('week')}
            >Hafta</Button>
            <Button
              variant={dateRange === 'month' ? 'default' : 'ghost'}
              size="sm"
              className="h-8 text-xs rounded-lg px-3"
              onClick={() => setDateRange('month')}
            >Ay</Button>
            <Button
              variant={dateRange === 'year' ? 'default' : 'ghost'}
              size="sm"
              className="h-8 text-xs rounded-lg px-3"
              onClick={() => setDateRange('year')}
            >Yıl</Button>
            <Button
              variant={dateRange === 'custom' ? 'default' : 'ghost'}
              size="sm"
              className="h-8 text-xs rounded-lg px-3"
              onClick={() => setDateRange('custom')}
            >Özel</Button>
          </div>

          {dateRange === 'custom' && (
            <div className="flex items-center gap-2">
              <Input
                type="date"
                className="h-9 w-34 text-xs"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
              />
              <span className="text-xs text-muted-foreground">-</span>
              <Input
                type="date"
                className="h-9 w-34 text-xs"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
              />
            </div>
          )}

          <Button size="sm" variant="outline" className="h-9 gap-2 rounded-xl" onClick={loadSummary} disabled={isLoading}>
            <RefreshCcw className={cn('h-4 w-4', isLoading && 'animate-spin')} />
            Yenile
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="border-border/60 shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl', kpi.bg)}>
                  <kpi.icon className={cn('h-5 w-5', kpi.color)} />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <div className="text-xl sm:text-2xl font-bold tracking-tight">{kpi.value}</div>
                <p className="text-xs text-muted-foreground font-medium">{kpi.label}</p>
                <p className="text-[10px] text-muted-foreground/60 font-medium uppercase tracking-tight">{kpi.sub}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="end-of-day" className="space-y-4">
        <TabsList className="flex w-full overflow-x-auto justify-start md:inline-flex md:w-auto h-auto p-1 gap-1 scrollbar-hide">
          <TabsTrigger value="end-of-day" className="gap-1.5 whitespace-nowrap">
            <Calendar className="h-3.5 w-3.5" />Gün Sonu Raporu
          </TabsTrigger>
          <TabsTrigger value="detailed-sales" className="gap-1.5 whitespace-nowrap border-l-2 border-primary/20 ml-1 pl-3">
            <ShoppingCart className="h-3.5 w-3.5" />Cihaz Satış Analizi
          </TabsTrigger>
          <TabsTrigger value="sales" className="gap-1.5 whitespace-nowrap">
            <BarChart3 className="h-3.5 w-3.5" />Satış Özeti (Günlük)
          </TabsTrigger>
          <TabsTrigger value="productivity" className="gap-1.5 whitespace-nowrap">
            <Users className="h-3.5 w-3.5" />Çalışan Verimliliği
          </TabsTrigger>
          <TabsTrigger value="top" className="gap-1.5 whitespace-nowrap">
            <TrendingUp className="h-3.5 w-3.5" />En Çok Satanlar
          </TabsTrigger>
          <TabsTrigger value="cashflow" className="gap-1.5 whitespace-nowrap">
            <LineChart className="h-3.5 w-3.5" />Nakit Akışı
          </TabsTrigger>
          <TabsTrigger value="stock" className="gap-1.5 whitespace-nowrap">
            <Package className="h-3.5 w-3.5" />Stok Durumu
          </TabsTrigger>
        </TabsList>

        <TabsContent value="end-of-day" className="mt-4"><EndOfDayTab /></TabsContent>
        <TabsContent value="detailed-sales" className="mt-4"><DetailedSalesTab startDate={startDate} endDate={endDate} /></TabsContent>
        <TabsContent value="sales" className="mt-4"><SalesReportTab startDate={startDate} endDate={endDate} /></TabsContent>
        <TabsContent value="productivity" className="mt-4"><EmployeeProductivityTab startDate={startDate} endDate={endDate} /></TabsContent>
        <TabsContent value="top" className="mt-4"><TopProductsTab startDate={startDate} endDate={endDate} /></TabsContent>
        <TabsContent value="cashflow" className="mt-4"><CashFlowTab startDate={startDate} endDate={endDate} /></TabsContent>
        <TabsContent value="stock" className="mt-4"><StockReportTab /></TabsContent>
      </Tabs>
    </div>
  );
}

// ─── End of Day Report ────────────────────────────────────────
function EndOfDayTab() {
  const [data, setData] = useState<{
    summary: { totalSales: number; salesProfit: number; totalExpenses: number; netProfit: number };
    details: { sales: import('@/lib/types').Sale[]; purchases: import('@/lib/types').Purchase[]; expenses: any[]; incomes: any[] };
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const { user } = useAuth();
  const companyName = user?.company_name || 'Nexus İşletme';

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.get(`/reports/end-of-day?date=${date}`);
      setData(res.data);
    } catch (e: unknown) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [date]);

  useEffect(() => { loadData(); }, [loadData]);

  if (isLoading && !data) return <div className="py-20 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-auto">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            type="date"
            className="w-full sm:w-48 pl-9"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button onClick={loadData} disabled={isLoading} variant="outline" className="gap-2 flex-1 sm:flex-none">
            <RefreshCcw className={cn("h-4 w-4", isLoading && "animate-spin")} />
            Yenile
          </Button>
          <Button 
            onClick={() => exportToPDF(data, date, companyName)} 
            disabled={isLoading || !data} 
            variant="default" 
            className="gap-2 bg-indigo-600 hover:bg-indigo-700 flex-1 sm:flex-none sm:ml-auto"
          >
            <Download className="h-4 w-4" />
            PDF İndir
          </Button>
        </div>
      </div>

      {data && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-primary/5 border-primary/20 shadow-sm overflow-hidden group hover:border-primary/40 transition-all">
              <CardContent className="p-4 text-center">
                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-1">Satış Toplamı</p>
                <Money amount={data.summary.totalSales} layout="vertical" valueClassName="text-xl sm:text-2xl font-black text-primary" className="mx-auto" />
                <div className="flex flex-wrap justify-center gap-2 mt-2 text-[10px] font-bold text-muted-foreground border-t border-primary/10 pt-2">
                  <span>Nakit: <Money amount={data.details.sales.reduce((acc: number, s: any) => acc + Number(s.cash_amount || 0), 0)} /></span>
                  <span className="text-muted-foreground/30">|</span>
                  <span>Kart: <Money amount={data.details.sales.reduce((acc: number, s: any) => acc + Number(s.card_amount || 0), 0)} /></span>
                  {data.details.sales.some((s: any) => s.trade) && (
                    <>
                      <span className="text-muted-foreground/30">|</span>
                      <span className="text-amber-600">Takas: <Money amount={data.details.sales.reduce((acc: number, s: any) => acc + (s.trade ? Math.min(Number(s.total_amount), Number(s.trade.trade_in_value)) : 0), 0)} /></span>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
            <Card className="bg-success/5 border-success/20 shadow-sm overflow-hidden group hover:border-success/40 transition-all">
              <CardContent className="p-4 text-center">
                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-1">Satış Kârı</p>
                <Money amount={data.summary.salesProfit} layout="vertical" valueClassName="text-xl sm:text-2xl font-black text-success" className="mx-auto" />
              </CardContent>
            </Card>
            <Card className="bg-destructive/5 border-destructive/20 shadow-sm overflow-hidden group hover:border-destructive/40 transition-all">
              <CardContent className="p-4 text-center">
                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-1">Giderler</p>
                <Money amount={data.summary.totalExpenses} layout="vertical" valueClassName="text-xl sm:text-2xl font-black text-destructive" className="mx-auto" />
              </CardContent>
            </Card>
            <Card className="bg-warning/5 border-warning/20 shadow-sm overflow-hidden group hover:border-warning/40 transition-all">
              <CardContent className="p-4 text-center">
                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-1">Net Kâr</p>
                  <Money amount={data.summary.netProfit} layout="vertical" valueClassName={cn("text-xl sm:text-2xl font-black", data.summary.netProfit >= 0 ? "text-success" : "text-destructive")} className="mx-auto" />
              </CardContent>
            </Card>
          </div>

          {/* New detailed summary row for counts */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex flex-col p-4 bg-muted/30 rounded-xl border border-border/40">
              <span className="text-[9px] text-muted-foreground uppercase font-black tracking-widest mb-1">Satılan Ürün Adedi</span>
              <span className="text-lg font-bold">
                {data.details.sales.reduce((acc: number, s: any) => acc + s.items.reduce((ia: number, it: any) => ia + (it.quantity || 1), 0), 0)} Adet
              </span>
            </div>
            <div className="flex flex-col p-4 bg-muted/30 rounded-xl border border-border/40">
              <span className="text-[9px] text-muted-foreground uppercase font-black tracking-widest mb-1">Alınan Ürün Adedi</span>
              <span className="text-lg font-bold">
                {data.details.purchases.reduce((acc: number, s: any) => acc + s.items.reduce((ia: number, it: any) => ia + (it.quantity || 1), 0), 0)} Adet
              </span>
            </div>
            <div className="flex flex-col p-4 bg-muted/30 rounded-xl border border-border/40">
              <span className="text-[9px] text-muted-foreground uppercase font-black tracking-widest mb-1">Satış İşlemi</span>
              <span className="text-lg font-bold">{data.details.sales.length} İşlem</span>
            </div>
            <div className="flex flex-col p-4 bg-muted/30 rounded-xl border border-border/40">
              <span className="text-[9px] text-muted-foreground uppercase font-black tracking-widest mb-1">Alım İşlemi</span>
              <span className="text-lg font-bold">{data.details.purchases.length} İşlem</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            <Card className="border-border/60 shadow-md overflow-hidden">
              <CardHeader className="pb-3 border-b border-border/40 bg-muted/5">
                <CardTitle className="text-lg flex items-center gap-2 font-bold">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <ShoppingCart className="h-4 w-4 text-primary" />
                  </div>
                  Bugünkü Satışlar
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/30 text-left text-[10px] uppercase text-muted-foreground font-black tracking-widest">
                        <th className="px-6 py-4">Müşteri</th>
                        <th className="px-6 py-4">Ürün / Tedarikçi</th>
                        <th className="px-6 py-4 text-right">Alım / Satış</th>
                        <th className="px-6 py-4 text-right">İşlem Karı</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/40">
                      {data.details.sales.map((s: any) => (
                        <tr key={s.id} className="hover:bg-muted/10 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex flex-col">
                              <span className="font-bold">{s.customer?.name || 'Genel Müşteri'}</span>
                              <span className="text-[10px] text-muted-foreground mb-1">{s.employee?.name} tarafından</span>
                              <div className="flex flex-wrap gap-1.5 mt-1">
                                {Number(s.cash_amount) > 0 && <span className="text-[9px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-black border border-emerald-100">Nakit: ₺{Number(s.cash_amount).toLocaleString('tr-TR')}</span>}
                                {Number(s.card_amount) > 0 && <span className="text-[9px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-black border border-blue-100">Kart: ₺{Number(s.card_amount).toLocaleString('tr-TR')}</span>}
                                {s.trade && <span className="text-[9px] bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded font-black border border-amber-100">Takas: ₺{Math.min(Number(s.total_amount), Number(s.trade.trade_in_value)).toLocaleString('tr-TR')}</span>}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col gap-1.5">
                              {s.items.map((it: any, i: number) => {
                                const supplierName = it.singleDevice?.purchaseItems?.[0]?.purchase?.supplier?.name || 'Bilinmiyor';
                                return (
                                  <div key={i} className="flex flex-col border-l-2 border-primary/20 pl-2 py-0.5">
                                    <div className="flex items-center gap-2">
                                      <span className="font-medium text-xs">
                                        {it.quantity}x {it.bulkProduct ? `${it.bulkProduct.brand} ${it.bulkProduct.model}` : it.singleDevice?.name}
                                      </span>
                                    </div>
                                    <span className="text-[9px] text-muted-foreground uppercase font-bold tracking-tight">
                                      Tedarikçi: {supplierName}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex flex-col gap-1.5">
                               {s.items.map((it: any, i: number) => {
                                 const unitCost = Number(it.bulkProduct?.purchase_price ?? it.singleDevice?.purchase_price ?? 0);
                                 const unitPrice = Number(it.unit_price);
                                 return (
                                   <div key={i} className="flex flex-col h-[34px] justify-center">
                                      <span className="text-[10px] text-muted-foreground line-through decoration-rose-500/30"><Money amount={unitCost} /></span>
                                      <span className="font-black text-primary"><Money amount={unitPrice} /></span>
                                   </div>
                                 );
                               })}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                             <div className="flex flex-col items-end">
                               <span className="font-black text-success text-base"><Money amount={s.profit} /></span>
                               {s.description && <span className="text-[9px] bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded border border-amber-100 italic mt-1">{s.description}</span>}
                             </div>
                          </td>
                        </tr>
                      ))}
                      {data.details.sales.length === 0 && (
                        <tr><td colSpan={5} className="py-20 text-center text-muted-foreground">Bugün henüz satış yapılmadı.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-border/60 shadow-sm overflow-hidden">
                <CardHeader className="pb-3 border-b border-border/40 bg-destructive/5">
                  <CardTitle className="text-base flex items-center gap-2 font-bold text-destructive">
                    <ArrowDownRight className="h-4 w-4" /> Giderler
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <tbody className="divide-y divide-border/40">
                        {data.details.expenses.map((e: any) => (
                          <tr key={e.id} className="hover:bg-muted/5 transition-colors">
                            <td className="px-6 py-3 font-bold">{e.title}</td>
                            <td className="px-6 py-3 text-xs uppercase tracking-tighter text-muted-foreground font-black">{e.category}</td>
                            <td className="px-6 py-3 text-right font-black text-destructive">{<Money amount={e.amount} />}</td>
                          </tr>
                        ))}
                        {data.details.expenses.length === 0 && (
                          <tr><td className="py-12 text-center text-muted-foreground">Gider kaydı bulunamadı.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/60 shadow-sm overflow-hidden">
                <CardHeader className="pb-3 border-b border-border/40 bg-success/5">
                  <CardTitle className="text-base flex items-center gap-2 font-bold text-success">
                    <ArrowUpRight className="h-4 w-4" /> Ek Gelirler
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                   <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <tbody className="divide-y divide-border/40">
                        {data.details.incomes.map((i: any) => (
                          <tr key={i.id} className="hover:bg-muted/5 transition-colors">
                            <td className="px-6 py-3 font-bold">{i.title}</td>
                            <td className="px-4 py-3 text-xs uppercase tracking-tighter text-muted-foreground font-black">{i.category}</td>
                            <td className="px-6 py-3 text-right font-black text-success">{<Money amount={i.amount} />}</td>
                          </tr>
                        ))}
                        {data.details.incomes.length === 0 && (
                          <tr><td className="py-12 text-center text-muted-foreground">Ek gelir kaydı bulunamadı.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ─── PDF Export Logic ─────────────────────────────────────────
const tr = (text: string) => {
  if (!text) return '';
  const map: Record<string, string> = {
    'ğ': 'g', 'Ğ': 'G', 'ü': 'u', 'Ü': 'U', 'ş': 's', 'Ş': 'S',
    'ı': 'i', 'İ': 'I', 'ö': 'o', 'Ö': 'O', 'ç': 'c', 'Ç': 'C'
  };
  return text.replace(/[ğĞüÜşŞıİöÖçÇ]/g, (m) => map[m]);
};

async function exportToPDF(data: any, date: string, companyName: string) {
  if (!data) return;

  const doc = new jsPDF();
  const formattedDate = new Date(date).toLocaleDateString('tr-TR', { day: '2-digit', month: 'long', year: 'numeric' });

  // Header & Branding
  doc.setFontSize(22);
  doc.setTextColor(0); 
  doc.text(tr('GÜN SONU RAPORU'), 14, 25);
  
  doc.setFontSize(14);
  doc.setTextColor(0);
  doc.text(tr(companyName), 14, 33);

  doc.setFontSize(10);
  doc.setTextColor(100); 
  doc.text(`${tr('Tarih')}: ${tr(formattedDate)}`, 14, 39);

  const totalCashSales = data.details.sales.reduce((acc: number, s: any) => acc + Number(s.cash_amount || 0), 0);
  const totalCardSales = data.details.sales.reduce((acc: number, s: any) => acc + Number(s.card_amount || 0), 0);
  const totalTradeSales = data.details.sales.reduce((acc: number, s: any) => acc + (s.trade ? Math.min(Number(s.total_amount), Number(s.trade.trade_in_value)) : 0), 0);
  doc.text(`Nakit Toplami: TL ${totalCashSales.toLocaleString('tr-TR')}  /  Kart Toplami: TL ${totalCardSales.toLocaleString('tr-TR')}${totalTradeSales > 0 ? `  /  Takas Toplami: TL ${totalTradeSales.toLocaleString('tr-TR')}` : ''}`, 14, 44);

  (doc as any).lastAutoTable = { finalY: 46 };

  // Sales Table (Satilan Cihazlar)
  doc.setFontSize(12);
  doc.setTextColor(0);
  doc.text(tr('SATILAN CIHAZLAR'), 14, (doc as any).lastAutoTable.finalY + 12);

  const formatItems = (items: any[]) => {
    return items.map((it: any) => {
      const name = it.bulkProduct 
        ? `${it.bulkProduct.brand} ${it.bulkProduct.model}` 
        : (it.singleDevice?.name || 'Bilinmeyen Cihaz');
      const imei = it.singleDevice?.imei ? ` (IMEI: ${it.singleDevice.imei})` : '';
      return `${it.quantity}x ${name}${imei}`;
    }).join('\n');
  };

  const salesRows = [...data.details.sales]
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .map((s: any, index: number) => [
      index + 1,
      `${tr(s.customer?.name || 'Genel Musteri')}\nTC: ${s.customer?.identity_no || '—'}\nTel: ${s.customer?.phone || '—'}`,
      tr(formatItems(s.items)),
      tr(s.employee?.name || '—'),
      `TL ${Number(s.total_amount).toLocaleString('tr-TR')}\n(Nakit: ${Number(s.cash_amount || 0).toLocaleString('tr-TR')}\nKart: ${Number(s.card_amount || 0).toLocaleString('tr-TR')}${s.trade ? `\nTakas: ${Math.min(Number(s.total_amount), Number(s.trade.trade_in_value)).toLocaleString('tr-TR')}` : ''})`
    ]);

  autoTable(doc, {
    startY: (doc as any).lastAutoTable.finalY + 16,
    head: [[tr('Sira No'), tr('Musteri Bilgileri'), tr('Cihaz / IMEI'), tr('Islemi Yapan'), tr('Tutar')]],
    body: salesRows.length > 0 ? salesRows : [[tr('—'), tr('—'), tr('Satis yapilmadi'), tr('—'), tr('—')]],
    theme: 'grid',
    headStyles: { fillColor: [240, 240, 240], textColor: [0, 0, 0], fontStyle: 'bold' },
    styles: { fontSize: 8, cellPadding: 3 },
    columnStyles: { 0: { cellWidth: 15, halign: 'center' } }
  });

  // New Page for Purchases
  doc.addPage();
  
  // Header on second page
  doc.setFontSize(14);
  doc.setTextColor(0);
  doc.text(tr(companyName), 14, 20);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`${tr('ALINAN CIHAZLAR')} - ${tr(formattedDate)}`, 14, 26);

  // Purchases Table (Alinan Cihazlar)
  const purchaseRows = [...data.details.purchases]
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .map((p: any, index: number) => {
      const tlAmount = Number(p.total_amount);
      const usdRate = Number(p.usd_rate) || 0;
      const usdAmount = usdRate > 0 ? (tlAmount / usdRate).toFixed(2) : '—';
      
      return [
        index + 1,
        p.supplier ? `${tr(p.supplier.name)}\nTel: ${p.supplier.phone || '—'}` : (p.customer ? `${tr(p.customer.name)}\nTC: ${p.customer.identity_no || '—'}` : 'Bilinmiyor'),
        tr(formatItems(p.items)),
        tr(p.employee?.name || '—'),
        `TL ${tlAmount.toLocaleString('tr-TR')}${usdRate > 0 ? `\n$${usdAmount} (Kur: ${usdRate})` : ''}`
      ];
    });

  autoTable(doc, {
    startY: 35,
    head: [[tr('Sira No'), tr('Tedarikci / Musteri'), tr('Cihaz / IMEI'), tr('Islemi Yapan'), tr('Tutar')]],
    body: purchaseRows.length > 0 ? purchaseRows : [[tr('—'), tr('—'), tr('Alim yapilmadi'), tr('—'), tr('—')]],
    theme: 'grid',
    headStyles: { fillColor: [240, 240, 240], textColor: [0, 0, 0], fontStyle: 'bold' },
    styles: { fontSize: 8, cellPadding: 3 },
    columnStyles: { 0: { cellWidth: 15, halign: 'center' } }
  });

  // Footer
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    const pageHeight = doc.internal.pageSize.getHeight();
    doc.text(`Sayfa ${i} / ${pageCount}`, 14, pageHeight - 10);
  }

  // Open in new tab for preview instead of direct download
  const blob = doc.output('bloburl');
  window.open(blob, '_blank');
}


// ─── Daily Sales (from /reports/sales) ───────────────────────
function SalesReportTab({ startDate, endDate }: { startDate?: string; endDate?: string }) {
  const { data, meta, page, isLoading, goToPage, limit, changeLimit } = usePagination<DailySaleRecord>('/reports/sales', { startDate, endDate }, { initialLimit: 15 });
  const [summary, setSummary] = useState<SalesSummary | null>(null);

  useEffect(() => {
    api.get(`/reports/sales?limit=1${startDate ? `&startDate=${startDate}` : ''}${endDate ? `&endDate=${endDate}` : ''}`).then((r) => {
      if (r.data?.summary) setSummary(r.data.summary);
    }).catch(() => {});
  }, [startDate, endDate]);

  const columns: ColumnDef<DailySaleRecord>[] = [
    { key: 'date', header: 'Tarih', render: (row) => <span className="font-medium">{row.date}</span> },
    { key: 'count', header: 'İşlem Sayısı', render: (row) => <span className="text-sm">{row.count}</span> },
    { key: 'total', header: 'Toplam Gelir', render: (row) => <span className="font-semibold">{<Money amount={row.total ?? 0} />}</span> },
    { key: 'profit', header: 'Kâr', render: (row) => <span className={cn('font-semibold', Number(row.profit) >= 0 ? 'text-success' : 'text-destructive')}>{<Money amount={row.profit ?? 0} />}</span> },
  ];

  return (
    <div className="flex flex-col gap-6">
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Toplam Satış Tutarı', value: <Money amount={summary.totalSales ?? 0} layout="vertical" /> },
            { label: 'Toplam Kâr', value: <Money amount={summary.totalProfit ?? 0} layout="vertical" /> },
            { label: 'İşlem Sayısı', value: summary.totalCount ?? 0 },
            { label: 'Ortalama Sepet', value: <Money amount={summary.averageTicket ?? 0} layout="vertical" /> },
          ].map((s) => (
            <Card key={s.label} className="border-border/60">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground font-medium mb-1">{s.label}</p>
                <div className="text-xl font-bold tracking-tight">{s.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Chart */}
      {data.length > 0 && (
        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Satış Trendi</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] p-0 pr-4 pb-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="date" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₺${v/1000}k`} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  formatter={(v: unknown) => [<Money amount={v as number} />, 'Gelir']}
                />
                <Area type="monotone" dataKey="total" stroke="#6366f1" fillOpacity={1} fill="url(#colorTotal)" strokeWidth={3} dot={{ r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6, strokeWidth: 0 }} />
                <Area type="monotone" dataKey="profit" stroke="#10b981" fillOpacity={0} strokeWidth={2} strokeDasharray="5 5" />

              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      <DataTable
        columns={columns}
        data={data}
        isLoading={isLoading}
        emptyText="Satış verisi bulunamadı"
        emptyIcon={<BarChart3 className="h-8 w-8 text-muted-foreground/40" />}
        rowKey={(_, i) => i}
        tableId="reports_sales"
        page={page}
        limit={limit}
      />
      <PaginationBar page={page} totalPages={meta.totalPages} onPageChange={goToPage}  limit={limit} onLimitChange={changeLimit} />
    </div>
  );
}

// ─── Employee Productivity ───────────────────────────────────
function EmployeeProductivityTab({ startDate, endDate }: { startDate?: string; endDate?: string }) {
  const [data, setData] = useState<EmployeeProductivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    api.get(`/reports/employee-productivity?startDate=${startDate || ''}&endDate=${endDate || ''}`)
      .then(res => setData(res.data))
      .finally(() => setIsLoading(false));
  }, [startDate, endDate]);

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  if (isLoading) return <div className="py-20 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Satış ve Kâr Performansı</CardTitle>
            <CardDescription className="text-xs">Personel bazlı toplam satış ve kâr dağılımı</CardDescription>
          </CardHeader>
          <CardContent className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} layout="vertical" margin={{ left: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#E2E8F0" />
                <XAxis type="number" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis dataKey="employee_name" type="category" fontSize={11} tickLine={false} axisLine={false} width={80} />
                <Tooltip
                  cursor={{ fill: 'var(--color-muted)', opacity: 0.4 }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  formatter={(v: unknown) => <Money amount={v as number} />}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '20px' }} />
                <Bar dataKey="totalSales" name="Toplam Satış" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20} />
                <Bar dataKey="totalProfit" name="Toplam Kâr" fill="#10b981" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Satış Dağılımı</CardTitle>
            <CardDescription className="text-xs">İşlem sayısına göre personel katkısı</CardDescription>
          </CardHeader>
          <CardContent className="h-[400px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="salesCount"
                  nameKey="employee_name"
                  label={({ name, percent }: any) => 
                    name ? `${name} ${(percent * 100).toFixed(0)}%` : ''
                  }
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/60 shadow-sm overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[600px]">
              <thead>
                <tr className="border-b border-border/40 text-muted-foreground text-left text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-medium">Personel</th>
                  <th className="px-6 py-4 font-medium text-right">İşlem Sayısı</th>
                  <th className="px-6 py-4 font-medium text-right">Toplam Satış</th>
                  <th className="px-6 py-4 font-medium text-right">Toplam Kâr</th>
                  <th className="px-6 py-4 font-medium text-right">Kazanılan Komisyon</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {data.map((row) => (
                  <tr key={row.employee_id}>
                    <td className="px-6 py-4 font-semibold">{row.employee_name}</td>
                    <td className="px-6 py-4 text-right">{row.salesCount}</td>
                    <td className="px-6 py-4 text-right font-medium text-primary">{<Money amount={row.totalSales} />}</td>
                    <td className="px-6 py-4 text-right font-medium text-success">{<Money amount={row.totalProfit} />}</td>
                    <td className="px-6 py-4 text-right font-bold text-amber-500">{<Money amount={row.commissionEarned} />}</td>
                  </tr>
                ))}
                {data.length === 0 && <tr><td colSpan={5} className="py-12 text-center text-muted-foreground">Veri bulunamadı</td></tr>}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Top Products (from /reports/top-products) ────────────────
// Response: { data: [{type, id, brand?, model?, name?, quantitySold}], meta }
function TopProductsTab({ startDate, endDate }: { startDate?: string; endDate?: string }) {
  const { data, meta, page, isLoading, goToPage, limit, changeLimit } = usePagination<TopProduct>('/reports/top-products', { startDate, endDate }, { initialLimit: 15 });

  const columns: ColumnDef<TopProduct>[] = [
    {
      key: 'rank',
      header: '#',
      headerClassName: 'w-12',
      render: (_, i) => (
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-xs font-bold">
          {(page - 1) * 15 + i + 1}
        </span>
      ),
    },
    {
      key: 'name',
      header: 'Ürün',
      render: (row) => (
        <div>
          <p className="font-semibold">
            {row.type === 'new' ? `${row.brand ?? ''} ${row.model ?? ''}`.trim() : (row.name ?? '—')}
          </p>
          {row.imei && <p className="text-xs font-mono text-muted-foreground">{row.imei}</p>}
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Tür',
      render: (row) => row.type === 'new'
        ? <span className="badge-indigo">Sıfır</span>
        : <span className="badge-amber">2. El</span>,
    },
    {
      key: 'quantitySold',
      header: 'Satış Adedi',
      render: (row) => <span className="font-bold text-lg">{row.quantitySold}</span>,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <DataTable
        columns={columns}
        data={data}
        isLoading={isLoading}
        emptyText="Satış verisi bulunamadı"
        emptyIcon={<TrendingUp className="h-8 w-8 text-muted-foreground/40" />}
        rowKey={(_, i) => i}
        tableId="reports_top_products"
        showIndex={false}
      />
      <PaginationBar page={page} totalPages={meta.totalPages} onPageChange={goToPage}  limit={limit} onLimitChange={changeLimit} />
    </div>
  );
}

// ─── Cash Flow (from /reports/cash-flow) ─────────────────────
// Response: { data: [{date, income, expense, net}], meta, summary }
function CashFlowTab({ startDate, endDate }: { startDate?: string; endDate?: string }) {
  const { data, meta, page, isLoading, goToPage, limit, changeLimit } = usePagination<CashFlowRecord>('/reports/cash-flow', { startDate, endDate }, { initialLimit: 15 });
  const [summary, setSummary] = useState<CashFlowSummary | null>(null);

  useEffect(() => {
    api.get(`/reports/cash-flow?limit=1${startDate ? `&startDate=${startDate}` : ''}${endDate ? `&endDate=${endDate}` : ''}`).then((r) => {
      if (r.data?.summary) setSummary(r.data.summary);
    }).catch(() => {});
  }, [startDate, endDate]);

  const columns: ColumnDef<CashFlowRecord>[] = [
    { key: 'date', header: 'Tarih', render: (row) => <span className="font-medium">{row.date}</span> },
    { key: 'income', header: 'Giriş', render: (row) => <span className="font-semibold text-success">{<Money amount={row.income ?? 0} />}</span> },
    { key: 'expense', header: 'Çıkış', render: (row) => <span className="font-semibold text-destructive">{<Money amount={row.expense ?? 0} />}</span> },
    {
      key: 'net',
      header: 'Net',
      render: (row) => {
        const net = Number(row.net ?? 0);
        return <span className={cn('font-bold', net >= 0 ? 'text-success' : 'text-destructive')}>{<Money amount={net} />}</span>;
      },
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Toplam Giriş', value: <Money amount={summary.totalIncome ?? 0} layout="vertical" />, color: 'text-success' },
            { label: 'Toplam Çıkış', value: <Money amount={summary.totalExpense ?? 0} layout="vertical" />, color: 'text-destructive' },
            { label: 'Net Akış', value: <Money amount={summary.netCashFlow ?? 0} layout="vertical" />, color: Number(summary.netCashFlow) >= 0 ? 'text-success' : 'text-destructive' },
          ].map((s) => (
            <Card key={s.label} className="border-border/60">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground font-medium mb-1">{s.label}</p>
                <div className={cn('text-xl font-bold tracking-tight', s.color)}>{s.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      <DataTable
        columns={columns}
        data={data}
        isLoading={isLoading}
        emptyText="Nakit akışı verisi bulunamadı"
        emptyIcon={<LineChart className="h-8 w-8 text-muted-foreground/40" />}
        rowKey={(_, i) => i}
        tableId="reports_cashflow"
        page={page}
        limit={limit}
      />
      <PaginationBar page={page} totalPages={meta.totalPages} onPageChange={goToPage}  limit={limit} onLimitChange={changeLimit} />
    </div>
  );
}

// ─── Stock Status (from /bulk-products) ───────────────────────
function StockReportTab() {
  const { data, meta, page, isLoading, goToPage, limit, changeLimit } = usePagination<import('@/lib/types').BulkProduct>('/bulk-products', {}, { initialLimit: 20 });

  const columns: ColumnDef<import('@/lib/types').BulkProduct>[] = [
    {
      key: 'product',
      header: 'Ürün',
      render: (row) => (
        <div>
          <p className="font-semibold">{row.brand} {row.model}</p>
          {row.barcode && <p className="text-xs text-muted-foreground font-mono">{row.barcode}</p>}
        </div>
      ),
    },
    {
      key: 'quantity',
      header: 'Stok',
      render: (row) => (
        <span className={cn('font-bold text-lg', row.quantity === 0 ? 'text-destructive' : row.quantity <= 2 ? 'text-warning' : 'text-foreground')}>
          {row.quantity}
        </span>
      ),
    },
    { key: 'purchase_price', header: 'Alış', render: (row) => <span className="text-sm text-muted-foreground">{<Money amount={row.purchase_price} />}</span> },
    { key: 'selling_price', header: 'Satış', render: (row) => <span className="font-semibold">{<Money amount={row.selling_price} />}</span> },
    {
      key: 'total_value',
      header: 'Stok Değeri',
      render: (row) => <span className="font-semibold text-primary">{<Money amount={Number(row.purchase_price) * row.quantity} />}</span>,
    },
    {
      key: 'status',
      header: 'Durum',
      render: (row) => {
        if (row.quantity === 0) return <span className="badge-rose">Tükendi</span>;
        if (row.quantity <= 2) return <span className="badge-amber">Kritik</span>;
        return <span className="badge-emerald">Normal</span>;
      },
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <DataTable
        columns={columns}
        data={data}
        isLoading={isLoading}
        emptyText="Stok verisi bulunamadı"
        emptyIcon={<Package className="h-8 w-8 text-muted-foreground/40" />}
        rowKey={(r) => r.id}
        tableId="reports_stock"
        page={page}
        limit={limit}
      />
      <PaginationBar page={page} totalPages={meta.totalPages} onPageChange={goToPage}  limit={limit} onLimitChange={changeLimit} />
    </div>
  );
}

// ─── Detailed Sales List (Phone-by-Phone Profit) ──────────────
function DetailedSalesTab({ startDate, endDate }: { startDate?: string; endDate?: string }) {
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [filters, setFilters] = useState<Record<string, string | number | undefined>>({
    search: '',
    imei: '',
    deviceCondition: 'all',
    supplierId: 'all',
    minBattery: '',
    maxBattery: '',
  });

  useEffect(() => {
    api.get('/suppliers?limit=1000').then(res => {
      if (res.data && Array.isArray(res.data.data)) {
        setSuppliers(res.data.data);
      } else if (Array.isArray(res.data)) {
        setSuppliers(res.data);
      }
    }).catch(() => {});
  }, []);

  const suppliersOptions: FilterOption[] = useMemo(() => {
    return suppliers.map((s: any) => ({
      value: String(s.id),
      label: s.name,
    }));
  }, [suppliers]);

  const { data: sales, meta, page, isLoading, goToPage, limit, changeLimit, stats } = 
    usePagination<any, { totalSold: number; totalProfit: number }>('/sales', { 
      type: 'device',
      startDate,
      endDate,
      search: filters.search || undefined,
      imei: filters.imei || undefined,
      deviceCondition: filters.deviceCondition === 'all' ? undefined : filters.deviceCondition,
      supplierId: filters.supplierId === 'all' ? undefined : filters.supplierId,
      minBattery: filters.minBattery || undefined,
      maxBattery: filters.maxBattery || undefined,
    }, { initialLimit: 15 });

  // Flatten sales into individual items for "Phone-by-Phone" view
  const items = useMemo(() => {
    if (!sales || !Array.isArray(sales)) return [];
    
    return sales.flatMap((sale: any) => {
      return (sale.items || [])
        .filter((it: any) => !!it.singleDevice) // Sadece tekil cihazları (telefonları) göster
        .map((it: any) => {
          const purchase = it.singleDevice?.purchaseItems?.[0]?.purchase;
          
          const purchasePrice = Number(it.singleDevice?.purchase_price ?? 0);
          const salePrice = Number(it.unit_price || 0);
          const profit = salePrice - purchasePrice;
          
          let sourceName = 'Bilinmiyor';
          let sourceLink = '';
          if (purchase) {
            if (purchase.supplier) {
              sourceName = purchase.supplier.name;
              sourceLink = `/suppliers/${purchase.supplier.id}`;
            } else if (purchase.customer) {
              sourceName = `${purchase.customer.name} (Müşteri)`;
              sourceLink = `/customers/${purchase.customer.id}`;
            }
          }

          return {
            id: `${sale.id}-${it.id}`,
            deviceId: it.singleDevice?.id,
            date: sale.created_at,
            customer: sale.customer?.name || 'Genel Müşteri',
            productName: it.singleDevice?.name || 'Bilinmeyen',
            imei: it.singleDevice?.imei || '-',
            purchasePrice,
            salePrice,
            profit,
            sourceName,
            sourceLink,
            quantity: it.quantity || 1
          };
        });
    });
  }, [sales]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.search) count++;
    if (filters.imei) count++;
    if (filters.deviceCondition && filters.deviceCondition !== 'all') count++;
    if (filters.supplierId && filters.supplierId !== 'all') count++;
    if (filters.minBattery) count++;
    if (filters.maxBattery) count++;
    return count;
  }, [filters]);

  const columns: ColumnDef<any>[] = [
    {
      key: 'date',
      header: 'Tarih',
      render: (row) => (
        <span className="text-xs font-medium">
          {row.date ? format(new Date(row.date), 'dd.MM.yyyy HH:mm') : '—'}
        </span>
      )
    },
    {
      key: 'product',
      header: 'Cihaz Bilgisi',
      render: (row) => (
        <div className="flex flex-col">
          <Link 
            href={`/devices/${row.deviceId}`} 
            className="font-bold text-sm hover:text-primary transition-colors hover:underline underline-offset-2 decoration-primary/30"
          >
            {row.productName}
          </Link>
          {row.imei !== '-' && <span className="text-[10px] font-mono text-muted-foreground">IMEI: {row.imei}</span>}
        </div>
      )
    },
    {
      key: 'source',
      header: 'Tedarikçi / Kaynak',
      render: (row) => {
        if (row.sourceLink) {
          return (
            <Link 
              href={row.sourceLink}
              className="text-xs font-semibold text-muted-foreground hover:text-primary transition-colors hover:underline underline-offset-2 decoration-primary/30"
            >
              {row.sourceName}
            </Link>
          );
        }
        return <span className="text-xs text-muted-foreground">{row.sourceName}</span>;
      }
    },
    {
      key: 'customer',
      header: 'Alıcı Müşteri',
      render: (row) => <span className="text-xs font-medium">{row.customer}</span>
    },
    {
      key: 'purchasePrice',
      header: 'Alım Fiyatı',
      headerClassName: 'text-right',
      className: 'text-right',
      render: (row) => <span className="text-sm text-muted-foreground line-through decoration-rose-500/20"><Money amount={row.purchasePrice} /></span>
    },
    {
      key: 'salePrice',
      header: 'Satış Fiyatı',
      headerClassName: 'text-right',
      className: 'text-right',
      render: (row) => <span className="text-sm font-bold text-primary"><Money amount={row.salePrice} /></span>
    },
    {
      key: 'profit',
      header: 'Kâr',
      headerClassName: 'text-right',
      className: 'text-right',
      render: (row) => (
        <span className={cn("text-base font-black", row.profit >= 0 ? "text-success" : "text-destructive")}>
          <Money amount={row.profit * row.quantity} />
        </span>
      )
    }
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-primary/5 border-primary/20 shadow-sm overflow-hidden group hover:border-primary/40 transition-all">
          <CardContent className="p-4 text-center">
            <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-1">Toplam Satılan Cihaz</p>
            <div className="text-xl sm:text-2xl font-black text-primary">{isLoading ? '...' : `${stats?.totalSold ?? 0} Adet`}</div>
          </CardContent>
        </Card>
        <Card className="bg-success/5 border-success/20 shadow-sm overflow-hidden group hover:border-success/40 transition-all">
          <CardContent className="p-4 text-center">
            <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-1">Cihaz Satış Kârı</p>
            <div className="text-xl sm:text-2xl font-black text-success">
              {isLoading ? '...' : <Money amount={stats?.totalProfit ?? 0} />}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Bar */}
      <InventoryFilterBar
        search={filters.search as string}
        onSearch={(v) => setFilters(p => ({ ...p, search: v || undefined }))}
        imei={filters.imei as string}
        onImei={(v) => setFilters(p => ({ ...p, imei: v || undefined }))}
        condition={filters.deviceCondition as string}
        onCondition={(v) => setFilters(p => ({ ...p, deviceCondition: v || undefined }))}
        supplierId={filters.supplierId as string}
        onSupplierId={(v) => setFilters(p => ({ ...p, supplierId: v || undefined }))}
        suppliers={suppliersOptions}
        minBattery={filters.minBattery as string}
        onMinBattery={(v) => setFilters(p => ({ ...p, minBattery: v || undefined }))}
        maxBattery={filters.maxBattery as string}
        onMaxBattery={(v) => setFilters(p => ({ ...p, maxBattery: v || undefined }))}
        hideStatus={true}
        activeFilterCount={activeFilterCount}
        onReset={() => setFilters({
          search: '',
          imei: '',
          deviceCondition: 'all',
          supplierId: 'all',
          minBattery: '',
          maxBattery: '',
        })}
      />

      {/* Results Table */}
      <Card className="border-border/60 overflow-hidden shadow-md">
        <DataTable
          columns={columns}
          data={items}
          isLoading={isLoading}
          emptyText="Seçilen kriterlere uygun satılmış telefon bulunamadı."
          emptyIcon={<ShoppingCart className="h-10 w-10 text-muted-foreground/20" />}
          rowKey={(r) => r.id}
          tableId="detailed_phone_sales"
        />
      </Card>

      <div className="flex items-center justify-between bg-muted/30 p-4 rounded-xl border border-border/40">
        <div className="text-sm text-muted-foreground">
          Toplam <strong>{meta.total}</strong> satış işlemi listeleniyor.
        </div>
        <PaginationBar 
          page={page} 
          totalPages={meta.totalPages} 
          onPageChange={goToPage} 
          limit={limit} 
          onLimitChange={changeLimit} 
        />
      </div>
    </div>
  );
}
