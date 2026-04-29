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
import { Sale, Purchase, Return, Trade, SupplierReturn, SaleItem, PurchaseItem, SupplierReturnItem, SingleDevice } from '@/lib/types';
import { cn } from '@/lib/utils';
import CreateSupplierReturnModal from '@/components/supplier-return/CreateSupplierReturnModal';



function ItemStatusBadge({ status, returnedQty, totalQty }: { status: string; returnedQty: number; totalQty: number }) {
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

function TransactionStatusBadge({ status }: { status: string }) {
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

function renderProducts(items: any[] | undefined) {
  if (!items || items.length === 0) return <span className="text-muted-foreground">—</span>;

  const first = items[0];
  const name = first.bulkProduct
    ? `${first.bulkProduct.brand} ${first.bulkProduct.model}`
    : first.singleDevice?.name || '—';

  const href = first.bulkProduct
    ? `/devices?search=${first.bulkProduct.barcode}`
    : (first.singleDevice && first.singleDevice.id)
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
          api.get('/employees'),
          api.get('/customers?limit=1000'),
          api.get('/suppliers?limit=1000'),
        ]);
        setEmployees(empRes.data.data || []);
        setCustomers(custRes.data.data || []);
        setSuppliers(supRes.data.data || []);
      } catch (e) {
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
          <TabsTrigger value="imei-search" className="gap-1.5 whitespace-nowrap min-w-[140px] md:min-w-0"><Search className="h-3.5 w-3.5" />IMEI Sorgu</TabsTrigger>
        </TabsList>

        <TabsContent value="sales"><SalesTab employees={employeeOptions} customers={customerOptions} /></TabsContent>
        <TabsContent value="purchases"><PurchasesTab employees={employeeOptions} customers={customerOptions} suppliers={supplierOptions} /></TabsContent>
        <TabsContent value="returns"><ReturnsTab employees={employeeOptions} customers={customerOptions} /></TabsContent>
        <TabsContent value="supplier-returns"><SupplierReturnsTab employees={employeeOptions} suppliers={supplierOptions} /></TabsContent>
        <TabsContent value="trades"><TradesTab employees={employeeOptions} customers={customerOptions} /></TabsContent>
        <TabsContent value="imei-search"><IMEISearchTab /></TabsContent>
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
  const [filters, setFilters] = useState<any>({});
  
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
      render: (row) => <span className="font-semibold"><Money amount={row.total_amount} specificRate={row.usd_rate} /></span>,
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
      render: (row) => <TransactionStatusBadge status={row.status} />,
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
              title="İade Et"
              onClick={() => setReturnSale(row)}
              disabled={row.status === 'RETURNED'}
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
        search={filters.search}
        onSearch={(v) => setFilters((p: any) => ({ ...p, search: v }))}
        searchPlaceholder="Müşteri veya personel ara..."
        imei={filters.imei}
        onImei={(v) => setFilters((p: any) => ({ ...p, imei: v }))}
        selectLabel="Personel"
        selectValue={filters.employeeId}
        onSelect={(v) => setFilters((p: any) => ({ ...p, employeeId: v === 'all' ? undefined : v }))}
        selectOptions={employees}
        select2Label="Müşteri"
        select2Value={filters.customerId}
        onSelect2={(v) => setFilters((p: any) => ({ ...p, customerId: v === 'all' ? undefined : v }))}
        select2Options={customers}
        startDate={filters.startDate}
        onStartDate={(v) => setFilters((p: any) => ({ ...p, startDate: v }))}
        endDate={filters.endDate}
        onEndDate={(v) => setFilters((p: any) => ({ ...p, endDate: v }))}
        minAmount={filters.minAmount}
        onMinAmount={(v) => setFilters((p: any) => ({ ...p, minAmount: v }))}
        maxAmount={filters.maxAmount}
        onMaxAmount={(v) => setFilters((p: any) => ({ ...p, maxAmount: v }))}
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
  const [filters, setFilters] = useState<any>({});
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
      render: (row) => <span className="font-semibold text-success"><Money amount={row.paid_amount} specificRate={row.usd_rate} /></span>,
    },
    {
      key: 'status',
      header: 'Durum',
      render: (row) => <TransactionStatusBadge status={row.status} />,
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
              title="İade Et"
              onClick={() => setReturnPurchase(row)}
              disabled={row.status === 'RETURNED'}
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
        search={filters.search}
        onSearch={(v) => setFilters((p: any) => ({ ...p, search: v }))}
        searchPlaceholder="Tedarikçi, müşteri veya personel ara..."
        imei={filters.imei}
        onImei={(v) => setFilters((p: any) => ({ ...p, imei: v }))}
        selectLabel="Tedarikçi"
        selectValue={filters.supplierId}
        onSelect={(v) => setFilters((p: any) => ({ ...p, supplierId: v === 'all' ? undefined : v }))}
        selectOptions={suppliers}
        select2Label="Personel"
        select2Value={filters.employeeId}
        onSelect2={(v) => setFilters((p: any) => ({ ...p, employeeId: v === 'all' ? undefined : v }))}
        select2Options={employees}
        startDate={filters.startDate}
        onStartDate={(v) => setFilters((p: any) => ({ ...p, startDate: v }))}
        endDate={filters.endDate}
        onEndDate={(v) => setFilters((p: any) => ({ ...p, endDate: v }))}
        minAmount={filters.minAmount}
        onMinAmount={(v) => setFilters((p: any) => ({ ...p, minAmount: v }))}
        maxAmount={filters.maxAmount}
        onMaxAmount={(v) => setFilters((p: any) => ({ ...p, maxAmount: v }))}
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
  const [filters, setFilters] = useState<any>({});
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
      key: 'reason',
      header: 'Sebep',
      render: (row) => <span className="text-sm text-muted-foreground">{row.reason ?? '—'}</span>,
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
        (isAdmin || isManager) && row.status !== 'CANCELLED' && (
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
                } catch (e: any) {
                  toast.error(e?.response?.data?.message || 'İptal başarısız');
                }
              }
            }}
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        )
      ),
    },
  ];


  return (
    <div className="flex flex-col gap-4 mt-4">
      <FilterBar
        search={filters.search}
        onSearch={(v) => setFilters((p: any) => ({ ...p, search: v }))}
        searchPlaceholder="Müşteri veya personel ara..."
        imei={filters.imei}
        onImei={(v) => setFilters((p: any) => ({ ...p, imei: v }))}
        selectLabel="Müşteri"
        selectValue={filters.customerId}
        onSelect={(v) => setFilters((p: any) => ({ ...p, customerId: v === 'all' ? undefined : v }))}
        selectOptions={customers}
        select2Label="Personel"
        select2Value={filters.employeeId}
        onSelect2={(v) => setFilters((p: any) => ({ ...p, employeeId: v === 'all' ? undefined : v }))}
        select2Options={employees}
        startDate={filters.startDate}
        onStartDate={(v) => setFilters((p: any) => ({ ...p, startDate: v }))}
        endDate={filters.endDate}
        onEndDate={(v) => setFilters((p: any) => ({ ...p, endDate: v }))}
        minAmount={filters.minAmount}
        onMinAmount={(v) => setFilters((p: any) => ({ ...p, minAmount: v }))}
        maxAmount={filters.maxAmount}
        onMaxAmount={(v) => setFilters((p: any) => ({ ...p, maxAmount: v }))}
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
    </div>
  );
}

// ═══ TRADES ═══════════════════════════════════════════════════
function TradesTab({ employees, customers }: { employees: FilterBarOption[]; customers: FilterBarOption[] }) {
  const { isAdmin, isManager } = useRole();
  const [selected, setSelected] = useState<Trade | null>(null);
  const [filters, setFilters] = useState<any>({});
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
                  } catch (e: any) {
                    toast.error(e?.response?.data?.message || 'İptal başarısız');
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
        search={filters.search}
        onSearch={(v) => setFilters((p: any) => ({ ...p, search: v }))}
        searchPlaceholder="Müşteri veya personel ara..."
        imei={filters.imei}
        onImei={(v) => setFilters((p: any) => ({ ...p, imei: v }))}
        selectLabel="Müşteri"
        selectValue={filters.customerId}
        onSelect={(v) => setFilters((p: any) => ({ ...p, customerId: v === 'all' ? undefined : v }))}
        selectOptions={customers}
        select2Label="Personel"
        select2Value={filters.employeeId}
        onSelect2={(v) => setFilters((p: any) => ({ ...p, employeeId: v === 'all' ? undefined : v }))}
        select2Options={employees}
        startDate={filters.startDate}
        onStartDate={(v) => setFilters((p: any) => ({ ...p, startDate: v }))}
        endDate={filters.endDate}
        onEndDate={(v) => setFilters((p: any) => ({ ...p, endDate: v }))}
        minAmount={filters.minAmount}
        onMinAmount={(v) => setFilters((p: any) => ({ ...p, minAmount: v }))}
        maxAmount={filters.maxAmount}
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
function SaleDetailModal({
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

  const canReturn = (isAdmin || isManager) && sale.status !== 'RETURNED' && onReturn;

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
                {sale.items?.map((item: SaleItem, i: number) => (
                  <div key={i} className="flex justify-between p-3 text-sm bg-background/50">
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
                    <span className="font-bold"><Money amount={Number(item.unit_price) * item.quantity} specificRate={sale.usd_rate} /></span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2 bg-muted/40 rounded-xl p-4 border border-border/60">
            <div className="flex justify-between items-center"><span className="text-muted-foreground">Toplam</span><span className="text-lg font-bold"><Money amount={sale.total_amount} specificRate={sale.usd_rate} /></span></div>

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
                  <span className="font-bold text-emerald-600 text-lg"><Money amount={sale.paid_amount} specificRate={sale.usd_rate} /></span>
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

            {Number(sale.total_amount) > Number(sale.paid_amount) && (
              <div className="flex justify-between items-center pt-2 border-t border-emerald-500/20 italic">
                <span className="text-rose-600 font-bold">Kalan Borç</span>
                <span className="text-rose-600 font-black"><Money amount={Number(sale.total_amount) - Number(sale.paid_amount)} specificRate={sale.usd_rate} /></span>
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
              <Button variant="destructive" className="gap-2" onClick={handleCancel} disabled={isUpdating}>
                {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />} Satışı İptal Et
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Purchase Detail Modal ────────────────────────────────────
function PurchaseDetailModal({ purchase, onClose, onUpdate }: { purchase: Purchase; onClose: () => void; onUpdate?: () => void }) {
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
            <div className="flex justify-between"><span className="text-muted-foreground">Ödenen</span><span className="font-semibold text-success"><Money amount={purchase.paid_amount} specificRate={purchase.usd_rate} /></span></div>
            {Number(purchase.total_amount) > Number(purchase.paid_amount) && (
              <div className="flex justify-between pt-1 border-t border-border/40 mt-1">
                <span className="text-muted-foreground font-semibold">Kalan Borç</span>
                <span className="font-bold text-destructive"><Money amount={Number(purchase.total_amount) - Number(purchase.paid_amount)} specificRate={purchase.usd_rate} /></span>
              </div>
            )}
          </div>

          {(isAdmin || isManager) && purchase.status !== 'CANCELLED' && (
            <div className="mt-2">
              <Button variant="destructive" className="w-full gap-2" onClick={handleCancel} disabled={isUpdating}>
                {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />} Alımı İptal Et
              </Button>
              {error && <p className="text-[10px] text-destructive font-bold text-right mt-1 animate-pulse">{error}</p>}
            </div>
          )}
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
      setSaleData(data);
      setSelectedItems({});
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
  const [filters, setFilters] = useState<any>({});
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
      render: (row) => <span className="text-sm text-muted-foreground">{row.employee?.name ?? '—'}</span>,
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
        search={filters.search}
        onSearch={(v) => setFilters((p: any) => ({ ...p, search: v }))}
        searchPlaceholder="Tedarikçi adı ara..."
        imei={filters.imei}
        onImei={(v) => setFilters((p: any) => ({ ...p, imei: v }))}
        selectLabel="Tedarikçi"
        selectValue={filters.supplierId}
        onSelect={(v) => setFilters((p: any) => ({ ...p, supplierId: v === 'all' ? undefined : v }))}
        selectOptions={suppliers}
        select2Label="Personel"
        select2Value={filters.employeeId}
        onSelect2={(v) => setFilters((p: any) => ({ ...p, employeeId: v === 'all' ? undefined : v }))}
        select2Options={employees}
        startDate={filters.startDate}
        onStartDate={(v) => setFilters((p: any) => ({ ...p, startDate: v }))}
        endDate={filters.endDate}
        onEndDate={(v) => setFilters((p: any) => ({ ...p, endDate: v }))}
        minAmount={filters.minAmount}
        onMinAmount={(v) => setFilters((p: any) => ({ ...p, minAmount: v }))}
        maxAmount={filters.maxAmount}
        onMaxAmount={(v) => setFilters((p: any) => ({ ...p, maxAmount: v }))}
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

function SupplierReturnDetailModal({ data, onClose }: { data: SupplierReturn; onClose: () => void }) {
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

function TradeDetailModal({ trade, onClose }: { trade: Trade; onClose: () => void }) {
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

          <div className="bg-slate-900 rounded-2xl p-5 text-white space-y-4 shadow-xl">
             <div className="flex justify-between items-center">
                <span className="text-slate-400 text-sm font-medium">Net Fark</span>
                <div className="text-right">
                   <p className={cn("text-2xl font-black", Number(trade.remaining_amount) >= 0 ? "text-emerald-400" : "text-rose-400")}>
                      <Money amount={Math.abs(Number(trade.remaining_amount))} specificRate={trade.usd_rate} />
                   </p>
                   <p className="text-[10px] text-slate-500 uppercase font-bold">
                      {Number(trade.remaining_amount) >= 0 ? 'Müşteriden Alınacak' : 'Müşteriye Ödenecek'}
                   </p>
                </div>
             </div>
             
             <div className="h-px bg-slate-800" />
             
             <div className="flex justify-between items-center">
                <span className="text-slate-400 text-sm font-medium">Ödenen / Tahsil Edilen</span>
                <span className="text-xl font-bold text-white"><Money amount={trade.paid_amount} specificRate={trade.usd_rate} /></span>
             </div>

             {Number(trade.remaining_amount) !== Number(trade.paid_amount) && (
                <div className="flex justify-between items-center pt-1">
                   <span className="text-slate-500 text-xs font-medium">Kalan Bakiye (Cariye İşlenen)</span>
                   <span className="text-sm font-bold text-slate-300">
                      <Money amount={Math.abs(Number(trade.remaining_amount) - Number(trade.paid_amount))} specificRate={trade.usd_rate} />
                   </span>
                </div>
             )}
          </div>

          {trade.description && (
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-muted-foreground uppercase">Açıklama</p>
              <p className="text-sm bg-muted/30 p-3 rounded-xl border border-border/40 italic">{trade.description}</p>
            </div>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <Button variant="outline" className="rounded-xl px-8" onClick={onClose}>Kapat</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ═══ IMEI SEARCH ══════════════════════════════════════════════
function IMEISearchTab() {
  const [imei, setImei] = useState('');
  const [loading, setLoading] = useState(false);
  const [device, setDevice] = useState<SingleDevice | null>(null);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);
  const { isAdmin, isManager } = useRole();

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!imei.trim()) return;

    setLoading(true);
    setDevice(null);
    try {
      const res = await api.get(`/single-devices/imei/${imei.trim()}`);
      setDevice(res.data);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Cihaz bulunamadı');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 mt-6">
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-6">
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="IMEI Numarası Yazın..."
                value={imei}
                onChange={(e) => setImei(e.target.value)}
                className="pl-10 h-11 text-lg font-mono tracking-wider"
              />
            </div>
            <Button type="submit" size="lg" disabled={loading} className="px-8">
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Search className="h-4 w-4 mr-2" />}
              Sorgula
            </Button>
          </form>
        </CardContent>
      </Card>

      {device && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Device Info */}
          <Card className="lg:col-span-1">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-xl">{device.name}</CardTitle>
                  <CardDescription className="font-mono mt-1">IMEI: {device.imei}</CardDescription>
                </div>
                <Badge variant={device.status === 'IN_STOCK' ? 'default' : 'secondary'} className={cn(
                  device.status === 'IN_STOCK' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-slate-500/10 text-slate-500 border-slate-500/20'
                )}>
                  {device.status === 'IN_STOCK' ? 'Stokta' : device.status === 'SOLD' ? 'Satıldı' : device.status === 'RETURNED' ? 'İade Alındı' : device.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground text-[10px] uppercase font-bold">Durum</p>
                  <p className="font-medium">{device.device_condition === 'NEW' ? 'Sıfır' : 'İkinci El'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-[10px] uppercase font-bold">Alış Fiyatı</p>
                  <p className="font-medium"><Money amount={device.purchase_price} /></p>
                </div>
                {device.battery_health && (
                  <div>
                    <p className="text-muted-foreground text-[10px] uppercase font-bold">Pil Sağlığı</p>
                    <p className="font-medium">%{device.battery_health}</p>
                  </div>
                )}
                <div>
                  <p className="text-muted-foreground text-[10px] uppercase font-bold">Eklenme</p>
                  <p className="font-medium">{dateStr(device.created_at)}</p>
                </div>
              </div>
              {device.specs && (
                <div className="pt-2 border-t border-border/40">
                  <p className="text-muted-foreground text-[10px] uppercase font-bold mb-1">Özellikler</p>
                  <p className="text-sm">{device.specs}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Transaction History */}
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <RefreshCcw className="h-4 w-4" /> İşlem Geçmişi
              </h3>

              <div className="space-y-3">
                {/* Alım İşlemi */}
                {device.purchaseItems?.map((pi: any, i: number) => (
                  <div key={`p-${i}`} className="bg-card border border-border/60 rounded-xl p-4 flex justify-between items-center group hover:border-primary/40 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                        <ShoppingBag className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold">Alım İşlemi #{pi.purchase?.id}</span>
                          <span className="text-[10px] text-muted-foreground">{dateStr(pi.purchase?.created_at)}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {pi.purchase?.supplier?.name || pi.purchase?.customer?.name || 'Bilinmeyen Kaynak'} tarafından getirildi
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="font-bold"><Money amount={pi.unit_cost} specificRate={pi.purchase?.usd_rate} /></p>
                        <p className="text-[10px] text-muted-foreground">Birim Maliyet</p>
                      </div>
                      <Button size="icon" variant="ghost" onClick={() => setSelectedPurchase(pi.purchase)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}

                {/* Satış İşlemi */}
                {device.saleItems?.map((si: any, i: number) => (si.sale && (
                  <div key={`s-${i}`} className="bg-card border border-border/60 rounded-xl p-4 flex justify-between items-center group hover:border-primary/40 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                        <ShoppingCart className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold">Satış İşlemi #{si.sale?.id}</span>
                          <span className="text-[10px] text-muted-foreground">{dateStr(si.sale?.created_at)}</span>
                          <TransactionStatusBadge status={si.sale?.status} />
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {si.sale?.customer?.name || 'Anonim'} müşterisine satıldı
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="font-bold text-emerald-600"><Money amount={si.unit_price} specificRate={si.sale?.usd_rate} /></p>
                        <p className="text-[10px] text-muted-foreground">Satış Fiyatı</p>
                      </div>
                      <Button size="icon" variant="ghost" onClick={() => setSelectedSale(si.sale)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )))}

                {/* İade İşlemi */}
                {device.returnItems?.map((ri: any, i: number) => (ri.return && (
                  <div key={`r-${i}`} className="bg-card border border-border/60 rounded-xl p-4 flex justify-between items-center group hover:border-primary/40 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-500">
                        <RotateCcw className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold">İade İşlemi #{ri.return?.id}</span>
                          <span className="text-[10px] text-muted-foreground">{dateStr(ri.return?.created_at)}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Müşteriden iade alındı
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="font-bold text-rose-600"><Money amount={ri.unit_price} specificRate={ri.return?.usd_rate} /></p>
                        <p className="text-[10px] text-muted-foreground">İade Tutarı</p>
                      </div>
                      <Button size="icon" variant="ghost">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )))}

                {(!device.purchaseItems?.length && !device.saleItems?.length && !device.returnItems?.length) && (
                  <div className="text-center py-12 border-2 border-dashed border-border/40 rounded-2xl bg-muted/5">
                    <AlertCircle className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" />
                    <p className="text-muted-foreground">Bu cihaza ait işlem geçmişi bulunamadı.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Stock Movements */}
            {device.stockMovements && device.stockMovements.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <ArrowRightLeft className="h-4 w-4" /> Stok Hareketleri
                </h3>
                <div className="bg-card border border-border/60 rounded-xl overflow-hidden">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-muted/30 text-[11px] uppercase font-bold text-muted-foreground">
                      <tr>
                        <th className="px-4 py-2">Tarih</th>
                        <th className="px-4 py-2">Tür</th>
                        <th className="px-4 py-2">Sebep</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/40">
                      {device.stockMovements.map((m: any, i: number) => (
                        <tr key={i} className="hover:bg-muted/10 transition-colors">
                          <td className="px-4 py-2 text-muted-foreground text-xs">{dateStr(m.created_at)}</td>
                          <td className="px-4 py-2">
                            <Badge variant={m.type === 'IN' ? 'default' : 'destructive'} className="text-[10px] h-4 px-1.5">
                              {m.type === 'IN' ? 'Giriş' : 'Çıkış'}
                            </Badge>
                          </td>
                          <td className="px-4 py-2 text-muted-foreground">{m.reason}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {!device && !loading && imei && (
        <div className="text-center py-20 bg-muted/5 border-2 border-dashed border-border/40 rounded-3xl animate-in fade-in zoom-in-95">
          <Smartphone className="h-12 w-12 text-muted-foreground/20 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-muted-foreground/60">Sonuç Bulunamadı</h3>
          <p className="text-muted-foreground/40 max-w-xs mx-auto">Girdiğiniz IMEI numarasına ait herhangi bir cihaz veya işlem kaydı bulunamadı.</p>
        </div>
      )}

      {selectedSale && (
        <SaleDetailModal
          sale={selectedSale}
          onClose={() => setSelectedSale(null)}
          onUpdate={() => handleSearch()}
        />
      )}

      {selectedPurchase && (
        <PurchaseDetailModal
          purchase={selectedPurchase}
          onClose={() => setSelectedPurchase(null)}
          onUpdate={() => handleSearch()}
        />
      )}
    </div>
  );
}