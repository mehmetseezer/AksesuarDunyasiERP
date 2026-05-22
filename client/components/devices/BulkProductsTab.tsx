'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { 
  Package, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Loader2, 
  BarChart3, 
  Barcode as BarcodeIcon,
  Camera,
  CheckCircle2,
  Download
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from '@/components/ui/dialog';
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle 
} from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { PaginationBar } from '@/components/ui/pagination';
import { Money } from '@/components/ui/money';
import { BarcodeScanner } from '@/components/barcode-scanner';
import { usePagination } from '@/hooks/usePagination';
import api from '@/lib/axios';
import { BulkProduct } from '@/lib/types';
import { cn } from '@/lib/utils';

export function BulkProductsTab({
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
  const [isExporting, setIsExporting] = useState(false);

  const handleExportExcel = async () => {
    setIsExporting(true);
    try {
      const response = await api.post(
        '/bulk-products/export',
        { search: search || undefined },
        { responseType: 'blob' }
      );
      
      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `toptan_urunler_${Date.now()}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Excel raporu başarıyla indirildi');
    } catch (e: any) {
      toast.error('Rapor indirilirken bir hata oluştu');
    } finally {
      setIsExporting(false);
    }
  };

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
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Silme işlemi başarısız');
    } finally { setIsDeleting(false); }
  };

  const columns: ColumnDef<BulkProduct>[] = [
    {
      key: 'product',
      header: 'Ürün',
      render: (row) => (
        <div className="animate-fade-in-up">
          <Link href={`/devices/bulk/${row.id}`} className="font-bold text-sm tracking-tight hover:text-primary transition-colors cursor-pointer">
            {row.brand} {row.model}
          </Link>
          <div className="flex flex-wrap gap-2 mt-1">
            {row.category && <span className="text-[10px] font-black uppercase text-primary/60 tracking-widest">{row.category}</span>}
            {row.barcode && <span className="text-[10px] font-mono text-muted-foreground bg-muted px-1 rounded">#{row.barcode}</span>}
          </div>
        </div>
      ),
    },
    {
      key: 'quantity',
      header: 'Stok',
      render: (row) => (
        <span className={cn(
          'text-base font-black tabular-nums',
          row.quantity === 0 ? 'text-destructive' : row.quantity <= 2 ? 'text-warning' : 'text-foreground',
        )}>
          {row.quantity}
        </span>
      ),
    },
    {
      key: 'purchase_price',
      header: 'Alış',
      render: (row) => <span className="text-sm font-medium text-muted-foreground"><Money amount={row.purchase_price} /></span>,
    },
    {
      key: 'selling_price',
      header: 'Satış',
      render: (row) => <span className="text-sm font-black text-primary"><Money amount={row.selling_price} /></span>,
    },
    {
      key: 'stock_status',
      header: 'Durum',
      render: (row) => {
        if (row.quantity === 0) return <span className="badge-rose text-[10px] font-black uppercase">Tükendi</span>;
        if (row.quantity <= 2) return <span className="badge-amber text-[10px] font-black uppercase">Kritik</span>;
        return <span className="badge-emerald text-[10px] font-black uppercase">Normal</span>;
      },
    },
    {
      key: 'actions',
      header: 'İşlemler',
      headerClassName: 'w-20',
      render: (row) => canEdit ? (
        <div className="flex items-center gap-1 justify-end">
          <Link href={`/devices/bulk/${row.id}`}>
            <Button size="sm" variant="ghost" className="h-8 w-8 p-0 hover:text-primary hover:bg-primary/5">
              <BarChart3 className="h-4 w-4" />
            </Button>
          </Link>
          <Button
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0 hover:text-primary hover:bg-primary/5"
            onClick={() => onPrintBarcode({
              brand: row.brand,
              model: row.model,
              barcode: row.barcode || `${row.id}`,
              selling_price: row.selling_price
            })}
          >
            <BarcodeIcon className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => { setEditTarget(row); setShowForm(true); }}>
            <Edit2 className="h-4 w-4" />
          </Button>
          {isAdmin && (
            <Button size="sm" variant="ghost" className="h-8 w-8 p-0 hover:text-destructive hover:bg-destructive/5" onClick={() => setDeleteTarget(row)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      ) : null,
    },
  ];

  return (
    <div className="flex flex-col gap-6 animate-fade-in-up">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 stagger-1">
        <Card className="border-border/60 shadow-sm hover-lift"><CardContent className="p-5"><p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Toplam SKU</p><p className="text-2xl sm:text-3xl font-black mt-2 tracking-tighter">{meta.total}</p></CardContent></Card>
        <Card className="border-border/60 shadow-sm hover-lift"><CardContent className="p-5"><p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Stok Değeri</p><div className="text-xl sm:text-2xl font-black mt-2 tracking-tighter text-primary"><Money amount={totalValue} /></div></CardContent></Card>
        <Card className="border-border/60 shadow-sm hover-lift"><CardContent className="p-5"><p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Kritik Stok</p><p className="text-2xl sm:text-3xl font-black mt-2 tracking-tighter text-warning">{lowStock}</p></CardContent></Card>
        <Card className="border-border/60 shadow-sm hover-lift"><CardContent className="p-5"><p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Tükenen</p><p className="text-2xl sm:text-3xl font-black mt-2 tracking-tighter text-destructive">{data.filter((p) => p.quantity === 0).length}</p></CardContent></Card>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4 stagger-2">
        <div className="relative flex-1 w-full group">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input placeholder="Marka, model, barkod, kategori..." className="pl-11 pr-12 h-12 rounded-2xl border-border/60 bg-white shadow-sm" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Button
            size="icon"
            variant="ghost"
            className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/5"
            onClick={() => setIsScannerOpen(true)}
          >
            <Camera className="h-5 w-5" />
          </Button>
        </div>
        <div className="flex w-full sm:w-auto items-center gap-2">
          <Button
            variant="outline"
            className="h-12 px-4 sm:px-5 rounded-2xl gap-2 font-bold bg-white border-border/60 shadow-sm hover:text-primary transition-colors flex-1 sm:flex-none"
            onClick={handleExportExcel}
            disabled={isExporting}
          >
            {isExporting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5" />}
            <span className="hidden sm:inline">Excel İndir</span>
            <span className="sm:hidden">Excel</span>
          </Button>
          {canEdit && (
            <Button className="h-12 px-4 sm:px-6 rounded-2xl gap-2 font-black shadow-lg shadow-primary/20 flex-1 sm:flex-none" onClick={() => { setEditTarget(null); setShowForm(true); }}>
              <Plus className="h-5 w-5" />
              <span className="hidden sm:inline">Yeni Ürün Tanımla</span>
              <span className="sm:hidden">Yeni Ürün</span>
            </Button>
          )}
        </div>
      </div>

      <div className="stagger-3 border rounded-3xl overflow-hidden bg-white shadow-sm">
        <DataTable
          columns={columns}
          data={data}
          isLoading={isLoading}
          emptyText="Ürün bulunamadı"
          emptyIcon={<Package className="h-10 w-10 text-muted-foreground/20" />}
          rowKey={(r) => r.id}
          tableId="bulk_products"
        />
      </div>
      
      <PaginationBar page={page} totalPages={meta.totalPages} onPageChange={goToPage} limit={limit} onLimitChange={changeLimit} />

      <BarcodeScanner open={isScannerOpen} onClose={() => setIsScannerOpen(false)} onScan={(code) => { setSearch(code); setIsScannerOpen(false); }} />

      {showForm && (
        <BulkProductFormModal
          product={editTarget}
          onClose={() => { setShowForm(false); setEditTarget(null); }}
          onSuccess={() => { refetch(); setShowForm(false); setEditTarget(null); }}
        />
      )}

      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-black text-xl tracking-tight">Ürünü Sil?</AlertDialogTitle>
            <AlertDialogDescription className="text-sm font-medium"><strong>{deleteTarget?.brand} {deleteTarget?.model}</strong> ürünü envanterden kaldırılacak.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="rounded-xl font-bold">İptal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90 rounded-xl font-bold" disabled={isDeleting}>
              {isDeleting ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Trash2 className="h-4 w-4 mr-1" />} Sil
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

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
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? 'İşlem başarısız');
    } finally { setIsSubmitting(false); }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg rounded-3xl">
        <DialogHeader>
          <DialogTitle className="font-black text-2xl tracking-tighter">{product ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-5 py-4">
          <div className="form-field"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Marka / İsim *</Label><Input value={brand} onChange={(e) => setBrand(e.target.value)} className="h-11 font-bold rounded-xl" /></div>
          <div className="form-field"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Model</Label><Input value={model} onChange={(e) => setModel(e.target.value)} className="h-11 font-bold rounded-xl" /></div>
          <div className="form-field"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Kategori</Label><Input value={category} onChange={(e) => setCategory(e.target.value)} className="h-11 font-bold rounded-xl" /></div>
          <div className="form-field"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Barkod</Label><Input value={barcode} onChange={(e) => setBarcode(e.target.value)} disabled={!product} className="h-11 font-mono font-bold rounded-xl" /></div>
          <div className="form-field"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Alış Fiyatı (₺) *</Label><Input type="number" value={purchasePrice} onChange={(e) => setPurchasePrice(e.target.value)} className="h-11 font-black rounded-xl" /></div>
          <div className="form-field"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Satış Fiyatı (₺) *</Label><Input type="number" value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} className="h-11 font-black rounded-xl text-primary" /></div>
          <div className="form-field col-span-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Stok Adedi</Label>
            <Input type="number" min="0" value={quantity} onChange={(e) => setQuantity(e.target.value)} className="h-12 font-black rounded-xl text-lg" />
          </div>
        </div>
        <DialogFooter className="gap-3">
          <Button variant="outline" onClick={onClose} className="rounded-xl font-bold h-12">İptal</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="rounded-xl font-black h-12 gap-2 shadow-lg shadow-primary/20">
            {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <CheckCircle2 className="h-5 w-5" />}
            {product ? 'GÜNCELLE' : 'ÜRÜNÜ KAYDET'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
