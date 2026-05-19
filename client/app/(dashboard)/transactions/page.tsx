'use client';

import Link from 'next/link';
import { Money } from '@/components/ui/money';
import { useState, useEffect } from 'react';
import {
  ArrowRightLeft,
  ShoppingBag,
  ShoppingCart,
  RotateCcw,
  RefreshCcw,
  Eye,
  Calendar,
  User,
  Package,
  AlertCircle,
  CheckCircle2,
  Loader2,
  X,
  ChevronRight,
  Truck,
  Plus,
  Smartphone,
  Edit2,
  Check,
  Search,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PaginationBar } from '@/components/ui/pagination';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { usePagination } from '@/hooks/usePagination';
import { useRole } from '@/hooks/useRole';
import api from '@/lib/axios';
import { Sale, Purchase, Return, Trade, SupplierReturn, SaleItem, PurchaseItem, ReturnItem, SupplierReturnItem, SingleDevice } from '@/lib/types';
import { cn } from '@/lib/utils';
import CreateSupplierReturnModal from '@/components/supplier-return/CreateSupplierReturnModal';



export function ItemStatusBadge({ status, returnedQty, totalQty }: { status: string; returnedQty: number; totalQty: number }) {
  if (status === 'NORMAL') return null;
  if (status === 'RETURNED') {
    return (
      <Badge variant="destructive" className="ml-2 bg-red-500/10 text-red-500 border-red-500/20 text-[10px] h-4 px-1.5">
        İade Edildi
      </Badge>
    );
  }
  if (status === 'PARTIALLY_RETURNED') {
    return (
      <Badge variant="secondary" className="ml-2 bg-amber-500/10 text-amber-500 border-amber-500/20 text-[10px] h-4 px-1.5">
        {returnedQty}/{totalQty} İade
      </Badge>
    );
  }
  return null;
}

export function TransactionStatusBadge({ status }: { status: string }) {
  const cls: Record<string, string> = {
    COMPLETED: 'badge-emerald',
    RETURNED: 'badge-rose',
    PARTIALLY_RETURNED: 'badge-amber',
    CANCELLED: 'bg-slate-500/10 text-slate-500 border-slate-500/20 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border',
  };
  const lbl: Record<string, string> = {
    COMPLETED: 'Tamamlandı',
    RETURNED: 'İade Edildi',
    PARTIALLY_RETURNED: 'Kısmi İade',
    CANCELLED: 'İptal Edildi',
  };
  return <span className={cls[status] ?? 'badge-slate'}>{lbl[status] ?? status}</span>;
}
function dateStr(d: string) {
  return new Date(d).toLocaleDateString('tr-TR', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

function renderProducts(items: (import('@/lib/types').SaleItem | import('@/lib/types').PurchaseItem | import('@/lib/types').ReturnItem | import('@/lib/types').SupplierReturnItem)[] | undefined) {
  if (!items || items.length === 0) return <span className="text-muted-foreground">—</span>;

  const first = items[0];
  const name = 'bulkProduct' in first && first.bulkProduct
    ? `${first.bulkProduct.brand} ${first.bulkProduct.model}`
    : 'singleDevice' in first && first.singleDevice?.name ? first.singleDevice.name : '—';

  const href = 'bulkProduct' in first && first.bulkProduct
    ? `/devices?search=${first.bulkProduct.barcode}`
    : ('singleDevice' in first && first.singleDevice && first.singleDevice.id)
      ? `/devices/${first.singleDevice.id}`
      : null;

  const content = items.length > 1 ? (
    <div className="flex flex-col">
      <span className="text-sm font-medium truncate max-w-[180px]">{name}</span>
      <span className="text-[10px] text-muted-foreground">ve {items.length - 1} ürün daha</span>
    </div>
  ) : (
    <span className="text-sm font-medium truncate max-w-[180px] block">{name}</span>
  );

  if (href) {
    return (
      <Link href={href} className="hover:text-primary transition-colors cursor-pointer">
        {content}
      </Link>
    );
  }

  return content;
}

export default function TransactionsPage() {
  const [employees, setEmployees] = useState<{ id: number; name: string }[]>([]);
  const [customers, setCustomers] = useState<{ id: number; name: string }[]>([]);
  const [suppliers, setSuppliers] = useState<{ id: number; name: string }[]>([]);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const [empRes, custRes, supRes] = await Promise.all([
          api.get<{ data: { id: number; name: string }[] }>('/employees'),
          api.get<{ data: { id: number; name: string }[] }>('/customers?limit=1000'),
          api.get<{ data: { id: number; name: string }[] }>('/suppliers?limit=1000'),
        ]);
        setEmployees(empRes.data.data || []);
        setCustomers(custRes.data.data || []);
        setSuppliers(supRes.data.data || []);
      } catch (e: unknown) {
        console.error('Filtre seçenekleri yüklenemedi:', e);
      }
    };
    fetchOptions();
  }, []);

  const employeeOptions = employees.map((e) => ({ value: String(e.id), label: e.name }));
  const customerOptions = customers.map((c) => ({ value: String(c.id), label: c.name }));
  const supplierOptions = suppliers.map((s) => ({ value: String(s.id), label: s.name }));

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">İşlemler</h1>
          <p className="page-description">Satış, alım, iade ve takas geçmişi</p>
        </div>
      </div>

      <Tabs defaultValue="sales">
        <TabsList className="flex w-full overflow-x-auto justify-start md:grid md:grid-cols-5 max-w-4xl gap-2 h-auto p-1 bg-muted/20 border border-border/40 scrollbar-hide">
          <TabsTrigger value="sales" className="gap-1.5 whitespace-nowrap min-w-[120px] md:min-w-0"><ShoppingCart className="h-3.5 w-3.5" />Satışlar</TabsTrigger>
          <TabsTrigger value="purchases" className="gap-1.5 whitespace-nowrap min-w-[120px] md:min-w-0"><ShoppingBag className="h-3.5 w-3.5" />Alımlar</TabsTrigger>
          <TabsTrigger value="returns" className="gap-1.5 whitespace-nowrap min-w-[120px] md:min-w-0"><RotateCcw className="h-3.5 w-3.5" />İadeler</TabsTrigger>
          <TabsTrigger value="supplier-returns" className="gap-1.5 whitespace-nowrap min-w-[160px] md:min-w-0"><Truck className="h-3.5 w-3.5" />Tedarikçi İadeleri</TabsTrigger>
          <TabsTrigger value="trades" className="gap-1.5 whitespace-nowrap min-w-[120px] md:min-w-0"><ArrowRightLeft className="h-3.5 w-3.5" />Takaslar</TabsTrigger>

        </TabsList>

        <TabsContent value="sales"><SalesTab employees={employeeOptions} customers={customerOptions} /></TabsContent>
        <TabsContent value="purchases"><PurchasesTab employees={employeeOptions} customers={customerOptions} suppliers={supplierOptions} /></TabsContent>
        <TabsContent value="returns"><ReturnsTab employees={employeeOptions} customers={customerOptions} /></TabsContent>
        <TabsContent value="supplier-returns"><SupplierReturnsTab employees={employeeOptions} suppliers={supplierOptions} /></TabsContent>
        <TabsContent value="trades"><TradesTab employees={employeeOptions} customers={customerOptions} /></TabsContent>

      </Tabs>
    </div>
  );
}

import { FilterBar, FilterBarOption } from '@/components/ui/filter-bar';

// ═══ SALES ════════════════════════════════════════════════════
function SalesTab({ employees, customers }: { employees: FilterBarOption[]; customers: FilterBarOption[] }) {
  const [selected, setSelected] = useState<Sale | null>(null);
  const [returnSale, setReturnSale] = useState<Sale | null>(null);
  const { isAdmin, isManager } = useRole();
  const [filters, setFilters] = useState<Record<string, string | number | undefined>>({});

  const { data, meta, page, isLoading, goToPage, refetch, limit, changeLimit } = usePagination<Sale>('/sales', filters, { initialLimit: 15 });

  const activeFilterCount = Object.values(filters).filter(v => v !== undefined && v !== '' && v !== 'all').length;

  const columns: ColumnDef<Sale>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => <span className="text-sm text-muted-foreground">{dateStr(row.created_at)}</span>,
    },
    {
      key: 'customer',
      header: 'Müşteri',
      render: (row) => row.customer ? (
        <Link href={`/customers/${row.customer_id}`} className="text-sm font-medium hover:text-primary transition-colors">
          {row.customer.name}
        </Link>
      ) : <span className="text-muted-foreground text-sm">Anonim</span>,
    },
    {
      key: 'products',
      header: 'Ürünler',
      render: (row) => renderProducts(row.items),
    },
    {
      key: 'employee',
      header: 'Personel',
      render: (row) => row.employee ? (
        <Link href={`/employees/${row.employee_id}`} className="text-sm font-medium hover:text-primary transition-colors">
          {row.employee.name}
        </Link>
      ) : <span className="text-sm text-muted-foreground">—</span>,
    },
    {
      key: 'total_amount',
      header: 'Tutar',
      render: (row) => (
        <span className="font-semibold">
          <Money 
            amount={row.paid_amount_usd && Number(row.paid_amount_usd) > 0 ? row.paid_amount_usd : row.total_amount} 
            currency={row.paid_amount_usd && Number(row.paid_amount_usd) > 0 ? 'USD' : 'TL'}
            specificRate={row.usd_rate} 
          />
        </span>
      ),
    },
    {
      key: 'profit',
      header: 'Kâr',
      render: (row) => <span className="font-semibold text-success"><Money amount={row.profit} specificRate={row.usd_rate} /></span>,
    },
    {
      key: 'commission',
      header: 'Komisyon',
      render: (row) => {
        const commAmount = row.commissions?.reduce((sum, c) => sum + Number(c.amount), 0) || 0;
        return commAmount > 0
          ? <span className="badge-indigo"><Money amount={commAmount} specificRate={row.usd_rate} /></span>
          : <span className="text-muted-foreground text-sm">—</span>;
      },
    },
    {
      key: 'usd_rate',
      header: 'Kur',
      render: (row) => <span className="text-xs font-mono text-muted-foreground">{(Number(row.usd_rate) || 0).toFixed(2)}</span>,
    },
    {
      key: 'status',
      header: 'Durum',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <TransactionStatusBadge status={row.status} />
          {row.trade_id && (
            <span className="badge-indigo bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 text-[10px] px-1.5 py-0.5 font-semibold">Takas</span>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'İşlemler',
      headerClassName: 'w-20',
      render: (row) => (
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" title="İncele" onClick={() => setSelected(row)}>
            <Eye className="h-3.5 w-3.5" />
          </Button>
          {(isAdmin || isManager) && (
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 p-0 text-destructive"
              title={row.trade_id ? "Takaslı satışlar iade edilemez" : "İade Et"}
              onClick={() => setReturnSale(row)}
              disabled={row.status === 'RETURNED' || !!row.trade_id}
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4 mt-4">
      <FilterBar
        search={filters.search as string}
        onSearch={(v) => setFilters((p) => ({ ...p, search: v }))}
        searchPlaceholder="Müşteri veya personel ara..."
        imei={filters.imei as string}
        onImei={(v) => setFilters((p) => ({ ...p, imei: v }))}
        selectLabel="Personel"
        selectValue={filters.employeeId !== undefined ? String(filters.employeeId) : undefined}
        onSelect={(v) => setFilters((p) => ({ ...p, employeeId: v === 'all' ? undefined : v }))}
        selectOptions={employees}
        select2Label="Müşteri"
        select2Value={filters.customerId !== undefined ? String(filters.customerId) : undefined}
        onSelect2={(v) => setFilters((p) => ({ ...p, customerId: v === 'all' ? undefined : v }))}
        select2Options={customers}
        startDate={filters.startDate as string}
        onStartDate={(v) => setFilters((p) => ({ ...p, startDate: v }))}
        endDate={filters.endDate as string}
        onEndDate={(v) => setFilters((p) => ({ ...p, endDate: v }))}
        minAmount={filters.minAmount as string}
        onMinAmount={(v) => setFilters((p) => ({ ...p, minAmount: v }))}
        maxAmount={filters.maxAmount as string}
        onMaxAmount={(v) => setFilters((p) => ({ ...p, maxAmount: v }))}
        activeFilterCount={activeFilterCount}
        onReset={() => setFilters({})}
        actionButton={(isAdmin || isManager) && (
          <Button onClick={() => setReturnSale({} as any)} className="h-9 gap-2 rounded-xl bg-destructive hover:bg-destructive/90 text-white shadow-sm">
            <RotateCcw className="h-3.5 w-3.5" />
            İade Oluştur
          </Button>
        )}
      />

      <DataTable
        columns={columns}
        data={data}
        isLoading={isLoading}
        emptyText="Satış bulunamadı"
        emptyIcon={<ShoppingCart className="h-12 w-12 text-muted-foreground/30" />}
        rowKey={(r) => r.id}
        tableId="transactions_sales"
        page={page}
        limit={limit}
      />
      <PaginationBar page={page} totalPages={meta.totalPages} onPageChange={goToPage} limit={limit} onLimitChange={changeLimit} />

      {selected && (
        <SaleDetailModal
          sale={selected}
          onClose={() => setSelected(null)}
          onUpdate={() => refetch()}
          onReturn={(s) => {
            setSelected(null);
            setReturnSale(s);
          }}
        />
      )}

      {returnSale && (
        <CreateReturnModal
          initialSale={returnSale}
          onClose={() => setReturnSale(null)}
          onSuccess={() => {
            setReturnSale(null);
            refetch();
          }}
        />
      )}
    </div>
  );
}

// ═══ PURCHASES ════════════════════════════════════════════════
function PurchasesTab({ employees, customers, suppliers }: { employees: FilterBarOption[]; customers: FilterBarOption[]; suppliers: FilterBarOption[] }) {
  const [selected, setSelected] = useState<Purchase | null>(null);
  const [returnPurchase, setReturnPurchase] = useState<Purchase | null>(null);
  const [filters, setFilters] = useState<Record<string, string | number | undefined>>({});
  const { data, meta, page, isLoading, goToPage, refetch, limit, changeLimit } = usePagination<Purchase>('/purchases', filters, { initialLimit: 15 });

  const activeFilterCount = Object.values(filters).filter(v => v !== undefined && v !== '' && v !== 'all').length;

  const columns: ColumnDef<Purchase>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => <span className="text-sm text-muted-foreground">{dateStr(row.created_at)}</span>,
    },
    {
      key: 'source',
      header: 'Kaynak',
      render: (row) => (
        <span className="text-sm">
          {row.supplier ? (
            <Link href={`/suppliers/${row.supplier_id}`} className="badge-indigo hover:bg-primary hover:text-primary-foreground transition-all">
              {row.supplier.name}
            </Link>
          ) : row.customer ? (
            <Link href={`/customers/${row.customer_id}`} className="badge-amber hover:bg-warning hover:text-warning-foreground transition-all">
              {row.customer.name}
            </Link>
          ) : <span className="text-muted-foreground">—</span>}
        </span>
      ),
    },
    {
      key: 'products',
      header: 'Ürünler',
      render: (row) => renderProducts(row.items),
    },
    {
      key: 'total_amount',
      header: 'Tutar',
      render: (row) => <span className="font-semibold"><Money amount={row.total_amount} specificRate={row.usd_rate} /></span>,
    },
    {
      key: 'paid_amount',
      header: 'Ödendi',
      render: (row) => (
        <span className="font-semibold text-success">
          <Money 
            amount={row.paid_amount_usd && Number(row.paid_amount_usd) > 0 ? row.paid_amount_usd : row.paid_amount} 
            currency={row.paid_amount_usd && Number(row.paid_amount_usd) > 0 ? 'USD' : 'TL'}
            specificRate={row.usd_rate} 
          />
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Durum',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <TransactionStatusBadge status={row.status} />
          {row.trade_id && (
            <span className="badge-indigo bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[10px] px-1.5 py-0.5 font-semibold">Takas Alımı</span>
          )}
        </div>
      ),
    },
    {
      key: 'remaining',
      header: 'Kalan',
      render: (row) => {
        const r = Number(row.total_amount) - Number(row.paid_amount);
        return r > 0 ? <span className="badge-rose"><Money amount={r} specificRate={row.usd_rate} /></span> : <span className="text-muted-foreground text-sm">—</span>;
      },
    },
    {
      key: 'usd_rate',
      header: 'Kur',
      render: (row) => <span className="text-xs font-mono text-muted-foreground">{(Number(row.usd_rate) || 0).toFixed(2)}</span>,
    },
    {
      key: 'employee',
      header: 'Personel',
      render: (row) => row.employee ? (
        <Link href={`/employees/${row.employee_id}`} className="text-sm font-medium hover:text-primary transition-colors">
          {row.employee.name}
        </Link>
      ) : <span className="text-sm text-muted-foreground">—</span>,
    },
    {
      key: 'view',
      header: 'İşlemler',
      headerClassName: 'w-20',
      render: (row) => (
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setSelected(row)}>
            <Eye className="h-3.5 w-3.5" />
          </Button>
          {(row.supplier_id) && (
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
              title={row.trade_id ? "Takaslı alımlar iade edilemez" : "İade Et"}
              onClick={() => setReturnPurchase(row)}
              disabled={row.status === 'RETURNED' || !!row.trade_id}
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4 mt-4">
      <FilterBar
        search={filters.search as string}
        onSearch={(v) => setFilters((p) => ({ ...p, search: v }))}
        searchPlaceholder="Tedarikçi, müşteri veya personel ara..."
        imei={filters.imei as string}
        onImei={(v) => setFilters((p) => ({ ...p, imei: v }))}
        selectLabel="Tedarikçi"
        selectValue={filters.supplierId !== undefined ? String(filters.supplierId) : undefined}
        onSelect={(v) => setFilters((p) => ({ ...p, supplierId: v === 'all' ? undefined : v }))}
        selectOptions={suppliers}
        select2Label="Personel"
        select2Value={filters.employeeId !== undefined ? String(filters.employeeId) : undefined}
        onSelect2={(v) => setFilters((p) => ({ ...p, employeeId: v === 'all' ? undefined : v }))}
        select2Options={employees}
        startDate={filters.startDate as string}
        onStartDate={(v) => setFilters((p) => ({ ...p, startDate: v }))}
        endDate={filters.endDate as string}
        onEndDate={(v) => setFilters((p) => ({ ...p, endDate: v }))}
        minAmount={filters.minAmount as string}
        onMinAmount={(v) => setFilters((p) => ({ ...p, minAmount: v }))}
        maxAmount={filters.maxAmount as string}
        onMaxAmount={(v) => setFilters((p) => ({ ...p, maxAmount: v }))}
        activeFilterCount={activeFilterCount}
        onReset={() => setFilters({})}
      />

      <DataTable
        columns={columns}
        data={data}
        isLoading={isLoading}
        emptyText="Alım bulunamadı"
        emptyIcon={<ShoppingBag className="h-12 w-12 text-muted-foreground/30" />}
        rowKey={(r) => r.id}
        tableId="transactions_purchases"
        page={page}
        limit={limit}
      />
      <PaginationBar page={page} totalPages={meta.totalPages} onPageChange={goToPage} limit={limit} onLimitChange={changeLimit} />

      {selected && (
        <PurchaseDetailModal
          purchase={selected}
          onClose={() => setSelected(null)}
          onUpdate={() => refetch()}
        />
      )}

      {returnPurchase && (
        <CreateSupplierReturnModal
          initialPurchase={returnPurchase}
          onClose={() => setReturnPurchase(null)}
          onSuccess={() => {
            setReturnPurchase(null);
            refetch();
          }}
        />
      )}
    </div>
  );
}

// ═══ RETURNS ══════════════════════════════════════════════════
function ReturnsTab({ employees, customers }: { employees: FilterBarOption[]; customers: FilterBarOption[] }) {
  const { isAdmin, isManager } = useRole();
  const canCreate = isAdmin || isManager;
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selected, setSelected] = useState<Return | null>(null);
  const [filters, setFilters] = useState<Record<string, string | number | undefined>>({});
  const { data, meta, page, isLoading, goToPage, refetch, limit, changeLimit } = usePagination<Return>('/returns', filters, { initialLimit: 15 });

  const activeFilterCount = Object.values(filters).filter(v => v !== undefined && v !== '' && v !== 'all').length;

  const columns: ColumnDef<Return>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => <span className="text-sm text-muted-foreground">{dateStr(row.created_at)}</span>,
    },
    {
      key: 'sale',
      header: 'Satış',
      render: (row) => <span className="font-mono text-sm">#{row.sale_id}</span>,
    },
    {
      key: 'customer',
      header: 'Müşteri',
      render: (row) => row.customer ? (
        <Link href={`/customers/${row.customer_id}`} className="text-sm font-medium hover:text-primary transition-colors">
          {row.customer.name}
        </Link>
      ) : <span className="text-sm text-muted-foreground">—</span>,
    },
    {
      key: 'products',
      header: 'Ürünler',
      render: (row) => renderProducts(row.items),
    },
    {
      key: 'total_amount',
      header: 'İade Tutarı',
      render: (row) => <span className="font-semibold text-destructive"><Money amount={row.total_amount} specificRate={row.usd_rate} /></span>,
    },
    {
      key: 'refund_amount',
      header: 'Nakit İade',
      render: (row) => Number(row.refund_amount) > 0
        ? <span className="badge-rose"><Money amount={row.refund_amount} specificRate={row.usd_rate} /></span>
        : <span className="text-muted-foreground text-sm">—</span>,
    },

    {
      key: 'usd_rate',
      header: 'Kur',
      render: (row) => <span className="text-xs font-mono text-muted-foreground">{(Number(row.usd_rate) || 0).toFixed(2)}</span>,
    },
    {
      key: 'employee',
      header: 'Personel',
      render: (row) => row.employee ? (
        <Link href={`/employees/${row.employee_id}`} className="text-sm font-medium hover:text-primary transition-colors">
          {row.employee.name}
        </Link>
      ) : <span className="text-sm text-muted-foreground">—</span>,
    },
    {
      key: 'status',
      header: 'Durum',
      render: (row) => <TransactionStatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'İşlemler',
      headerClassName: 'w-10',
      render: (row) => (
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" title="İncele" onClick={() => setSelected(row)}>
            <Eye className="h-3.5 w-3.5" />
          </Button>
          {(isAdmin || isManager) && row.status !== 'CANCELLED' && (
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 p-0 text-destructive"
              title="İptal Et"
              onClick={async () => {
                if (confirm('Bu iadeyi iptal etmek istediğinize emin misiniz?')) {
                  try {
                    await api.patch(`/returns/${row.id}/cancel`);
                    toast.success('İade başarıyla iptal edildi');
                    refetch();
                  } catch (e: unknown) {
                    const errorMsg = e as { response?: { data?: { message?: string } } };
                    toast.error(errorMsg?.response?.data?.message || 'İptal başarısız');
                  }
                }
              }}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      ),
    },
  ];


  return (
    <div className="flex flex-col gap-4 mt-4">
      <FilterBar
        search={filters.search as string}
        onSearch={(v) => setFilters((p) => ({ ...p, search: v }))}
        searchPlaceholder="Müşteri veya personel ara..."
        imei={filters.imei as string}
        onImei={(v) => setFilters((p) => ({ ...p, imei: v }))}
        selectLabel="Müşteri"
        selectValue={filters.customerId !== undefined ? String(filters.customerId) : undefined}
        onSelect={(v) => setFilters((p) => ({ ...p, customerId: v === 'all' ? undefined : v }))}
        selectOptions={customers}
        select2Label="Personel"
        select2Value={filters.employeeId !== undefined ? String(filters.employeeId) : undefined}
        onSelect2={(v) => setFilters((p) => ({ ...p, employeeId: v === 'all' ? undefined : v }))}
        select2Options={employees}
        startDate={filters.startDate as string}
        onStartDate={(v) => setFilters((p) => ({ ...p, startDate: v }))}
        endDate={filters.endDate as string}
        onEndDate={(v) => setFilters((p) => ({ ...p, endDate: v }))}
        minAmount={filters.minAmount as string}
        onMinAmount={(v) => setFilters((p) => ({ ...p, minAmount: v }))}
        maxAmount={filters.maxAmount as string}
        onMaxAmount={(v) => setFilters((p) => ({ ...p, maxAmount: v }))}
        activeFilterCount={activeFilterCount}
        onReset={() => setFilters({})}
        actionButton={canCreate && (
          <Button className="h-9 gap-2 rounded-xl bg-primary text-primary-foreground shadow-sm" onClick={() => setShowCreateModal(true)}>
            <RotateCcw className="h-3.5 w-3.5" />
            İade Oluştur
          </Button>
        )}
      />
      <DataTable
        columns={columns}
        data={data}
        isLoading={isLoading}
        emptyText="İade bulunamadı"
        emptyIcon={<RotateCcw className="h-12 w-12 text-muted-foreground/30" />}
        rowKey={(r) => r.id}
        tableId="transactions_returns"
        page={page}
        limit={limit}
      />
      <PaginationBar page={page} totalPages={meta.totalPages} onPageChange={goToPage} limit={limit} onLimitChange={changeLimit} />

      {showCreateModal && (
        <CreateReturnModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => { refetch(); setShowCreateModal(false); }}
        />
      )}

      {selected && (
        <ReturnDetailModal
          data={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

// ═══ TRADES ═══════════════════════════════════════════════════
function TradesTab({ employees, customers }: { employees: FilterBarOption[]; customers: FilterBarOption[] }) {
  const { isAdmin, isManager } = useRole();
  const [selected, setSelected] = useState<Trade | null>(null);
  const [filters, setFilters] = useState<Record<string, string | number | undefined>>({});
  const { data, meta, page, isLoading, goToPage, limit, changeLimit, refetch } = usePagination<Trade>('/trades', filters, { initialLimit: 15 });

  const activeFilterCount = Object.values(filters).filter(v => v !== undefined && v !== '' && v !== 'all').length;

  const columns: ColumnDef<Trade>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => <span className="text-sm text-muted-foreground">{dateStr(row.created_at)}</span>,
    },
    {
      key: 'customer',
      header: 'Müşteri',
      render: (row) => row.customer ? (
        <Link href={`/customers/${row.customer_id}`} className="text-sm font-medium hover:text-primary transition-colors">
          {row.customer.name}
        </Link>
      ) : <span className="text-sm text-muted-foreground">—</span>,
    },
    {
      key: 'products',
      header: 'Ürünler',
      render: (row) => renderProducts(row.sale?.items ?? []),
    },
    {
      key: 'trade_in_value',
      header: 'Takas Bedeli',
      render: (row) => <span className="font-semibold text-warning"><Money amount={row.trade_in_value} specificRate={row.usd_rate} /></span>,
    },
    {
      key: 'sale_total',
      header: 'Satış Tutarı',
      render: (row) => <span className="font-semibold text-success"><Money amount={row.sale_total} specificRate={row.usd_rate} /></span>,
    },
    {
      key: 'remaining_amount',
      header: 'Net Fark',
      render: (row) => {
        const diff = Number(row.remaining_amount);
        return diff > 0
          ? <span className="badge-amber">+<Money amount={diff} specificRate={row.usd_rate} /></span>
          : diff < 0
            ? <span className="badge-rose"><Money amount={diff} specificRate={row.usd_rate} /></span>
            : <span className="badge-slate">Eşit</span>;
      },
    },
    {
      key: 'paid_amount',
      header: 'Ödenen',
      render: (row) => <span className="font-semibold"><Money amount={row.paid_amount} specificRate={row.usd_rate} /></span>,
    },
    {
      key: 'usd_rate',
      header: 'Kur',
      render: (row) => <span className="text-xs font-mono text-muted-foreground">{(Number(row.usd_rate) || 0).toFixed(2)}</span>,
    },
    {
      key: 'employee',
      header: 'Personel',
      render: (row) => row.employee ? (
        <Link href={`/employees/${row.employee_id}`} className="text-sm font-medium hover:text-primary transition-colors">
          {row.employee.name}
        </Link>
      ) : <span className="text-sm text-muted-foreground">—</span>,
    },
    {
      key: 'status',
      header: 'Durum',
      render: (row) => <TransactionStatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'İşlemler',
      headerClassName: 'w-10',
      render: (row) => (
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" title="İncele" onClick={() => setSelected(row)}>
            <Eye className="h-3.5 w-3.5" />
          </Button>
          {(isAdmin || isManager) && row.status !== 'CANCELLED' && (
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 p-0 text-destructive"
              title="İptal Et"
              onClick={async () => {
                if (confirm('Bu takas işlemini iptal etmek istediğinize emin misiniz?')) {
                  try {
                    await api.patch(`/trades/${row.id}/cancel`);
                    toast.success('Takas işlemi başarıyla iptal edildi');
                    refetch();
                  } catch (e: unknown) {
                    const errorMsg = e as { response?: { data?: { message?: string } } };
                    toast.error(errorMsg?.response?.data?.message || 'İptal başarısız');
                  }
                }
              }}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      ),
    },
  ];


  return (
    <div className="flex flex-col gap-4 mt-4">
      <FilterBar
        search={filters.search as string}
        onSearch={(v) => setFilters((p: any) => ({ ...p, search: v }))}
        searchPlaceholder="Müşteri veya personel ara..."
        imei={filters.imei as string}
        onImei={(v) => setFilters((p: any) => ({ ...p, imei: v }))}
        selectLabel="Müşteri"
        selectValue={filters.customerId !== undefined ? String(filters.customerId) : undefined}
        onSelect={(v) => setFilters((p: any) => ({ ...p, customerId: v === 'all' ? undefined : v }))}
        selectOptions={customers}
        select2Label="Personel"
        select2Value={filters.employeeId !== undefined ? String(filters.employeeId) : undefined}
        onSelect2={(v) => setFilters((p: any) => ({ ...p, employeeId: v === 'all' ? undefined : v }))}
        select2Options={employees}
        startDate={filters.startDate as string}
        onStartDate={(v) => setFilters((p: any) => ({ ...p, startDate: v }))}
        endDate={filters.endDate as string}
        onEndDate={(v) => setFilters((p: any) => ({ ...p, endDate: v }))}
        minAmount={filters.minAmount as string}
        onMinAmount={(v) => setFilters((p: any) => ({ ...p, minAmount: v }))}
        maxAmount={filters.maxAmount as string}
        onMaxAmount={(v) => setFilters((p: any) => ({ ...p, maxAmount: v }))}
        activeFilterCount={activeFilterCount}
        onReset={() => setFilters({})}
      />

      <DataTable
        columns={columns}
        data={data}
        isLoading={isLoading}
        emptyText="Takas bulunamadı"
        emptyIcon={<ArrowRightLeft className="h-12 w-12 text-muted-foreground/30" />}
        rowKey={(r) => r.id}
        tableId="transactions_trades"
        page={page}
        limit={limit}
      />
      <PaginationBar page={page} totalPages={meta.totalPages} onPageChange={goToPage} limit={limit} onLimitChange={changeLimit} />

      {selected && (
        <TradeDetailModal
          trade={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

// ─── Sale Detail Modal ────────────────────────────────────────
// ─── Sale Detail Modal ────────────────────────────────────────
export function SaleDetailModal({
  sale,
  onClose,
  onUpdate,
  onReturn
}: {
  sale: Sale;
  onClose: () => void;
  onUpdate?: () => void;
  onReturn?: (sale: Sale) => void
}) {
  const { isAdmin, isManager } = useRole();
  const [isEditingPayment, setIsEditingPayment] = useState(false);
  const [newPaidAmount, setNewPaidAmount] = useState(sale.paid_amount.toString());
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canReturn = (isAdmin || isManager) && sale.status !== 'RETURNED' && !sale.trade_id && onReturn;

  const handleUpdatePayment = async () => {
    setIsUpdating(true);
    setError(null);
    try {
      await api.post(`/sales/${sale.id}/payment`, {
        paid_amount: Number(newPaidAmount)
      });
      toast.success('Ödeme başarıyla güncellendi');
      setIsEditingPayment(false);
      onUpdate?.();
      onClose();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Güncelleme başarısız');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Bu satışı iptal etmek istediğinize emin misiniz? Tüm stok ve finansal etkiler geri alınacaktır.')) return;
    setIsUpdating(true);
    setError(null);
    try {
      await api.patch(`/sales/${sale.id}/cancel`);
      toast.success('Satış başarıyla iptal edildi');
      onUpdate?.();
      onClose();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'İptal işlemi başarısız');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DialogTitle>Satış Detayı #{sale.id}</DialogTitle>
              <TransactionStatusBadge status={sale.status} />
            </div>
          </div>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-2">
          {sale.trade_id && (
            <div className="bg-purple-500/10 text-purple-600 dark:text-purple-400 p-3.5 rounded-xl border border-purple-500/20 text-xs leading-relaxed">
              <span className="font-semibold text-purple-700 dark:text-purple-300 flex items-center gap-1.5 mb-0.5">
                ⚡ Takas Entegrasyonu
              </span>
              Bu satış işlemi bir <strong>Takas Anlaşması</strong> kapsamında otomatik olarak oluşturulmuştur. İşlemi iptal etmek için lütfen <strong>Takas</strong> sekmesini kullanın.
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Tarih</p><p className="font-medium">{dateStr(sale.created_at)}</p></div>
            <div><p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Müşteri</p><p className="font-medium">{sale.customer?.name ?? 'Anonim'}</p></div>
            <div><p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Personel</p><p className="font-medium">{sale.employee?.name ?? '—'}</p></div>
            <div>
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Komisyon</p>
              <p className="font-medium text-primary">
                {sale.commissions && sale.commissions.length > 0 ? (
                  <Money amount={sale.commissions.reduce((sum, c) => sum + Number(c.amount), 0)} specificRate={sale.usd_rate} />
                ) : '—'}
              </p>
            </div>
          </div>

          {sale.description && (
            <div className="bg-muted/30 p-3 rounded-xl border border-border/40 text-xs">
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight mb-1">İşlem Notu</p>
              <p className="text-foreground italic">"{sale.description}"</p>
            </div>
          )}

          {(sale.items?.length ?? 0) > 0 && (
            <div className="space-y-1.5">
              <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest ml-1">İşlem Kalemleri</p>
              <div className="rounded-xl border border-border/60 divide-y divide-border/40 overflow-hidden">
                {sale.items?.map((item: SaleItem, i: number) => {
                  const unitCost = Number(item.bulkProduct?.purchase_price ?? item.singleDevice?.purchase_price ?? 0);
                  const unitPrice = Number(item.unit_price);
                  const itemProfit = (unitPrice - unitCost) * item.quantity;

                  return (
                    <div key={i} className="flex flex-col p-3 text-sm bg-background/50">
                      <div className="flex justify-between items-start">
                        <div className="flex flex-col gap-0.5">
                          <div className="flex items-center gap-2">
                            <Link
                              href={item.bulkProduct ? `/devices?search=${item.bulkProduct.barcode}` : (item.singleDevice && item.singleDevice.id) ? `/devices/${item.singleDevice.id}` : '#'}
                              className="font-medium hover:text-primary transition-colors cursor-pointer"
                            >
                              {item.bulkProduct ? `${item.bulkProduct.brand} ${item.bulkProduct.model}` : item.singleDevice?.name ?? '—'}
                            </Link>
                            {item.quantity > 1 && <span className="text-[10px] text-muted-foreground font-bold italic">x{item.quantity}</span>}
                            <ItemStatusBadge status={item.status} returnedQty={item.returned_quantity} totalQty={item.quantity} />
                          </div>
                          {item.singleDevice?.imei && (
                            <p className="text-[10px] font-mono text-muted-foreground">IMEI: {item.singleDevice.imei}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="font-bold"><Money amount={unitPrice * item.quantity} specificRate={sale.usd_rate} /></p>
                          <p className={cn("text-[10px] font-bold", itemProfit >= 0 ? "text-emerald-600" : "text-rose-600")}>
                            {itemProfit >= 0 ? '+' : ''}<Money amount={itemProfit} specificRate={sale.usd_rate} /> Kâr
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-3 mt-2 pt-2 border-t border-border/20 text-[10px] text-muted-foreground font-medium">
                        <div className="flex items-center gap-1">
                          <span className="uppercase tracking-tight opacity-70">Alım:</span>
                          <Money amount={unitCost} specificRate={sale.usd_rate} />
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="uppercase tracking-tight opacity-70">Satış:</span>
                          <Money amount={unitPrice} specificRate={sale.usd_rate} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2 bg-muted/40 rounded-xl p-4 border border-border/60">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Toplam Satış</span>
              <span className="text-lg font-bold">
                <Money 
                  amount={sale.paid_amount_usd && Number(sale.paid_amount_usd) > 0 ? sale.paid_amount_usd : sale.total_amount} 
                  currency={sale.paid_amount_usd && Number(sale.paid_amount_usd) > 0 ? 'USD' : 'TL'}
                  specificRate={sale.usd_rate} 
                />
              </span>
            </div>
            {(isAdmin || isManager) && (
              <div className="flex justify-between items-center text-xs border-t border-border/20 mt-1 pt-2">
                <span className="text-muted-foreground">Toplam Kâr</span>
                <span className="font-bold text-emerald-600"><Money amount={sale.profit} specificRate={sale.usd_rate} /></span>
              </div>
            )}

            <div className="flex justify-between items-center py-1 border-t border-border/20 mt-1 pt-2">
              <span className="text-muted-foreground">Ödenen</span>
              {isEditingPayment ? (
                <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-2 duration-200">
                  <Input
                    type="number"
                    value={newPaidAmount}
                    onChange={(e) => setNewPaidAmount(e.target.value)}
                    className="h-8 w-28 text-right font-bold py-0"
                    autoFocus
                  />
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50" onClick={handleUpdatePayment} disabled={isUpdating}>
                    {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  </Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-rose-600 hover:text-rose-700 hover:bg-rose-50" onClick={() => { setIsEditingPayment(false); setNewPaidAmount(sale.paid_amount.toString()); }} disabled={isUpdating}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2 group">
                  <span className="font-bold text-emerald-600 text-lg">
                    <Money 
                      amount={sale.paid_amount_usd && Number(sale.paid_amount_usd) > 0 ? sale.paid_amount_usd : sale.paid_amount} 
                      currency={sale.paid_amount_usd && Number(sale.paid_amount_usd) > 0 ? 'USD' : 'TL'}
                      specificRate={sale.usd_rate} 
                    />
                  </span>
                  {(isAdmin || isManager) && sale.status !== 'RETURNED' && sale.status !== 'CANCELLED' && (
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-primary"
                      onClick={() => setIsEditingPayment(true)}
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              )}
            </div>

            {Number(sale.cash_amount || 0) > 0 && (
              <div className="flex justify-between items-center text-xs text-muted-foreground/80 pl-2">
                <span>↳ Nakit</span>
                <span className="font-semibold">
                  <Money amount={sale.cash_amount!} currency="TL" specificRate={sale.usd_rate} />
                </span>
              </div>
            )}
            {Number(sale.card_amount || 0) > 0 && (
              <div className="flex justify-between items-center text-xs text-muted-foreground/80 pl-2">
                <span>↳ Kredi Kartı</span>
                <span className="font-semibold">
                  <Money amount={sale.card_amount!} currency="TL" specificRate={sale.usd_rate} />
                </span>
              </div>
            )}

            {Number(sale.total_amount) > Number(sale.paid_amount) && (
              <div className="flex justify-between items-center pt-2 border-t border-emerald-500/20 italic">
                <span className="text-rose-600 font-bold">Kalan Borç</span>
                <span className="text-rose-600 font-black">
                  <Money 
                    amount={Number(sale.total_amount) - Number(sale.paid_amount)} 
                    currency="TL"
                    specificRate={sale.usd_rate} 
                  />
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 mt-2">
            {canReturn && (
              <Button variant="outline" className="border-dashed border-destructive/30 text-destructive/70 hover:text-destructive hover:bg-destructive/5 gap-2" onClick={() => onReturn(sale)}>
                <RotateCcw className="h-4 w-4" /> İade Al
              </Button>
            )}
            {(isAdmin || isManager) && sale.status !== 'CANCELLED' && (
              <Button 
                variant="destructive" 
                className="gap-2" 
                onClick={sale.trade_id ? undefined : handleCancel} 
                disabled={isUpdating || !!sale.trade_id}
                title={sale.trade_id ? "Takas işlemlerine bağlı satışlar doğrudan iptal edilemez." : ""}
              >
                {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />} 
                {sale.trade_id ? "Takas Satışı İptal Edilemez" : "Satışı İptal Et"}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Purchase Detail Modal ────────────────────────────────────
export function PurchaseDetailModal({ purchase, onClose, onUpdate }: { purchase: Purchase; onClose: () => void; onUpdate?: () => void }) {
  const { isAdmin, isManager } = useRole();
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCancel = async () => {
    if (!confirm('Bu alımı iptal etmek istediğinize emin misiniz? Tüm stok ve finansal etkiler geri alınacaktır.')) return;
    setIsUpdating(true);
    setError(null);
    try {
      await api.patch(`/purchases/${purchase.id}/cancel`);
      toast.success('Alım başarıyla iptal edildi');
      onUpdate?.();
      onClose();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'İptal işlemi başarısız');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <DialogTitle>Alım #{purchase.id}</DialogTitle>
            <TransactionStatusBadge status={purchase.status} />
          </div>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-2">
          {purchase.trade_id && (
            <div className="bg-purple-500/10 text-purple-600 dark:text-purple-400 p-3.5 rounded-xl border border-purple-500/20 text-xs leading-relaxed">
              <span className="font-semibold text-purple-700 dark:text-purple-300 flex items-center gap-1.5 mb-0.5">
                ⚡ Takas Entegrasyonu
              </span>
              Bu alım işlemi bir <strong>Takas Anlaşması</strong> kapsamında otomatik olarak oluşturulmuştur. İşlemi iptal etmek için lütfen <strong>Takas</strong> sekmesini kullanın.
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Tarih</p><p className="font-medium">{dateStr(purchase.created_at)}</p></div>
            <div><p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Kaynak</p><p className="font-medium">{purchase.supplier?.name ?? purchase.customer?.name ?? '—'}</p></div>
            <div><p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Personel</p><p className="font-medium">{purchase.employee?.name ?? '—'}</p></div>
            <div>
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Tip</p>
              <p className="font-medium">
                {purchase.supplier ? <span className="badge-indigo">Tedarikçi</span> : <span className="badge-amber">Müşteri</span>}
              </p>
            </div>
          </div>

          {purchase.description && (
            <div className="bg-muted/30 p-3 rounded-xl border border-border/40 text-xs">
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight mb-1">İşlem Notu</p>
              <p className="text-foreground italic">"{purchase.description}"</p>
            </div>
          )}

          {(purchase.items?.length ?? 0) > 0 && (
            <div className="space-y-1.5">
              <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest ml-1">İşlem Kalemleri</p>
              <div className="rounded-xl border border-border/60 divide-y divide-border/40 overflow-hidden">
                {purchase.items?.map((item: PurchaseItem, i: number) => (
                  <div key={i} className="flex flex-col p-3 text-sm bg-background/50">
                    <div className="flex justify-between font-medium">
                      <div className="flex items-center gap-2">
                        <Link
                          href={item.bulkProduct ? `/devices?search=${item.bulkProduct.barcode}` : (item.singleDevice && item.singleDevice.id) ? `/devices/${item.singleDevice.id}` : '#'}
                          className="font-medium hover:text-primary transition-colors cursor-pointer"
                        >
                          {item.bulkProduct ? `${item.bulkProduct.brand} ${item.bulkProduct.model}` : item.singleDevice?.name ?? '—'}
                          {item.quantity > 1 && <span className="text-[10px] text-muted-foreground font-bold italic ml-1">x{item.quantity}</span>}
                        </Link>
                        <ItemStatusBadge status={item.status} returnedQty={item.returned_quantity} totalQty={item.quantity} />
                      </div>
                      <span className="font-bold"><Money amount={Number(item.unit_cost) * item.quantity} specificRate={purchase.usd_rate} /></span>
                    </div>
                    {item.singleDevice && (
                      <div className="flex gap-2 mt-1 text-[11px] text-muted-foreground font-mono">
                        <span>IMEI: {item.singleDevice.imei}</span>
                      </div>
                    )}
                    {item.bulkProduct?.barcode && (
                      <div className="flex gap-2 mt-1 text-[11px] text-muted-foreground font-mono">
                        <span>Barkod: {item.bulkProduct.barcode}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1 bg-muted/30 rounded-xl p-3 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Toplam Tutar</span><span className="font-bold"><Money amount={purchase.total_amount} specificRate={purchase.usd_rate} /></span></div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Ödenen</span>
              <span className="font-semibold text-success">
                <Money 
                  amount={purchase.paid_amount_usd && Number(purchase.paid_amount_usd) > 0 ? purchase.paid_amount_usd : purchase.paid_amount} 
                  currency={purchase.paid_amount_usd && Number(purchase.paid_amount_usd) > 0 ? 'USD' : 'TL'}
                  specificRate={purchase.usd_rate} 
                />
              </span>
            </div>
            {Number(purchase.total_amount) > Number(purchase.paid_amount) && (
              <div className="flex justify-between pt-1 border-t border-border/40 mt-1">
                <span className="text-muted-foreground font-semibold">Kalan Borç</span>
                <span className="font-bold text-destructive"><Money amount={Number(purchase.total_amount) - Number(purchase.paid_amount)} specificRate={purchase.usd_rate} /></span>
              </div>
            )}
          </div>

          {(isAdmin || isManager) && purchase.status !== 'CANCELLED' && (
            <div className="mt-2">
              <Button 
                variant="destructive" 
                className="w-full gap-2" 
                onClick={purchase.trade_id ? undefined : handleCancel} 
                disabled={isUpdating || !!purchase.trade_id}
                title={purchase.trade_id ? "Takas işlemlerine bağlı alımlar doğrudan iptal edilemez." : ""}
              >
                {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />} 
                {purchase.trade_id ? "Takas Alımı İptal Edilemez" : "Alımı İptal Et"}
              </Button>
              {error && <p className="text-[10px] text-destructive font-bold text-right mt-1 animate-pulse">{error}</p>}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Return Detail Modal ──────────────────────────────────────
export function ReturnDetailModal({ data, onClose }: { data: Return; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <DialogTitle>İade Detayı #{data.id}</DialogTitle>
            <TransactionStatusBadge status={data.status} />
          </div>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-2">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Tarih</p><p className="font-medium">{dateStr(data.created_at)}</p></div>
            <div><p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Müşteri</p><p className="font-medium">{data.customer?.name ?? 'Anonim'}</p></div>
            <div><p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Personel</p><p className="font-medium">{data.employee?.name ?? '—'}</p></div>
            <div><p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Satış No</p><p className="font-mono">#{data.sale_id}</p></div>
          </div>

          {data.reason && (
            <div className="bg-amber-500/5 p-3 rounded-xl border border-amber-500/10 text-xs">
              <p className="text-amber-600 text-[10px] uppercase font-bold tracking-tight mb-1">İade Sebebi</p>
              <p className="text-amber-700 italic">"{data.reason}"</p>
            </div>
          )}

          {data.description && (
            <div className="bg-muted/30 p-3 rounded-xl border border-border/40 text-xs">
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight mb-1">İşlem Notu</p>
              <p className="text-foreground italic">"{data.description}"</p>
            </div>
          )}

          {(data.items?.length ?? 0) > 0 && (
            <div className="space-y-1.5">
              <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest ml-1">İade Edilen Ürünler</p>
              <div className="rounded-xl border border-border/60 divide-y divide-border/40 overflow-hidden">
                {data.items?.map((item: ReturnItem, i: number) => (
                  <div key={i} className="flex justify-between p-3 text-sm bg-background/50">
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">
                          {item.bulkProduct ? `${item.bulkProduct.brand} ${item.bulkProduct.model}` : item.singleDevice?.name ?? '—'}
                        </span>
                        {item.quantity > 1 && <span className="text-[10px] text-muted-foreground font-bold italic">x{item.quantity}</span>}
                      </div>
                      {item.singleDevice?.imei && (
                        <p className="text-[10px] font-mono text-muted-foreground">IMEI: {item.singleDevice.imei}</p>
                      )}
                    </div>
                    <span className="font-bold text-destructive"><Money amount={Number(item.unit_price) * item.quantity} specificRate={data.usd_rate} /></span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2 bg-muted/40 rounded-xl p-4 border border-border/60">
            <div className="flex justify-between items-center"><span className="text-muted-foreground">Toplam İade Tutarı</span><span className="text-lg font-bold text-destructive"><Money amount={data.total_amount} specificRate={data.usd_rate} /></span></div>
            <div className="flex justify-between items-center py-1 border-t border-border/20 mt-1 pt-2">
              <span className="text-muted-foreground">Nakit İade Edilen</span>
              <span className="font-bold text-rose-600 text-lg"><Money amount={data.refund_amount} specificRate={data.usd_rate} /></span>
            </div>
            {Number(data.total_amount) > Number(data.refund_amount) && (
              <div className="flex justify-between items-center pt-2 border-t border-emerald-500/20 italic">
                <span className="text-emerald-600 font-bold">Borçtan Düşülen</span>
                <span className="text-emerald-600 font-black"><Money amount={Number(data.total_amount) - Number(data.refund_amount)} specificRate={data.usd_rate} /></span>
              </div>
            )}
          </div>
        </div>
        <div className="flex justify-end">
          <Button variant="outline" onClick={onClose}>Kapat</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Create Return Modal ──────────────────────────────────────
function CreateReturnModal({ initialSale, onClose, onSuccess }: { initialSale?: Sale; onClose: () => void; onSuccess: () => void }) {
  const [saleId, setSaleId] = useState(initialSale?.id.toString() ?? '');
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [saleData, setSaleData] = useState<Sale | null>(initialSale ?? null);
  const [selectedItems, setSelectedItems] = useState<Record<number, number>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [refundAmount, setRefundAmount] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const fetchSale = async () => {
    if (!saleId) return;
    setIsLoading(true); setError(null);
    try {
      const { data } = await api.get<Sale>(`/sales/${saleId}`);
      if (data.trade_id) {
        setError('Takaslı satışlar iade edilemez.');
        setSaleData(null);
      } else {
        setSaleData(data);
        setSelectedItems({});
      }
    } catch (e: any) {
      setError('Satış bulunamadı');
      setSaleData(null);
    } finally { setIsLoading(false); }
  };

  const toggleItem = (itemId: number, qty: number) => {
    setSelectedItems((prev) =>
      prev[itemId] !== undefined
        ? Object.fromEntries(Object.entries(prev).filter(([k]) => Number(k) !== itemId))
        : { ...prev, [itemId]: qty },
    );
  };

  const totalReturn = (saleData?.items ?? [])
    .filter((item: SaleItem) => selectedItems[item.id] !== undefined)
    .reduce((s: number, item: SaleItem) => s + Number(item.unit_price) * (selectedItems[item.id] ?? 0), 0);

  // Sync refundAmount with totalReturn by default
  useEffect(() => {
    setRefundAmount(totalReturn.toString());
  }, [totalReturn]);

  const handleSubmit = async () => {
    if (!saleData || Object.keys(selectedItems).length === 0) { setError('İade için satış kalemi seçin'); return; }
    setIsSubmitting(true); setError(null);
    try {
      await api.post('/returns', {
        sale_id: saleData.id,
        reason: reason || undefined,
        description: description || undefined,
        refund_amount: parseFloat(refundAmount) || 0,
        items: Object.entries(selectedItems).map(([id, qty]) => ({
          sale_item_id: parseInt(id),
          quantity: qty,
        })),
      });
      onSuccess();
    } catch (e: any) {
      setError(e?.response?.data?.message ?? 'İade oluşturulamadı');
    } finally { setIsSubmitting(false); }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RotateCcw className="h-5 w-5 text-destructive" />
            Satış İadesi Oluştur
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-2">
          {/* Sale ID lookup - Hide if pre-loaded */}
          {!initialSale && (
            <div className="form-field">
              <Label>Satış ID</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Satış numarasını girin"
                  value={saleId}
                  onChange={(e) => setSaleId(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchSale()}
                />
                <Button variant="outline" onClick={fetchSale} disabled={isLoading || !saleId}>
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Ara'}
                </Button>
              </div>
            </div>
          )}

          {/* Sale info + items */}
          {saleData && (
            <>
              <div className="rounded-xl bg-muted/30 p-3 text-sm flex flex-col gap-1">
                <div className="flex justify-between"><span className="text-muted-foreground">Müşteri</span><span>{saleData.customer?.name ?? 'Anonim'}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Tarih</span><span>{dateStr(saleData.created_at)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Toplam</span><span className="font-bold"><Money amount={saleData.total_amount} /></span></div>
              </div>

              <div>
                <Label className="mb-2 block">İade Edilecek Ürünler</Label>
                <div className="rounded-xl border border-border/60 divide-y divide-border/40">
                  {saleData.items?.map((item: SaleItem) => {
                    const isSelected = selectedItems[item.id] !== undefined;
                    return (
                      <div key={item.id} className={cn('flex items-center justify-between p-3 text-sm cursor-pointer transition-colors hover:bg-muted/30', isSelected && 'bg-primary/5')}
                        onClick={() => toggleItem(item.id, item.quantity)}>
                        <div className="flex items-center gap-2">
                          <div className={cn('h-4 w-4 rounded border-2 transition-colors', isSelected ? 'bg-primary border-primary' : 'border-border')} />
                          <span>{item.bulkProduct ? `${item.bulkProduct.brand} ${item.bulkProduct.model}` : item.singleDevice?.name ?? '—'}</span>
                          <span className="text-muted-foreground">×{item.quantity}</span>
                        </div>
                        <span className="font-semibold"><Money amount={Number(item.unit_price) * item.quantity} /></span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="form-field">
                <Label>İade Sebebi (Opsiyonel)</Label>
                <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Örn: Kutu hasarlı, ürün bozuk..." />
              </div>

              <div className="form-field">
                <Label>İşlem Notu (Opsiyonel)</Label>
                <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="İşlem ile ilgili ekstra not..." />
              </div>

              {Object.keys(selectedItems).length > 0 && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="form-field">
                    <Label>Ürün Bedeli</Label>
                    <div className="h-9 flex items-center px-3 rounded-lg bg-muted/50 text-sm font-semibold">
                      <Money amount={totalReturn} />
                    </div>
                  </div>
                  <div className="form-field">
                    <Label>Geri Ödenecek (Nakit)</Label>
                    <Input
                      type="number"
                      value={refundAmount}
                      onChange={(e) => setRefundAmount(e.target.value)}
                      className="font-mono text-destructive font-bold"
                    />
                  </div>
                </div>
              )}
            </>
          )}

          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-2 text-xs text-destructive">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />{error}
            </div>
          )}
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>İptal</Button>
          <Button
            variant="destructive"
            onClick={handleSubmit}
            disabled={isSubmitting || !saleData || Object.keys(selectedItems).length === 0}
            className="gap-2"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />}
            İadeyi Onayla
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ═══ SUPPLIER RETURNS ══════════════════════════════════════════
function SupplierReturnsTab({ employees, suppliers }: { employees: FilterBarOption[]; suppliers: FilterBarOption[] }) {
  const { isAdmin, isManager } = useRole();
  const [selected, setSelected] = useState<SupplierReturn | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [filters, setFilters] = useState<Record<string, string | number | undefined>>({});
  const { data, meta, page, isLoading, goToPage, limit, changeLimit, refetch } = usePagination<SupplierReturn>('/supplier-return', filters, { initialLimit: 15 });

  const activeFilterCount = Object.values(filters).filter(v => v !== undefined && v !== '' && v !== 'all').length;

  const columns: ColumnDef<SupplierReturn>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => <span className="text-sm text-muted-foreground">{dateStr(row.created_at)}</span>,
    },
    {
      key: 'supplier',
      header: 'Tedarikçi',
      render: (row) => row.supplier ? (
        <Link href={`/suppliers/${row.supplier_id}`} className="text-sm font-semibold hover:text-primary transition-colors">
          {row.supplier.name}
        </Link>
      ) : <span className="text-sm text-muted-foreground">—</span>,
    },
    {
      key: 'products',
      header: 'Ürünler',
      render: (row) => renderProducts(row.items),
    },
    {
      key: 'total_amount',
      header: 'Toplam Tutar',
      render: (row) => <span className="font-bold text-destructive"><Money amount={row.total_amount} specificRate={row.usd_rate} /></span>,
    },
    {
      key: 'received_amount',
      header: 'Alınan Nakit',
      render: (row) => Number(row.received_amount) > 0
        ? <span className="badge-rose"><Money amount={row.received_amount} specificRate={row.usd_rate} /></span>
        : <span className="text-muted-foreground text-xs">Borçtan Düşüldü</span>,
    },
    {
      key: 'usd_rate',
      header: 'Kur',
      render: (row) => <span className="text-xs font-mono text-muted-foreground">{(Number(row.usd_rate) || 0).toFixed(2)}</span>,
    },
    {
      key: 'employee',
      header: 'Personel',
      render: (row) => row.employee ? (
        <Link href={`/employees/${row.employee_id}`} className="text-sm font-medium hover:text-primary transition-colors">
          {row.employee.name}
        </Link>
      ) : <span className="text-sm text-muted-foreground">—</span>,
    },
    {
      key: 'status',
      header: 'Durum',
      render: (row) => <TransactionStatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'İşlemler',
      headerClassName: 'w-20',
      render: (row) => (
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => setSelected(row)}>
            <Eye className="h-4 w-4" />
          </Button>
          {(row.status !== 'CANCELLED') && (
            <Button
              size="sm"
              variant="ghost"
              className="h-8 w-8 p-0 text-destructive"
              title="İptal Et"
              onClick={async () => {
                if (confirm('Bu iadeyi iptal etmek istediğinize emin misiniz?')) {
                  try {
                    await api.patch(`/supplier-return/${row.id}/cancel`);
                    refetch();
                  } catch (e: any) {
                    alert(e?.response?.data?.message || 'İptal başarısız');
                  }
                }
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];


  return (
    <div className="flex flex-col gap-4 mt-4">
      <FilterBar
        search={filters.search as string}
        onSearch={(v) => setFilters((p) => ({ ...p, search: v }))}
        searchPlaceholder="Tedarikçi adı ara..."
        imei={filters.imei as string}
        onImei={(v) => setFilters((p) => ({ ...p, imei: v }))}
        selectLabel="Tedarikçi"
        selectValue={filters.supplierId !== undefined ? String(filters.supplierId) : undefined}
        onSelect={(v) => setFilters((p) => ({ ...p, supplierId: v === 'all' ? undefined : v }))}
        selectOptions={suppliers}
        select2Label="Personel"
        select2Value={filters.employeeId !== undefined ? String(filters.employeeId) : undefined}
        onSelect2={(v) => setFilters((p) => ({ ...p, employeeId: v === 'all' ? undefined : v }))}
        select2Options={employees}
        startDate={filters.startDate as string}
        onStartDate={(v) => setFilters((p) => ({ ...p, startDate: v }))}
        endDate={filters.endDate as string}
        onEndDate={(v) => setFilters((p) => ({ ...p, endDate: v }))}
        minAmount={filters.minAmount as string}
        onMinAmount={(v) => setFilters((p) => ({ ...p, minAmount: v }))}
        maxAmount={filters.maxAmount as string}
        onMaxAmount={(v) => setFilters((p) => ({ ...p, maxAmount: v }))}
        activeFilterCount={activeFilterCount}
        onReset={() => setFilters({})}
        actionButton={(isAdmin || isManager) && (
          <Button className="h-9 gap-2 rounded-xl bg-primary text-primary-foreground shadow-sm" onClick={() => setIsCreateOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            İade Oluştur
          </Button>
        )}
      />

      <DataTable
        columns={columns}
        data={data}
        isLoading={isLoading}
        emptyText="İade bulunamadı"
        emptyIcon={<RotateCcw className="h-12 w-12 text-muted-foreground/30" />}
        rowKey={(r) => r.id}
        tableId="transactions_supplier_returns"
        page={page}
        limit={limit}
      />
      <PaginationBar page={page} totalPages={meta.totalPages} onPageChange={goToPage} limit={limit} onLimitChange={changeLimit} />

      {selected && (
        <SupplierReturnDetailModal
          data={selected as any}
          onClose={() => setSelected(null)}
        />
      )}

      {isCreateOpen && (
        <CreateSupplierReturnModal
          onClose={() => setIsCreateOpen(false)}
          onSuccess={() => {
            setIsCreateOpen(false);
            refetch();
          }}
        />
      )}
    </div>
  );
}

export function SupplierReturnDetailModal({ data, onClose }: { data: SupplierReturn; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>İade Detayı #{data.id}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-1">
              <p className="text-muted-foreground">Tedarikçi</p>
              <p className="font-semibold">
                {data.supplier ? (
                  <Link href={`/suppliers/${data.supplier_id}`} className="hover:text-primary transition-colors">
                    {data.supplier.name}
                  </Link>
                ) : '—'}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground">Tarih</p>
              <p className="font-semibold">{dateStr(data.created_at)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground">Personel</p>
              <p className="font-semibold">{data.employee?.name}</p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground">İade Sebebi</p>
              <p className="font-semibold">{data.reason || '—'}</p>
            </div>
          </div>

          {data.description && (
            <div className="bg-muted/30 p-3 rounded-xl border border-border/40 text-xs">
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight mb-1">İşlem Notu</p>
              <p className="text-foreground italic">"{data.description}"</p>
            </div>
          )}

          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">İade Edilen Ürünler</h3>
            <div className="rounded-xl border border-border/60 divide-y divide-border/40 overflow-hidden">
              {data.items?.map((item: SupplierReturnItem) => (
                <div key={item.id} className="p-3 text-sm hover:bg-muted/5 transition-colors">
                  <div className="flex justify-between items-start mb-1">
                    <div className="flex items-center gap-2">
                      {item.bulk_product_id ? <Package className="h-4 w-4 text-indigo-500" /> : <Smartphone className="h-4 w-4 text-amber-500" />}
                      <Link
                        href={item.bulkProduct ? `/devices?search=${item.bulkProduct.barcode}` : item.singleDevice ? `/devices/${item.singleDevice.id}` : '#'}
                        className="font-bold hover:text-primary transition-colors cursor-pointer"
                      >
                        {item.bulkProduct ? `${item.bulkProduct.brand} ${item.bulkProduct.model}` : item.singleDevice?.name ?? '—'}
                        {item.quantity > 1 ? ` ×${item.quantity}` : ''}
                      </Link>
                    </div>
                    <span className="font-black text-primary"><Money amount={Number(item.unit_price) * item.quantity} specificRate={data.usd_rate} /></span>
                  </div>
                  {(item.purchaseItem as any) && (
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-1">
                      <ShoppingCart className="h-3 w-3" />
                      <span>Alım #{(item.purchaseItem as any).purchase?.id} ({new Date((item.purchaseItem as any).purchase?.created_at).toLocaleDateString()})</span>
                    </div>
                  )}
                  {item.singleDevice?.imei && (
                    <p className="text-[10px] font-mono text-muted-foreground mt-0.5 ml-6">IMEI: {item.singleDevice.imei}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-muted/20 rounded-2xl p-4 border border-border/40 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Toplam İade Değeri</span>
              <span className="font-bold"><Money amount={data.total_amount} specificRate={data.usd_rate} /></span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground text-success font-medium">Alınan Nakit</span>
              <span className="font-bold text-success"><Money amount={data.received_amount} specificRate={data.usd_rate} /></span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-border/40">
              <span className="text-sm font-bold">Borçtan Düşülen</span>
              <span className="text-xl font-black text-destructive">
                <Money amount={Number(data.total_amount) - Number(data.received_amount)} specificRate={data.usd_rate} />
              </span>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button variant="outline" onClick={onClose}>Kapat</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function TradeDetailModal({ trade, onClose }: { trade: Trade; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5 text-warning" />
            Takas İşlemi Detayı #{trade.id}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div className="space-y-1">
              <p className="text-muted-foreground uppercase font-bold">Müşteri</p>
              <p className="font-semibold">{trade.customer?.name ?? '—'}</p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground uppercase font-bold">Tarih</p>
              <p className="font-semibold">{dateStr(trade.created_at)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground uppercase font-bold">Personel</p>
              <p className="font-semibold">{trade.employee?.name ?? '—'}</p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground uppercase font-bold">Durum</p>
              <TransactionStatusBadge status={trade.status} />
            </div>
          </div>

          {trade.description && (
            <div className="bg-muted/30 p-3 rounded-xl border border-border/40 text-xs">
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight mb-1">İşlem Notu</p>
              <p className="text-foreground italic">"{trade.description}"</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Verilen Ürünler (Satış) */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-600 flex items-center gap-2">
                <ShoppingCart className="h-4 w-4" /> Verilen Ürünler
              </h3>
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/10 divide-y divide-emerald-100/50">
                {trade.sale?.items?.map((item, i) => (
                  <div key={i} className="p-3 text-sm">
                    <div className="flex justify-between font-medium">
                      <span>{item.bulkProduct ? `${item.bulkProduct.brand} ${item.bulkProduct.model}` : item.singleDevice?.name ?? '—'}</span>
                      <span><Money amount={Number(item.unit_price) * item.quantity} specificRate={trade.usd_rate} /></span>
                    </div>
                    {item.singleDevice?.imei && <p className="text-[10px] font-mono text-muted-foreground">IMEI: {item.singleDevice.imei}</p>}
                    <p className="text-[10px] text-muted-foreground">{item.quantity} Adet × <Money amount={item.unit_price} specificRate={trade.usd_rate} /></p>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center px-3">
                <span className="text-xs font-bold text-muted-foreground uppercase">Satış Toplamı</span>
                <span className="text-lg font-black text-emerald-700"><Money amount={trade.sale_total} specificRate={trade.usd_rate} /></span>
              </div>
            </div>

            {/* Alınan Ürünler (Alım) */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-amber-600 flex items-center gap-2">
                <ShoppingBag className="h-4 w-4" /> Alınan Ürünler
              </h3>
              <div className="rounded-xl border border-amber-100 bg-amber-50/10 divide-y divide-amber-100/50">
                {trade.purchase?.items?.map((item, i) => (
                  <div key={i} className="p-3 text-sm">
                    <div className="flex justify-between font-medium">
                      <span>{item.singleDevice?.name ?? 'Takas Ürünü'}</span>
                      <span><Money amount={trade.trade_in_value} specificRate={trade.usd_rate} /></span>
                    </div>
                    {item.singleDevice?.imei && <p className="text-[10px] font-mono text-muted-foreground">IMEI: {item.singleDevice.imei}</p>}
                  </div>
                ))}
                {(!trade.purchase?.items || trade.purchase.items.length === 0) && (
                  <div className="p-4 text-center text-xs text-muted-foreground italic">Cihaz bilgisi girilmemiş</div>
                )}
              </div>
              <div className="flex justify-between items-center px-3">
                <span className="text-xs font-bold text-muted-foreground uppercase">Takas Bedeli</span>
                <span className="text-lg font-black text-amber-700"><Money amount={trade.trade_in_value} specificRate={trade.usd_rate} /></span>
              </div>
            </div>
          </div>

          <div className="bg-muted/40 rounded-2xl p-5 border border-border/60 space-y-4 shadow-sm">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground text-sm font-medium">Net Fark</span>
              <div className="text-right">
                <p className={cn("text-2xl font-black", Number(trade.remaining_amount) >= 0 ? "text-emerald-600" : "text-rose-600")}>
                  <Money amount={Math.abs(Number(trade.remaining_amount))} specificRate={trade.usd_rate} />
                </p>
                <p className="text-[10px] text-muted-foreground uppercase font-bold">
                  {Number(trade.remaining_amount) >= 0 ? 'Müşteriden Alınacak' : 'Müşteriye Ödenecek'}
                </p>
              </div>
            </div>

            <div className="h-px bg-border/40" />

            <div className="flex justify-between items-center">
              <span className="text-muted-foreground text-sm font-medium">Ödenen / Tahsil Edilen</span>
              <div className="text-right">
                <span className="text-xl font-bold text-foreground">
                  <Money amount={trade.paid_amount} specificRate={trade.usd_rate} />
                </span>
                {(Number(trade.cash_amount || 0) > 0 || Number(trade.card_amount || 0) > 0) && (
                  <p className="text-[10px] text-muted-foreground font-semibold mt-1">
                    {Number(trade.cash_amount || 0) > 0 && `Nakit: ₺${Number(trade.cash_amount).toLocaleString('tr-TR')} `}
                    {Number(trade.card_amount || 0) > 0 && `Kart: ₺${Number(trade.card_amount).toLocaleString('tr-TR')}`}
                  </p>
                )}
              </div>
            </div>

            {Number(trade.remaining_amount) !== Number(trade.paid_amount) && (
              <div className="flex justify-between items-center pt-1">
                <span className="text-muted-foreground text-xs font-medium">Kalan Bakiye (Cariye İşlenen)</span>
                <span className="text-sm font-bold text-muted-foreground">
                  <Money amount={Math.abs(Number(trade.remaining_amount) - Number(trade.paid_amount))} specificRate={trade.usd_rate} />
                </span>
              </div>
            )}
          </div>


        </div>

        <div className="flex justify-end pt-2">
          <Button variant="outline" className="rounded-xl px-8" onClick={onClose}>Kapat</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

