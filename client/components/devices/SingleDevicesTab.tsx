'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Smartphone, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Loader2, 
  BatteryMedium,
  BarChart3, 
  Barcode as BarcodeIcon,
  CheckCircle2,
  Download,
  RotateCcw,
  AlertCircle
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { PaginationBar } from '@/components/ui/pagination';
import { Money } from '@/components/ui/money';
import { BarcodeScanner } from '@/components/barcode-scanner';
import { InventoryFilterBar } from '@/components/inventory/InventoryFilterBar';
import { usePagination } from '@/hooks/usePagination';
import { useUndo } from '@/contexts/UndoContext';
import api from '@/lib/axios';
import { SingleDevice, Supplier, DeviceCondition } from '@/lib/types';
import { cn } from '@/lib/utils';

export function SingleDevicesTab({
  canEdit,
  isAdmin,
  onPrintBarcode
}: {
  canEdit: boolean;
  isAdmin: boolean;
  onPrintBarcode: (p: any) => void;
}) {
  const { pushUndoAction } = useUndo();
  const [filters, setFilters] = useState<Record<string, string | number | undefined>>({});
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [editTarget, setEditTarget] = useState<SingleDevice | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SingleDevice | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [unpaidDeviceError, setUnpaidDeviceError] = useState<{
    device: SingleDevice;
    message: string;
  } | null>(null);
  const [isProcessingResolution, setIsProcessingResolution] = useState(false);

  const handleExportExcel = async () => {
    setIsExporting(true);
    try {
      const response = await api.post(
        '/single-devices/export',
        filters,
        { responseType: 'blob' }
      );
      
      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `tekil_cihazlar_${Date.now()}.xlsx`);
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

  interface SingleDeviceStats { totalInStock: number; totalStockValue: number; totalSold: number }
  const { data, meta, page, isLoading, goToPage, refetch, limit, changeLimit, stats } = usePagination<SingleDevice, SingleDeviceStats>(
    '/single-devices', 
    filters,
    { initialLimit: 15 }
  );
  const s = stats as SingleDeviceStats | null;

  useEffect(() => {
    api.get('/suppliers?limit=1000').then(res => setSuppliers(res.data.data || []));
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await api.delete(`/single-devices/${deleteTarget.id}`);
      pushUndoAction('Cihaz başarıyla silindi!', () => {
        refetch();
      });
      refetch();
      setDeleteTarget(null);
    } catch (e: any) {
      const msg = e?.response?.data?.message || '';
      if (msg.includes('Cihazı doğrudan silemezsiniz') || msg.includes('LOST') || msg.includes('SCRAPPED')) {
        setUnpaidDeviceError({
          device: deleteTarget,
          message: msg,
        });
        setDeleteTarget(null);
      } else {
        toast.error(msg || 'Silme işlemi başarısız');
      }
    } finally { setIsDeleting(false); }
  };

  const handleResolveDelete = async (type: 'LOST' | 'SCRAPPED') => {
    if (!unpaidDeviceError) return;
    setIsProcessingResolution(true);
    try {
      await api.delete(`/single-devices/${unpaidDeviceError.device.id}?type=${type}`);
      pushUndoAction(`Cihaz başarıyla ${type === 'LOST' ? 'kayıp' : 'hurda/zayiat'} olarak stoktan düşüldü!`, () => {
        refetch();
      });
      refetch();
      setUnpaidDeviceError(null);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'İşlem başarısız');
    } finally {
      setIsProcessingResolution(false);
    }
  };

  const handleCancelPurchase = async (purchaseId: number) => {
    if (!confirm(`Dikkat: #${purchaseId} nolu alım faturasını iptal etmek istediğinize emin misiniz? Bu işlem faturadaki tüm ürünleri stoktan düşecek ve tedarikçi borcunu güncelleyecektir.`)) {
      return;
    }
    setIsProcessingResolution(true);
    try {
      await api.patch(`/purchases/${purchaseId}/cancel`);
      toast.success('Alım faturası ve bağlı işlemler başarıyla iptal edildi.');
      refetch();
      setUnpaidDeviceError(null);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Fatura iptal edilemedi.');
    } finally {
      setIsProcessingResolution(false);
    }
  };

  const columns: ColumnDef<SingleDevice>[] = [
    {
      key: 'device',
      header: 'Cihaz',
      render: (row) => (
        <div className="animate-fade-in-up">
          <div className="flex items-center gap-2">
            <Link href={`/devices/${row.id}`} className="font-bold text-sm tracking-tight hover:text-primary transition-colors cursor-pointer">
              {row.name}
            </Link>
            {row.device_condition === 'NEW' && <span className="badge-emerald text-[9px] font-black uppercase px-1.5 py-0">Sıfır</span>}
            {row.device_condition === 'USED' && <span className="badge-slate text-[9px] font-black uppercase px-1.5 py-0">İkinci El</span>}
            {row.device_condition === 'DISPLAY' && <span className="badge-amber text-[9px] font-black uppercase px-1.5 py-0">Teşhir</span>}
          </div>
          <p className="text-[11px] font-mono text-muted-foreground mt-0.5">
            IMEI: {row.imei}
            {row.capacity && <span className="ml-2 font-black text-primary/70">| {row.capacity}</span>}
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
            'flex items-center gap-1 text-xs font-black tabular-nums',
            row.battery_health >= 80 ? 'text-emerald-600' : row.battery_health >= 60 ? 'text-amber-600' : 'text-rose-600',
          )}>
            <BatteryMedium className="h-3.5 w-3.5" />
            %{row.battery_health}
          </span>
        )
        : <span className="text-muted-foreground text-[11px]">—</span>,
    },
    {
      key: 'purchase_price',
      header: 'Alış',
      render: (row) => <span className="text-sm font-black text-foreground"><Money amount={row.purchase_price} /></span>,
    },
    {
      key: 'status',
      header: 'Durum',
      render: (row) => {
        const cls: Record<string, string> = { IN_STOCK: 'badge-emerald', SOLD: 'badge-slate', RETURNED: 'badge-amber' };
        const lbl: Record<string, string> = { IN_STOCK: 'Stokta', SOLD: 'Satıldı', RETURNED: 'İade' };
        return <span className={cn(cls[row.status], "text-[10px] font-black uppercase")}>{lbl[row.status] ?? row.status}</span>;
      },
    },
    {
      key: 'actions',
      header: 'İşlemler',
      headerClassName: 'w-24',
      render: (row) => (
        <div className="flex items-center gap-1 justify-end">
          <Link href={`/devices/${row.id}`}>
            <Button size="sm" variant="ghost" className="h-8 w-8 p-0 hover:text-primary hover:bg-primary/5">
              <BarChart3 className="h-4 w-4" />
            </Button>
          </Link>
          <Button
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0 hover:text-primary hover:bg-primary/5"
            onClick={() => onPrintBarcode({
              brand: row.name,
              model: '',
              barcode: row.imei || '',
              imei: row.imei || undefined,
              capacity: row.capacity || undefined,
              selling_price: row.purchase_price,
              condition: row.device_condition === 'NEW' ? 'Sıfır' : row.device_condition === 'USED' ? '2. El' : 'Teşhir',
              batteryHealth: row.battery_health || undefined
            })}
          >
            <BarcodeIcon className="h-4 w-4" />
          </Button>
          {canEdit && (
            <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => { setEditTarget(row); setShowForm(true); }}>
              <Edit2 className="h-4 w-4" />
            </Button>
          )}
          {isAdmin && row.status === 'IN_STOCK' && (
            <Button size="sm" variant="ghost" className="h-8 w-8 p-0 hover:text-destructive hover:bg-destructive/5" onClick={() => setDeleteTarget(row)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6 animate-fade-in-up">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 stagger-1">
        <Card className="border-border/60 shadow-sm hover-lift"><CardContent className="p-5"><p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Stokta Mevcut</p><p className="text-2xl sm:text-3xl font-black mt-2 tracking-tighter text-emerald-600">{s?.totalInStock ?? '...'}</p></CardContent></Card>
        <Card className="border-border/60 shadow-sm hover-lift"><CardContent className="p-5"><p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Stok Değeri</p><div className="text-xl sm:text-2xl font-black mt-2 tracking-tighter text-primary">{s ? <Money amount={s.totalStockValue} /> : '...'}</div></CardContent></Card>
        <Card className="border-border/60 shadow-sm hover-lift"><CardContent className="p-5"><p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Toplam Satılan</p><p className="text-2xl sm:text-3xl font-black mt-2 tracking-tighter text-blue-600">{s?.totalSold ?? '...'}</p></CardContent></Card>
      </div>

      <div className="stagger-2">
        <InventoryFilterBar
          search={filters.search as string}
          onSearch={(v) => setFilters(p => ({ ...p, search: v || undefined }))}
          imei={filters.imei as string}
          onImei={(v) => setFilters(p => ({ ...p, imei: v || undefined }))}
          status={filters.status as string}
          onStatus={(v) => setFilters(p => ({ ...p, status: v === 'all' ? undefined : v }))}
          condition={filters.deviceCondition as string}
          onCondition={(v) => setFilters(p => ({ ...p, deviceCondition: v === 'all' ? undefined : v }))}
          supplierId={filters.supplierId as string}
          onSupplierId={(v) => setFilters(p => ({ ...p, supplierId: v === 'all' ? undefined : v }))}
          suppliers={suppliers.map(sup => ({ value: String(sup.id), label: sup.name }))}
          minBattery={filters.minBattery as string}
          onMinBattery={(v) => setFilters(p => ({ ...p, minBattery: v || undefined }))}
          maxBattery={filters.maxBattery as string}
          onMaxBattery={(v) => setFilters(p => ({ ...p, maxBattery: v || undefined }))}
          activeFilterCount={Object.entries(filters).filter(([k, v]) => v !== undefined && v !== '' && v !== 'all' && k !== 'page' && k !== 'limit').length}
          onReset={() => setFilters({})}
          onCameraClick={() => setIsScannerOpen(true)}
          actionButton={(
            <div className="flex items-center gap-2 w-full sm:w-auto">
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
                  <span className="hidden sm:inline">Yeni Cihaz Girişi</span>
                  <span className="sm:hidden">Yeni Cihaz</span>
                </Button>
              )}
            </div>
          )}
        />
      </div>

      <div className="stagger-3 border rounded-3xl overflow-hidden bg-white shadow-sm">
        <DataTable
          columns={columns}
          data={data}
          isLoading={isLoading}
          emptyText="Cihaz bulunamadı"
          emptyIcon={<Smartphone className="h-10 w-10 text-muted-foreground/20" />}
          rowKey={(r) => r.id}
          tableId="single_devices"
        />
      </div>
      
      <PaginationBar page={page} totalPages={meta.totalPages} onPageChange={goToPage} limit={limit} onLimitChange={changeLimit} />

      <BarcodeScanner open={isScannerOpen} onClose={() => setIsScannerOpen(false)} onScan={(code) => { setFilters(p => ({ ...p, search: code })); setIsScannerOpen(false); }} />

      {showForm && (
        <SingleDeviceFormModal
          product={editTarget}
          onClose={() => { setShowForm(false); setEditTarget(null); }}
          onSuccess={() => { refetch(); setShowForm(false); setEditTarget(null); }}
        />
      )}

      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-black text-xl tracking-tight">Cihazı Sil?</AlertDialogTitle>
            <AlertDialogDescription className="text-sm font-medium"><strong>{deleteTarget?.name}</strong> (IMEI: {deleteTarget?.imei}) envanterden kalıcı olarak silinecek.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="rounded-xl font-bold">İptal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90 rounded-xl font-bold" disabled={isDeleting}>
              {isDeleting ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Trash2 className="h-4 w-4 mr-1" />} Sil
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {unpaidDeviceError && (() => {
        const message = unpaidDeviceError.message;
        const purchaseIdMatch = message.match(/#(\d+)\s+nolu/);
        const purchaseId = purchaseIdMatch ? parseInt(purchaseIdMatch[1]) : null;
        const supplierMatch = message.match(/ile\s+(.*?)\s+tedarikçisinden/);
        const supplierName = supplierMatch ? supplierMatch[1] : 'Tedarikçi';
        const debtMatch = message.match(/Kalan Borç:\s*(.*?)\s*TL/);
        const debtAmount = debtMatch ? debtMatch[1] : '';

        return (
          <Dialog open={!!unpaidDeviceError} onOpenChange={() => setUnpaidDeviceError(null)}>
            <DialogContent className="sm:max-w-md rounded-3xl border-border/80 shadow-2xl">
              <DialogHeader>
                <div className="flex items-center gap-2 text-rose-600 mb-2">
                  <AlertCircle className="h-6 w-6 stroke-[2.5]" />
                  <DialogTitle className="font-black text-xl tracking-tight text-rose-950 dark:text-rose-50">
                    Borçlu Ürün Silme Koruması
                  </DialogTitle>
                </div>
              </DialogHeader>
              <div className="flex flex-col gap-4 py-2">
                <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/20 text-rose-900 dark:text-rose-100 border border-rose-100 dark:border-rose-950/50 text-xs font-medium leading-relaxed">
                  Bu cihaz, <span className="font-bold">{supplierName}</span> tedarikçisinden borçlu olarak alınmıştır. 
                  {debtAmount && <span> Faturaya ait kalan borç: <span className="font-extrabold text-rose-700 dark:text-rose-400">{debtAmount} TL</span>'dir.</span>} 
                  Cihazı doğrudan silemezsiniz. Lütfen alımı iptal edin veya cihazı zayiat/fire olarak stoktan düşürün.
                </div>
                
                <div className="flex flex-col gap-2">
                  {purchaseId && (isAdmin || canEdit) && (
                    <Button 
                      variant="outline" 
                      onClick={() => handleCancelPurchase(purchaseId)} 
                      disabled={isProcessingResolution}
                      className="w-full justify-start text-left py-6 rounded-2xl border-rose-200 hover:bg-rose-50 hover:text-rose-700 text-rose-900 gap-3 font-semibold transition-all group"
                    >
                      <div className="p-1.5 bg-rose-100 dark:bg-rose-900 rounded-lg group-hover:bg-rose-200 transition-colors">
                        <RotateCcw className="h-4 w-4 text-rose-700" />
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-black uppercase tracking-wider">Seçenek 1: Alımı İptal Et</div>
                        <div className="text-[11px] font-normal text-muted-foreground mt-0.5">#{purchaseId} nolu faturayı tamamen iptal et. Borç düşer.</div>
                      </div>
                    </Button>
                  )}

                  <Button 
                    variant="outline" 
                    onClick={() => handleResolveDelete('LOST')} 
                    disabled={isProcessingResolution}
                    className="w-full justify-start text-left py-6 rounded-2xl hover:bg-orange-50 hover:text-orange-700 text-orange-900 border-orange-200 gap-3 font-semibold transition-all group"
                  >
                    <div className="p-1.5 bg-orange-100 dark:bg-orange-950 rounded-lg group-hover:bg-orange-200 transition-colors">
                      <AlertCircle className="h-4 w-4 text-orange-700" />
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-black uppercase tracking-wider">Seçenek 2: Kayıp Olarak Düş (LOST)</div>
                      <div className="text-[11px] font-normal text-muted-foreground mt-0.5">Cihaz statüsü kayıp (LOST) olur, borç kaydı korunur.</div>
                    </div>
                  </Button>

                  <Button 
                    variant="outline" 
                    onClick={() => handleResolveDelete('SCRAPPED')} 
                    disabled={isProcessingResolution}
                    className="w-full justify-start text-left py-6 rounded-2xl hover:bg-amber-50 hover:text-amber-700 text-amber-900 border-amber-200 gap-3 font-semibold transition-all group"
                  >
                    <div className="p-1.5 bg-amber-100 dark:bg-amber-950 rounded-lg group-hover:bg-amber-200 transition-colors">
                      <Trash2 className="h-4 w-4 text-amber-700" />
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-black uppercase tracking-wider">Seçenek 3: Hurda/Zayiat Olarak Düş (SCRAPPED)</div>
                      <div className="text-[11px] font-normal text-muted-foreground mt-0.5">Cihaz statüsü hurda (SCRAPPED) olur, borç kaydı korunur.</div>
                    </div>
                  </Button>
                </div>
              </div>
              <DialogFooter className="sm:justify-end border-t pt-3">
                <Button 
                  variant="ghost" 
                  onClick={() => setUnpaidDeviceError(null)} 
                  disabled={isProcessingResolution}
                  className="rounded-xl font-bold h-10 text-muted-foreground hover:text-foreground"
                >
                  Kapat
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        );
      })()}
    </div>
  );
}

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

  const handleSubmit = async () => {
    if (!name || !imei || !purchasePrice) { toast.error('İsim, IMEI ve alış fiyatı zorunludur.'); return; }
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
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? 'İşlem başarısız');
    } finally { setIsSubmitting(false); }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md rounded-3xl">
        <DialogHeader>
          <DialogTitle className="font-black text-2xl tracking-tighter">{product ? 'Cihaz Düzenle' : 'Yeni Tekil Cihaz'}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-4">
          {!product && (
            <div className="form-field"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">IMEI / Seri Numarası *</Label><Input value={imei} onChange={(e) => setImei(e.target.value)} className="h-11 font-mono font-bold rounded-xl" /></div>
          )}
          <div className="form-field"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Cihaz Adı / Model *</Label><Input value={name} onChange={(e) => setName(e.target.value)} className="h-11 font-bold rounded-xl" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="form-field">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Hafıza</Label>
              <Select value={capacity} onValueChange={setCapacity}>
                <SelectTrigger className="h-11 rounded-xl font-bold"><SelectValue placeholder="Seç" /></SelectTrigger>
                <SelectContent>
                  {['64GB', '128GB', '256GB', '512GB', '1TB'].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="form-field"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Garanti</Label><Input value={warranty} onChange={(e) => setWarranty(e.target.value)} className="h-11 rounded-xl font-bold" /></div>
          </div>
          <div className="form-field">
            <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Kozmetik Durum</Label>
            <select className="flex h-11 w-full rounded-xl border border-input bg-white px-3 py-2 text-sm font-bold shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" value={deviceCondition} onChange={(e) => setDeviceCondition(e.target.value as DeviceCondition)}>
              <option value="NEW">Sıfır</option>
              <option value="USED">İkinci El</option>
              <option value="DISPLAY">Teşhir</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="form-field"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Alış Fiyatı (₺) *</Label><Input type="number" value={purchasePrice} onChange={(e) => setPurchasePrice(e.target.value)} className="h-11 font-black rounded-xl" /></div>
            <div className="form-field"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Batarya (%)</Label><Input type="number" value={batteryHealth} onChange={(e) => setBatteryHealth(e.target.value)} className="h-11 font-black rounded-xl" /></div>
          </div>
          <div className="form-field"><Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Durum Notu</Label><Input value={conditionNote} onChange={(e) => setConditionNote(e.target.value)} className="h-11 font-bold rounded-xl" /></div>
        </div>
        <DialogFooter className="gap-3">
          <Button variant="outline" onClick={onClose} className="rounded-xl font-bold h-12">İptal</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="rounded-xl font-black h-12 gap-2 shadow-lg shadow-primary/20">
            {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <CheckCircle2 className="h-5 w-5" />}
            {product ? 'GÜNCELLE' : 'CİHAZI KAYDET'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
