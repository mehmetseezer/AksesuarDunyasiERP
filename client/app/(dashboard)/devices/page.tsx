'use client';

import { useSearchParams } from 'next/navigation';
import { Money } from '@/components/ui/money';
import { useState, Suspense } from 'react';
import Link from 'next/link';
import {
  Package,
  Smartphone,
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle2,
  Loader2,
  BatteryMedium,
  BarChart3,
  Barcode as BarcodeIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { BarcodePrintModal } from '@/components/barcode-print-modal';
import { Input } from '@/components/ui/input';
import { BarcodeScanner } from '@/components/barcode-scanner';
import { Camera } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { PaginationBar } from '@/components/ui/pagination';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { useRole } from '@/hooks/useRole';
import { usePagination } from '@/hooks/usePagination';
import api from '@/lib/axios';
import { BulkProduct, SingleDevice, DeviceCondition } from '@/lib/types';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';



export default function DevicesPage() {
  const { isAdmin, isManager } = useRole();
  const canEdit = isAdmin || isManager;

  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [printModalProduct, setPrintModalProduct] = useState<any>(null);

  const handlePrintBarcode = (p: any) => {
    setPrintModalProduct(p);
    setPrintModalOpen(true);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Cihazlar & Stok</h1>
          <p className="page-description">Toptan ürünler ve tekil cihaz envanteri</p>
        </div>
      </div>

      <Suspense fallback={<div className="flex h-40 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}>
        <Tabs defaultValue="new">
          <TabsList>
            <TabsTrigger value="new" className="gap-1.5">
              <Package className="h-3.5 w-3.5" />Toptan Ürünler
            </TabsTrigger>
            <TabsTrigger value="used" className="gap-1.5">
              <Smartphone className="h-3.5 w-3.5" />Tekil Cihazlar
            </TabsTrigger>
          </TabsList>
          <TabsContent value="new" className="mt-4">
            <BulkProductsTab canEdit={canEdit} isAdmin={isAdmin} onPrintBarcode={handlePrintBarcode} />
          </TabsContent>
          <TabsContent value="used" className="mt-4">
            <SingleDevicesTab canEdit={canEdit} isAdmin={isAdmin} onPrintBarcode={handlePrintBarcode} />
          </TabsContent>
        </Tabs>
      </Suspense>

      <BarcodePrintModal
        open={printModalOpen}
        onClose={() => setPrintModalOpen(false)}
        product={printModalProduct}
      />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  NEW PRODUCTS TAB
// ══════════════════════════════════════════════════════════════
function BulkProductsTab({
  canEdit,
  isAdmin,
  onPrintBarcode
}: {
  canEdit: boolean;
  isAdmin: boolean;
  onPrintBarcode: (p: any) => void;
}) {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<BulkProduct | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BulkProduct | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const { data, meta, page, isLoading, goToPage, refetch, limit, changeLimit } = usePagination<BulkProduct, { totalValue: number; totalLowStock: number; totalOutOfStock: number }>('/bulk-products', { search: search || undefined }, { initialLimit: 15 });


  const totalValue = data.reduce((s, p) => s + Number(p.purchase_price) * p.quantity, 0);
  const lowStock = data.filter((p) => p.quantity <= 2).length;

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await api.delete(`/bulk-products/${deleteTarget.id}`);
      toast.success('Ürün başarıyla silindi');
      refetch();
      setDeleteTarget(null);
    } catch (e: unknown) {
      const errorMsg = e as { response?: { data?: { message?: string } } };
      toast.error(errorMsg?.response?.data?.message || 'Silme işlemi başarısız');
    } finally { setIsDeleting(false); }
  };

  const columns: ColumnDef<BulkProduct>[] = [
    {
      key: 'product',
      header: 'Ürün',
      render: (row) => (
        <div>
          <p className="font-semibold">{row.brand} {row.model}</p>
          <div className="flex flex-wrap gap-1 mt-0.5">
            {row.category && <span className="text-[10px] text-muted-foreground">{row.category}</span>}
            {row.barcode && <span className="text-[10px] font-mono text-muted-foreground">#{row.barcode}</span>}
          </div>
        </div>
      ),
    },
    {
      key: 'quantity',
      header: 'Stok',
      render: (row) => (
        <span className={cn(
          'text-lg font-bold',
          row.quantity === 0 ? 'text-destructive' : row.quantity <= 2 ? 'text-warning' : 'text-foreground',
        )}>
          {row.quantity}
        </span>
      ),
    },
    {
      key: 'purchase_price',
      header: 'Alış',
      render: (row) => <span className="text-sm text-muted-foreground">{<Money amount={row.purchase_price} />}</span>,
    },
    {
      key: 'selling_price',
      header: 'Satış',
      render: (row) => <span className="font-semibold">{<Money amount={row.selling_price} />}</span>,
    },
    {
      key: 'margin',
      header: 'Kâr Marjı',
      render: (row) => {
        const margin = ((Number(row.selling_price) - Number(row.purchase_price)) / Number(row.purchase_price)) * 100;
        return <span className={cn('text-sm font-semibold', margin > 0 ? 'text-success' : 'text-destructive')}>%{margin.toFixed(1)}</span>;
      },
    },
    {
      key: 'stock_status',
      header: 'Durum',
      render: (row) => {
        if (row.quantity === 0) return <span className="badge-rose">Tükendi</span>;
        if (row.quantity <= 2) return <span className="badge-amber">Kritik</span>;
        return <span className="badge-emerald">Normal</span>;
      },
    },
    {
      key: 'actions',
      header: 'İşlemler',
      headerClassName: 'w-20',
      render: (row) => canEdit ? (
        <div className="flex items-center gap-1 justify-end">
          <Link href={`/devices/bulk/${row.id}`}>
            <Button size="sm" variant="ghost" className="h-7 w-7 p-0 hover:text-primary" title="Geçmişi İncele">
              <BarChart3 className="h-3.5 w-3.5" />
            </Button>
          </Link>
          <Button
            size="sm"
            variant="ghost"
            className="h-7 w-7 p-0 hover:text-primary"
            title="Barkod Yazdır"
            onClick={() => onPrintBarcode({
              brand: row.brand,
              model: row.model,
              barcode: row.barcode || `${row.id}`,
              selling_price: row.selling_price
            })}
          >
            <BarcodeIcon className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => { setEditTarget(row); setShowForm(true); }}>
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          {isAdmin && (
            <Button size="sm" variant="ghost" className="h-7 w-7 p-0 hover:text-destructive" onClick={() => setDeleteTarget(row)}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      ) : null,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border/60"><CardContent className="p-4"><p className="text-xs text-muted-foreground">Toplam SKU</p><p className="text-3xl font-bold mt-1">{meta.total}</p></CardContent></Card>
        <Card className="border-border/60"><CardContent className="p-4"><p className="text-xs text-muted-foreground">Stok Değeri</p><p className="text-2xl font-bold mt-1 text-primary">{<Money amount={totalValue} layout="vertical" />}</p></CardContent></Card>
        <Card className="border-border/60"><CardContent className="p-4"><p className="text-xs text-muted-foreground">Kritik Stok</p><p className="text-3xl font-bold mt-1 text-warning">{lowStock}</p></CardContent></Card>
        <Card className="border-border/60"><CardContent className="p-4"><p className="text-xs text-muted-foreground">Tükenen</p><p className="text-3xl font-bold mt-1 text-destructive">{data.filter((p) => p.quantity === 0).length}</p></CardContent></Card>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Marka, model, barkod, kategori..." className="pl-9 pr-10" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Button
            size="icon"
            variant="ghost"
            className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-primary"
            onClick={() => setIsScannerOpen(true)}
          >
            <Camera className="h-4 w-4" />
          </Button>
        </div>
        {canEdit && (
          <Button className="gap-2" onClick={() => { setEditTarget(null); setShowForm(true); }}>
            <Plus className="h-4 w-4" />Yeni Ürün
          </Button>
        )}
      </div>

      <DataTable
        columns={columns}
        data={data}
        isLoading={isLoading}
        emptyText="Ürün bulunamadı"
        emptyIcon={<Package className="h-8 w-8 text-muted-foreground/40" />}
        rowKey={(r) => r.id}
        tableId="bulk_products"
        page={page}
        limit={limit}
      />
      <PaginationBar page={page} totalPages={meta.totalPages} onPageChange={goToPage} limit={limit} onLimitChange={changeLimit} />

      <BarcodeScanner
        open={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScan={(code) => {
          setSearch(code);
          setIsScannerOpen(false);
        }}
      />

      {showForm && (
        <BulkProductFormModal
          product={editTarget}
          onClose={() => { setShowForm(false); setEditTarget(null); }}
          onSuccess={() => { refetch(); setShowForm(false); setEditTarget(null); }}
        />
      )}

      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Ürünü sil?</AlertDialogTitle>
            <AlertDialogDescription><strong>{deleteTarget?.brand} {deleteTarget?.model}</strong> ürünü soft-delete ile silinecek.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>İptal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90" disabled={isDeleting}>
              {isDeleting && <Loader2 className="h-4 w-4 animate-spin mr-1" />}Sil
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  USED PRODUCTS TAB
// ══════════════════════════════════════════════════════════════
function SingleDevicesTab({
  canEdit,
  isAdmin,
  onPrintBarcode
}: {
  canEdit: boolean;
  isAdmin: boolean;
  onPrintBarcode: (p: any) => void;
}) {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [editTarget, setEditTarget] = useState<SingleDevice | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SingleDevice | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  interface SingleDeviceStats { totalInStock: number; totalStockValue: number; totalSold: number }
  const { data, meta, page, isLoading, goToPage, refetch, limit, changeLimit, stats } = usePagination<SingleDevice, SingleDeviceStats>('/single-devices', { status: statusFilter || undefined, search: search || undefined }, { initialLimit: 15 });
  const s = stats as SingleDeviceStats | null;


  const statusCounts = {
    IN_STOCK: data.filter((p) => p.status === 'IN_STOCK').length,
    SOLD: data.filter((p) => p.status === 'SOLD').length,
    RETURNED: data.filter((p) => p.status === 'RETURNED').length,
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await api.delete(`/single-devices/${deleteTarget.id}`);
      toast.success('Cihaz başarıyla silindi');
      refetch();
      setDeleteTarget(null);
    } catch (e: unknown) {
      const errorMsg = e as { response?: { data?: { message?: string } } };
      toast.error(errorMsg?.response?.data?.message || 'Silme işlemi başarısız');
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: ColumnDef<SingleDevice>[] = [
    {
      key: 'device',
      header: 'Cihaz',
      render: (row) => (
        <div>
          <div className="flex items-center gap-2">
            <p className="font-semibold">{row.name}</p>
            {row.device_condition === 'NEW' && <span className="badge-emerald text-[10px] h-4 px-1.5 py-0">Sıfır</span>}
            {row.device_condition === 'USED' && <span className="badge-slate text-[10px] h-4 px-1.5 py-0">İkinci El</span>}
            {row.device_condition === 'DISPLAY' && <span className="badge-amber text-[10px] h-4 px-1.5 py-0">Teşhir</span>}
          </div>
          <p className="text-xs font-mono text-muted-foreground">
            IMEI: {row.imei}
            {row.capacity && <span className="ml-2 font-bold text-primary">| {row.capacity}</span>}
          </p>
        </div>
      ),
    },
    {
      key: 'battery_health',
      header: 'Batarya',
      render: (row) => row.battery_health
        ? (
          <span className={cn(
            'flex items-center gap-1 text-sm font-semibold',
            row.battery_health >= 80 ? 'text-success' : row.battery_health >= 60 ? 'text-warning' : 'text-destructive',
          )}>
            <BatteryMedium className="h-3.5 w-3.5" />
            %{row.battery_health}
          </span>
        )
        : <span className="text-muted-foreground text-sm">—</span>,
    },
    {
      key: 'condition_note',
      header: 'Durum Notu',
      render: (row) => <span className="text-sm text-muted-foreground truncate max-w-xs">{row.condition_note ?? '—'}</span>,
    },
    {
      key: 'purchase_price',
      header: 'Alış',
      render: (row) => <span className="text-sm text-muted-foreground">{<Money amount={row.purchase_price} />}</span>,
    },

    {
      key: 'status',
      header: 'Stok Durumu',
      render: (row) => {
        const cls: Record<string, string> = { IN_STOCK: 'badge-emerald', SOLD: 'badge-slate', RETURNED: 'badge-amber' };
        const lbl: Record<string, string> = { IN_STOCK: 'Stokta', SOLD: 'Satıldı', RETURNED: 'İade' };
        return <span className={cls[row.status] ?? 'badge-slate'}>{lbl[row.status] ?? row.status}</span>;
      },
    },
    {
      key: 'actions',
      header: 'İşlemler',
      headerClassName: 'w-24',
      render: (row) => (
        <div className="flex items-center gap-1 justify-end">
          <Link href={`/devices/${row.id}`}>
            <Button size="sm" variant="ghost" className="h-7 w-7 p-0 hover:text-primary" title="Geçmişi İncele">
              <BarChart3 className="h-3.5 w-3.5" />
            </Button>
          </Link>
          {row.imei || row.id ? (
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 p-0 hover:text-primary"
              title="Barkod Yazdır"
              onClick={() => onPrintBarcode({
                brand: row.name,
                model: '',
                barcode: row.imei || '',
                imei: row.imei || undefined,
                capacity: row.capacity || undefined,
                selling_price: row.purchase_price,
                condition: row.device_condition === 'NEW' ? 'Sıfır' : row.device_condition === 'USED' ? '2. El' : 'Teşhir',
                batteryHealth: row.battery_health || undefined,
                specs: row.specs || undefined
              })}
            >
              <BarcodeIcon className="h-3.5 w-3.5" />
            </Button>
          ) : null}
          {canEdit && (
            <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => { setEditTarget(row); setShowForm(true); }}>
              <Edit2 className="h-3.5 w-3.5" />
            </Button>
          )}
          {isAdmin && row.status === 'IN_STOCK' && (
            <Button size="sm" variant="ghost" className="h-7 w-7 p-0 hover:text-destructive" onClick={() => setDeleteTarget(row)}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="border-border/60"><CardContent className="p-4"><p className="text-xs text-muted-foreground">Toplam Stok</p><p className="text-3xl font-bold mt-1 text-emerald-600">{s?.totalInStock ?? '...'}</p></CardContent></Card>
        <Card className="border-border/60"><CardContent className="p-4"><p className="text-xs text-muted-foreground">Stok Değeri</p><div className="text-2xl font-bold mt-1 text-primary">{s ? <Money amount={s.totalStockValue} layout="vertical" /> : '...'}</div></CardContent></Card>
        <Card className="border-border/60"><CardContent className="p-4"><p className="text-xs text-muted-foreground">Toplam Satılan</p><p className="text-3xl font-bold mt-1 text-blue-600">{s?.totalSold ?? '...'}</p></CardContent></Card>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Cihaz adı veya IMEI..." className="pl-9 pr-10" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Button
            size="icon"
            variant="ghost"
            className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-primary"
            onClick={() => setIsScannerOpen(true)}
          >
            <Camera className="h-4 w-4" />
          </Button>
        </div>
        {/* Status quick filters */}
        <div className="flex gap-1">
          {(['', 'IN_STOCK', 'SOLD', 'RETURNED'] as const).map((s) => (
            <Button
              key={s}
              size="sm"
              variant={statusFilter === s ? 'default' : 'outline'}
              className="h-8 text-xs px-3"
              onClick={() => setStatusFilter(s)}
            >
              {s === '' ? 'Tümü' : s === 'IN_STOCK' ? 'Stokta' : s === 'SOLD' ? 'Satıldı' : 'İade'}
            </Button>
          ))}
        </div>
        {canEdit && (
          <Button size="sm" className="gap-2 h-8" onClick={() => { setEditTarget(null); setShowForm(true); }}>
            <Plus className="h-4 w-4" />Yeni Cihaz
          </Button>
        )}
      </div>

      <DataTable
        columns={columns}
        data={data}
        isLoading={isLoading}
        emptyText="Cihaz bulunamadı"
        emptyIcon={<Smartphone className="h-8 w-8 text-muted-foreground/40" />}
        rowKey={(r) => r.id}
        tableId="single_devices"
        page={page}
        limit={limit}
      />
      <PaginationBar page={page} totalPages={meta.totalPages} onPageChange={goToPage} limit={limit} onLimitChange={changeLimit} />

      <BarcodeScanner
        open={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScan={(code) => {
          setSearch(code);
          setIsScannerOpen(false);
        }}
      />

      {showForm && (
        <SingleDeviceFormModal
          product={editTarget}
          onClose={() => { setShowForm(false); setEditTarget(null); }}
          onSuccess={() => { refetch(); setShowForm(false); setEditTarget(null); }}
        />
      )}

      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cihazı sil?</AlertDialogTitle>
            <AlertDialogDescription>
              <strong>{deleteTarget?.name}</strong> (IMEI: {deleteTarget?.imei}) envanterden kalıcı olarak (soft-delete) silinecek.
              Bu işlem sadece stoktaki ürünler için yapılabilir.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>İptal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90" disabled={isDeleting}>
              {isDeleting && <Loader2 className="h-4 w-4 animate-spin mr-1" />}Sil
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ─── New Product Form ─────────────────────────────────────────
function BulkProductFormModal({
  product,
  onClose,
  onSuccess,
}: {
  product: BulkProduct | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [brand, setBrand] = useState(product?.brand ?? '');
  const [model, setModel] = useState(product?.model ?? '');
  const [category, setCategory] = useState(product?.category ?? '');
  const [barcode, setBarcode] = useState(product?.barcode ?? '');
  const [purchasePrice, setPurchasePrice] = useState(product ? String(product.purchase_price) : '');
  const [sellingPrice, setSellingPrice] = useState(product ? String(product.selling_price) : '');
  const [quantity, setQuantity] = useState(product ? String(product.quantity) : '0');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!brand || !purchasePrice || !sellingPrice) { toast.error('Marka ve fiyatlar zorunlu'); return; }
    setIsSubmitting(true);
    try {
      const body = {
        brand,
        model: model || undefined,
        category: category || undefined,
        barcode: barcode || undefined,
        purchase_price: parseFloat(purchasePrice),
        selling_price: parseFloat(sellingPrice),
        quantity: parseInt(quantity) || 0,
      };
      if (product) {
        await api.patch(`/bulk-products/${product.id}`, body);
      } else {
        await api.post('/bulk-products', body);
      }
      onSuccess();
    } catch (e: unknown) {
      const errorMsg = e as { response?: { data?: { message?: string } } };
      setError(errorMsg?.response?.data?.message ?? 'İşlem başarısız');
    } finally { setIsSubmitting(false); }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{product ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4 py-2">
          <div className="form-field"><Label>Marka / İsim *</Label><Input value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Apple veya Şarj Cihazı" /></div>
          <div className="form-field"><Label>Model</Label><Input value={model} onChange={(e) => setModel(e.target.value)} placeholder="iPhone 15 Pro (Opsiyonel)" /></div>
          <div className="form-field"><Label>Kategori</Label><Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Telefon (Opsiyonel)" /></div>
          <div className="form-field"><Label>Barkod</Label><Input value={barcode} onChange={(e) => setBarcode(e.target.value)} placeholder={product ? "Barkod" : "Otomatik Üretilecek"} disabled={!product} /></div>
          <div className="form-field"><Label>Alış Fiyatı (₺) *</Label><Input type="number" value={purchasePrice} onChange={(e) => setPurchasePrice(e.target.value)} /></div>
          <div className="form-field"><Label>Satış Fiyatı (₺) *</Label><Input type="number" value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} /></div>
          <div className="form-field col-span-2">
            <Label>{product ? 'Stok Adedi (Güncelleme stok hareketi oluşturur)' : 'Başlangıç Stok'}</Label>
            <Input type="number" min="0" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
          </div>
          {purchasePrice && sellingPrice && (
            <div className="col-span-2 flex items-center gap-2 rounded-xl bg-muted/40 p-3 text-sm">
              <BarChart3 className="h-4 w-4 text-primary shrink-0" />
              <span className="text-muted-foreground">Kâr Marjı:</span>
              <span className="font-bold text-primary">
                %{(((parseFloat(sellingPrice) - parseFloat(purchasePrice)) / parseFloat(purchasePrice)) * 100).toFixed(1)}
              </span>
              <span className="text-muted-foreground ml-2">({<Money amount={parseFloat(sellingPrice) - parseFloat(purchasePrice)} />} / adet)</span>
            </div>
          )}
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>İptal</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="gap-2">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            {product ? 'Güncelle' : 'Ekle'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Used Product Form Modal ──────────────────────────────────
function SingleDeviceFormModal({
  product,
  onClose,
  onSuccess,
}: {
  product: SingleDevice | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [name, setName] = useState(product?.name ?? '');
  const [imei, setImei] = useState(product?.imei ?? '');
  const [deviceCondition, setDeviceCondition] = useState(product?.device_condition ?? 'USED');
  const [conditionNote, setConditionNote] = useState(product?.condition_note ?? '');
  const [batteryHealth, setBatteryHealth] = useState(product?.battery_health ? String(product.battery_health) : '');
  const [capacity, setCapacity] = useState(product?.capacity ?? '');
  const [warranty, setWarranty] = useState(product?.warranty ?? '');
  const [purchasePrice, setPurchasePrice] = useState(product ? String(product.purchase_price) : '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!name || !imei || !purchasePrice) {
      toast.error('İsim, IMEI ve alış fiyatı zorunludur.');
      return;
    }
    setIsSubmitting(true);
    try {
      const body = {
        name,
        imei: imei || undefined,
        capacity: capacity || undefined,
        warranty: warranty || undefined,
        device_condition: deviceCondition,
        condition_note: conditionNote || undefined,
        battery_health: batteryHealth ? parseInt(batteryHealth) : undefined,
        purchase_price: parseFloat(purchasePrice),
      };

      if (product) {
        await api.patch(`/single-devices/${product.id}`, body);
      } else {
        await api.post(`/single-devices`, body);
      }
      onSuccess();
    } catch (e: unknown) {
      const errorMsg = e as { response?: { data?: { message?: string } } };
      setError(errorMsg?.response?.data?.message ?? 'İşlem başarısız');
    } finally { setIsSubmitting(false); }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{product ? 'Cihaz Düzenle' : 'Yeni İkinci El Cihaz'}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-2">
          {product && product.imei && (
            <div className="rounded-xl bg-muted/30 p-3 text-sm">
              <p className="font-medium">{product.name}</p>
              <p className="text-xs font-mono text-muted-foreground">IMEI: {product.imei}</p>
            </div>
          )}
          {!product && (
            <div className="form-field">
              <Label>IMEI / Seri Numarası *</Label>
              <Input value={imei} onChange={(e) => setImei(e.target.value)} placeholder="IMEI / Seri Numarası" />
            </div>
          )}
          <div className="form-field"><Label>Cihaz Adı / Model *</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Airpods Pro 2 veya iPhone 13" /></div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-field">
              <Label>Hafıza (GB/TB)</Label>
              <Select value={capacity} onValueChange={setCapacity}>
                <SelectTrigger><SelectValue placeholder="Seçiniz" /></SelectTrigger>
                <SelectContent>
                  {['16GB', '32GB', '64GB', '128GB', '256GB', '512GB', '1TB', '2TB'].map(v => (
                    <SelectItem key={v} value={v}>{v}</SelectItem>
                  ))}
                  <SelectItem value="Yok">Yok</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="form-field">
              <Label>Garanti Durumu</Label>
              <Input value={warranty} onChange={(e) => setWarranty(e.target.value)} placeholder="12 Ay, Yok, vs." />
            </div>
          </div>

          <div className="form-field">
            <Label>Kozmetik Durum</Label>
            <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background" value={deviceCondition} onChange={(e) => setDeviceCondition(e.target.value as DeviceCondition)}>
              <option value="NEW">Sıfır</option>
              <option value="USED">İkinci El</option>
              <option value="DISPLAY">Teşhir</option>
            </select>
          </div>

          <div className="form-field"><Label>Alış Fiyatı (₺) *</Label><Input type="number" value={purchasePrice} onChange={(e) => setPurchasePrice(e.target.value)} /></div>

          <div className="grid grid-cols-1 gap-3">
            <div className="form-field"><Label>Batarya (%)</Label><Input type="number" value={batteryHealth} onChange={(e) => setBatteryHealth(e.target.value)} /></div>
          </div>
          <div className="form-field"><Label>Durum Notu (Çizik, tamir vs.)</Label><Input value={conditionNote} onChange={(e) => setConditionNote(e.target.value)} placeholder="İyi durum, ekran sıfır..." /></div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>İptal</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="gap-2">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            {product ? 'Güncelle' : 'Ekle'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
