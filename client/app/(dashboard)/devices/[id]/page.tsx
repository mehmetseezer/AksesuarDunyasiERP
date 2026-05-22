'use client';

import { useEffect, useState } from 'react';
import { Money } from '@/components/ui/money';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Smartphone,
  Calendar,
  Loader2,
  AlertCircle,
  Clock,
  DollarSign,
  BatteryMedium,
  History,
  ShoppingCart,
  RotateCcw,
  Package,
  Trash2,
  Edit2,
  Barcode as BarcodeIcon,
  Printer,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BarcodePrintModal } from '@/components/barcode-print-modal';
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
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRole } from '@/hooks/useRole';
import { usePagination } from '@/hooks/usePagination';
import api from '@/lib/axios';
import { SingleDevice } from '@/lib/types';
import { cn } from '@/lib/utils';
import { PaginationBar } from '@/components/ui/pagination';
import { toast } from 'sonner';

function dateStr(d: string) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function DeviceDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { isAdmin, isManager } = useRole();
  const [device, setDevice] = useState<SingleDevice | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal State
  const [selectedTx, setSelectedTx] = useState<{ id: number; type: string } | null>(null);
  const [txData, setTxData] = useState<any>(null);
  const [isTxLoading, setIsTxLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [unpaidDeviceErrorMsg, setUnpaidDeviceErrorMsg] = useState<string | null>(null);
  const [isProcessingResolution, setIsProcessingResolution] = useState(false);

  const {
    data: historyData,
    page: historyPage,
    meta: historyMeta,
    isLoading: isHistoryLoading,
    goToPage: goToHistoryPage,
    limit: historyLimit,
    changeLimit: changeHistoryLimit,
    refetch: refetchHistory
  } = usePagination<any>(`/single-devices/${id}/commercial-history`, {}, { initialLimit: 10 });

  const {
    data: movementsData,
    page: movementsPage,
    meta: movementsMeta,
    isLoading: isMovementsLoading,
    goToPage: goToMovementsPage,
    limit: movementsLimit,
    changeLimit: changeMovementsLimit,
    refetch: refetchMovements
  } = usePagination<any>(`/single-devices/${id}/stock-movements`, {}, { initialLimit: 10 });

  const fetchDevice = async () => {
    try {
      const res = await api.get(`/single-devices/${id}`);
      setDevice(res.data);
    } catch (err) {
      setError('Cihaz bilgileri yüklenemedi.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDevice();
  }, [id]);

  const handleDelete = async (forceType?: 'LOST' | 'SCRAPPED') => {
    setIsDeleting(true);
    try {
      const url = forceType ? `/single-devices/${id}?type=${forceType}` : `/single-devices/${id}`;
      await api.delete(url);
      toast.success(forceType ? `Cihaz başarıyla ${forceType === 'LOST' ? 'kayıp' : 'hurda/zayiat'} olarak stoktan düşüldü.` : 'Cihaz başarıyla silindi.');
      router.push('/devices');
    } catch (e: any) {
      const msg = e?.response?.data?.message || '';
      if (!forceType && (msg.includes('Cihazı doğrudan silemezsiniz') || msg.includes('LOST') || msg.includes('SCRAPPED'))) {
        setUnpaidDeviceErrorMsg(msg);
        setShowDeleteConfirm(false);
      } else {
        toast.error(msg || 'Silme işlemi başarısız');
      }
    } finally {
      setIsDeleting(false);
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
      router.push('/devices');
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Fatura iptal edilemedi.');
    } finally {
      setIsProcessingResolution(false);
    }
  };

  useEffect(() => {
    if (!selectedTx) { setTxData(null); return; }
    const fetchTx = async () => {
      setIsTxLoading(true);
      try {
        const endpoints: Record<string, string> = {
          PURCHASE: '/purchases',
          SALE: '/sales',
          RETURN: '/returns',
          SUPPLIER_RETURN: '/supplier-return'
        };
        const res = await api.get(`${endpoints[selectedTx.type]}/${selectedTx.id}`);
        setTxData(res.data);
      } catch (err) {
        console.error('İşlem detayı yüklenemedi');
        toast.error('İşlem detayı yüklenemedi.');
      } finally {
        setIsTxLoading(false);
      }
    };
    fetchTx();
  }, [selectedTx]);

  if (isLoading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !device) {
    return (
      <div className="flex h-[400px] flex-col items-center justify-center gap-4">
        <AlertCircle className="h-12 w-12 text-destructive/50" />
        <p className="text-muted-foreground">{error || 'Cihaz bulunamadı.'}</p>
        <Link href="/devices">
          <Button variant="outline">Geri Dön</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="page-container max-w-5xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/devices">
          <Button variant="ghost" size="sm" className="-ml-2 gap-1.5 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Cihaz Listesine Dön
          </Button>
        </Link>
        <div className="flex items-center gap-2">
          {(isAdmin || isManager) && (
            <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setShowEditForm(true)}>
              <Edit2 className="h-4 w-4" />
              Düzenle
            </Button>
          )}
          {isAdmin && device.status === 'IN_STOCK' && (
            <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10 gap-1.5" onClick={() => setShowDeleteConfirm(true)}>
              <Trash2 className="h-4 w-4" />
              Cihazı Sil
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Device Info Card */}
        <div className="md:col-span-1 space-y-6">
          <Card className="border-border/60 overflow-hidden">
            <div className="h-2 bg-primary/80" />
            <CardHeader className="pb-4">
              <div className="flex justify-between items-start">
                <div className="p-2 bg-primary/10 rounded-xl">
                  <Smartphone className="h-6 w-6 text-primary" />
                </div>
                <StatusBadge status={device.status} />
              </div>
              <CardTitle className="text-2xl mt-4">{device.name}</CardTitle>
              <CardDescription className="font-mono text-xs">IMEI: {device.imei || '—'}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 pt-2">
                <InfoItem icon={<Calendar className="h-4 w-4" />} label="Eklenme Tarihi" value={device.created_at ? dateStr(device.created_at) : '—'} />
                <InfoItem icon={<BatteryMedium className="h-4 w-4" />} label="Batarya Sağlığı" value={device.battery_health ? `%${device.battery_health}` : '—'} />
                <InfoItem icon={<DollarSign className="h-4 w-4" />} label="Alış Fiyatı" value={<Money amount={device.purchase_price} />} />
                <InfoItem
                  icon={<AlertCircle className="h-4 w-4" />}
                  label="Durum"
                  value={device.device_condition === 'NEW' ? 'Sıfır' : device.device_condition === 'USED' ? 'İkinci El' : 'Teşhir'}
                />
              </div>
              {device.condition_note && (
                <div className="mt-4 p-3 bg-muted/40 rounded-xl text-sm italic text-muted-foreground">
                  "{device.condition_note}"
                </div>
              )}
            </CardContent>
          </Card>

          {/* Barcode Section */}
          <Card className="border-border/60 overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold flex items-center gap-2 text-muted-foreground">
                <BarcodeIcon className="h-4 w-4" /> Barkod Bilgisi
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4 py-4">
              <div className="bg-white p-2 rounded-lg border border-border/40 shadow-sm scale-110 origin-center my-2">
                <div className="text-[8px] font-bold text-center mb-1 opacity-60">Nexus POS</div>
                <div className="text-[10px] font-bold text-center mb-1">
                  {device.name} {device.capacity && <span className="ml-1">({device.capacity})</span>}
                </div>
                <div className="flex gap-2 text-[7px] justify-center mb-1 font-semibold flex-wrap px-1">
                  <span className="border border-black px-1 rounded-sm shrink-0">
                    {device.device_condition === 'NEW' ? 'Sıfır' : device.device_condition === 'USED' ? '2. El' : 'Teşhir'}
                  </span>
                  {device.battery_health && <span className="shrink-0">🔋 %{device.battery_health}</span>}
                  {device.warranty && <span className="border border-black/40 px-1 rounded-sm shrink-0">🛡️ {device.warranty}</span>}
                </div>
                <div className="flex flex-col items-center">
                   <div className="h-10 w-32 bg-[repeating-linear-gradient(90deg,#000,#000_1px,#fff_1px,#fff_4px)] opacity-80" />
                   <div className="text-[8px] font-mono mt-1">{device.imei}</div>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full gap-2 border-primary/20 hover:border-primary/50"
                onClick={() => setPrintModalOpen(true)}
              >
                <Printer className="h-4 w-4 text-primary" />
                Barkod Yazdır
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* History Tabs */}
        <div className="md:col-span-2">
          <Tabs defaultValue="history" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="history" className="gap-2">
                <History className="h-4 w-4" /> İşlem Geçmişi
              </TabsTrigger>
              <TabsTrigger value="movements" className="gap-2">
                <Package className="h-4 w-4" /> Stok Hareketleri
              </TabsTrigger>
            </TabsList>

            <TabsContent value="history" className="mt-6">
              <Card className="border-border/60">
                <CardHeader>
                  <CardTitle className="text-lg">Ticari Hareketler</CardTitle>
                  <CardDescription>Cihazın alım, satım ve iade süreçleri</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-border/40 min-h-[300px]">
                    {isHistoryLoading ? (
                      <div className="h-[300px] flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
                    ) : historyData.length === 0 ? (
                      <div className="p-12 text-center text-muted-foreground flex flex-col items-center gap-3">
                        <History className="h-8 w-8 opacity-20" />
                        <p>Henüz ticari bir işlem bulunmuyor.</p>
                      </div>
                    ) : (
                      historyData.map((tr, idx) => (
                        <TransactionItem
                          key={idx}
                          tr={tr}
                          onDetail={() => setSelectedTx({ id: tr.purchase?.id || tr.sale?.id || tr.return?.id || tr.supplierReturn?.id, type: tr.type })}
                        />
                      ))
                    )}
                  </div>
                </CardContent>
                {historyMeta.totalPages > 1 && (
                  <CardFooter className="p-4 border-t border-border/40">
                    <PaginationBar
                      page={historyPage}
                      totalPages={historyMeta.totalPages}
                      onPageChange={goToHistoryPage}
                      limit={historyLimit}
                      onLimitChange={changeHistoryLimit}
                      compact
                    />
                  </CardFooter>
                )}
              </Card>
            </TabsContent>

            <TabsContent value="movements" className="mt-6">
              <Card className="border-border/60">
                <CardHeader>
                  <CardTitle className="text-lg">Teknik Hareketler</CardTitle>
                  <CardDescription>Sistem üzerindeki durum ve stok değişimleri</CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-6 min-h-[300px]">
                    {isMovementsLoading ? (
                      <div className="h-[300px] flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
                    ) : movementsData.length === 0 ? (
                      <div className="text-center py-12 text-muted-foreground flex flex-col items-center gap-3">
                        <Package className="h-8 w-8 opacity-20" />
                        <p>Hareket kaydı bulunamadı.</p>
                      </div>
                    ) : (
                      movementsData.map((m, idx) => (
                        <div key={idx} className="flex gap-4 relative">
                          {idx !== movementsData.length - 1 && (
                            <div className="absolute left-[15px] top-8 bottom-0 w-[2px] bg-border/40" />
                          )}
                          <div className={cn(
                            "h-8 w-8 rounded-full border-2 flex items-center justify-center shrink-0 z-10 bg-background",
                            m.type === 'IN' ? "border-emerald-500/30 text-emerald-500" : "border-rose-500/30 text-rose-500"
                          )}>
                            {m.type === 'IN' ? <ArrowLeft className="h-4 w-4 rotate-180" /> : <ArrowLeft className="h-4 w-4" />}
                          </div>
                          <div className="flex-1 pb-4">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-bold">
                                {m.type === 'IN' ? 'Stok Girişi' : m.type === 'OUT' ? 'Stok Çıkışı' : 'Güncelleme'}
                              </span>
                              <span className="text-[10px] font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded uppercase">
                                {dateStr(m.created_at)}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">{m.reason}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
                {movementsMeta.totalPages > 1 && (
                  <CardFooter className="p-4 border-t border-border/40">
                    <PaginationBar
                      page={movementsPage}
                      totalPages={movementsMeta.totalPages}
                      onPageChange={goToMovementsPage}
                      limit={movementsLimit}
                      onLimitChange={changeMovementsLimit}
                      compact
                    />
                  </CardFooter>
                )}
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Device Edit Modal */}
      {showEditForm && device && (
        <SingleDeviceFormModal
          open={showEditForm}
          onOpenChange={setShowEditForm}
          target={device}
          onSuccess={() => {
            fetchDevice();
            refetchMovements();
            setShowEditForm(false);
          }}
        />
      )}

      {/* Transaction Detail Modal */}
      {selectedTx && (
        <Dialog open onOpenChange={() => setSelectedTx(null)}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>İşlem Detayı #{selectedTx.id}</DialogTitle>
            </DialogHeader>
            {isTxLoading ? (
              <div className="flex h-40 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
            ) : txData ? (
              <div className="flex flex-col gap-4 py-2 text-sm">
                <div className="grid grid-cols-2 gap-4 bg-muted/20 p-3 rounded-xl border border-border/40">
                  <div><p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Tarih</p><p className="font-medium">{dateStr(txData.created_at)}</p></div>
                  <div><p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">İşlemi Yapan</p><p className="font-medium">{txData.employee?.name || '—'}</p></div>
                  <div><p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">{selectedTx.type === 'PURCHASE' || selectedTx.type === 'SUPPLIER_RETURN' ? 'Tedarikçi' : 'Müşteri'}</p><p className="font-medium">{txData.supplier?.name || txData.customer?.name || 'Anonim'}</p></div>
                  <div><p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Durum</p><span className="badge-emerald">{txData.status || 'Tamamlandı'}</span></div>
                </div>

                <div className="space-y-2">
                  <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest ml-1">İşlem Kalemleri</p>
                  <div className="rounded-xl border border-border/60 divide-y divide-border/40 overflow-hidden max-h-[300px] overflow-y-auto">
                    {txData.items?.map((item: any, i: number) => (
                      <div key={i} className={cn("p-3 flex justify-between items-center", (item.single_device_id === Number(id)) ? "bg-primary/5" : "bg-background/50")}>
                        <div>
                          <p className="font-semibold">{item.bulkProduct ? `${item.bulkProduct.brand} ${item.bulkProduct.model}` : item.singleDevice?.name || '—'}</p>
                          {item.singleDevice?.imei && <p className="text-[10px] font-mono text-muted-foreground">IMEI: {item.singleDevice.imei}</p>}
                        </div>
                        <div className="text-right">
                          <p className="font-bold">{<Money amount={item.unit_price || item.unit_cost} />}</p>
                          <p className="text-[10px] text-muted-foreground">x{item.quantity}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-primary/5 p-4 rounded-xl space-y-2 border border-primary/10">
                  <div className="flex justify-between items-center"><span className="text-muted-foreground">Toplam Tutar</span><span className="text-lg font-bold">{<Money amount={txData.total_amount} />}</span></div>
                  <div className="flex justify-between items-center"><span className="text-muted-foreground">Ödenen</span><span className="font-bold text-emerald-600">{<Money amount={txData.paid_amount} />}</span></div>
                  {Number(txData.total_amount) > Number(txData.paid_amount) && (
                    <div className="flex justify-between items-center pt-2 border-t border-primary/10"><span className="text-muted-foreground font-bold italic">Kalan Borç</span><span className="font-black text-rose-600">{<Money amount={Number(txData.total_amount) - Number(txData.paid_amount)} />}</span></div>
                  )}
                </div>
              </div>
            ) : <p className="text-center py-10 text-muted-foreground">Veri yüklenemedi.</p>}
          </DialogContent>
        </Dialog>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cihazı silmek istediğinize emin misiniz?</AlertDialogTitle>
            <AlertDialogDescription>
              <strong>{device.name}</strong> (IMEI: {device.imei}) envanterden kalıcı olarak silinecek.
              Bu işlem sadece stoktaki ürünler için yapılabilir ve geri alınamaz.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>İptal</AlertDialogCancel>
            <AlertDialogAction onClick={() => handleDelete()} className="bg-destructive hover:bg-destructive/90" disabled={isDeleting}>
              {isDeleting && <Loader2 className="h-4 w-4 animate-spin mr-1" />}Sil
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {unpaidDeviceErrorMsg && (() => {
        const message = unpaidDeviceErrorMsg;
        const purchaseIdMatch = message.match(/#(\d+)\s+nolu/);
        const purchaseId = purchaseIdMatch ? parseInt(purchaseIdMatch[1]) : null;
        const supplierMatch = message.match(/ile\s+(.*?)\s+tedarikçisinden/);
        const supplierName = supplierMatch ? supplierMatch[1] : 'Tedarikçi';
        const debtMatch = message.match(/Kalan Borç:\s*(.*?)\s*TL/);
        const debtAmount = debtMatch ? debtMatch[1] : '';

        return (
          <Dialog open={!!unpaidDeviceErrorMsg} onOpenChange={() => setUnpaidDeviceErrorMsg(null)}>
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
                  {purchaseId && (isAdmin || isManager) && (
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
                    onClick={() => handleDelete('LOST')} 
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
                    onClick={() => handleDelete('SCRAPPED')} 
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
                  onClick={() => setUnpaidDeviceErrorMsg(null)} 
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

      {/* Barcode Print Modal */}
      <BarcodePrintModal
        open={printModalOpen}
        onClose={() => setPrintModalOpen(false)}
        product={{
          brand: device.name,
          model: '',
          barcode: device.imei || '',
          imei: device.imei || undefined,
          capacity: device.capacity || undefined,
          warranty: device.warranty || undefined,
          selling_price: 0,
          condition: device.device_condition === 'NEW' ? 'Sıfır' : device.device_condition === 'USED' ? '2. El' : 'Teşhir',
          batteryHealth: device.battery_health || undefined
        }}
      />
    </div>
  );
}

function InfoItem({ icon, label, value }: { icon: any; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <div className="text-muted-foreground">{icon}</div>
      <div>
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">{label}</p>
        <p className="text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const cls: Record<string, string> = {
    IN_STOCK: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    SOLD: 'bg-slate-500/10 text-slate-500 border-slate-500/20',
    RETURNED: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    REPAIR: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
  };
  const lbl: Record<string, string> = {
    IN_STOCK: 'Stokta',
    SOLD: 'Satıldı',
    RETURNED: 'İade',
    REPAIR: 'Tamirde',
  };
  return (
    <span className={cn('px-2 py-1 rounded-lg border text-[10px] font-bold uppercase', cls[status] || cls.SOLD)}>
      {lbl[status] || status}
    </span>
  );
}

function TransactionItem({ tr, onDetail }: { tr: any, onDetail: () => void }) {
  const isEntry = tr.type === 'PURCHASE' || tr.type === 'RETURN';

  const icons: Record<string, any> = {
    PURCHASE: <Package className="h-4 w-4 text-emerald-500" />,
    SALE: <ShoppingCart className="h-4 w-4 text-primary" />,
    RETURN: <RotateCcw className="h-4 w-4 text-amber-500" />,
    SUPPLIER_RETURN: <ArrowLeft className="h-4 w-4 text-rose-500" />,
  };

  const titles: Record<string, string> = {
    PURCHASE: `Alım #${tr.purchase?.id || tr.id}`,
    SALE: `Satış #${tr.sale?.id || tr.id}`,
    RETURN: `İade #${tr.return?.id || tr.id}`,
    SUPPLIER_RETURN: `Tedarikçi İadesi #${tr.supplierReturn?.id || tr.id}`,
  };

  const sourceName = tr.purchase?.supplier?.name || tr.purchase?.customer?.name || tr.sale?.customer?.name || tr.return?.customer?.name || tr.supplierReturn?.supplier?.name || 'Anonim';
  const employeeName = tr.purchase?.employee?.name || tr.sale?.employee?.name || tr.return?.employee?.name || tr.supplierReturn?.employee?.name || '—';

  return (
    <div className="p-4 flex items-start gap-4 hover:bg-muted/30 transition-colors">
      <div className={cn('p-2 rounded-xl mt-1', isEntry ? 'bg-emerald-500/10' : 'bg-primary/10')}>
        {icons[tr.type]}
      </div>
      <div className="flex-1">
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-sm">{titles[tr.type]}</h4>
              <Button variant="outline" size="sm" className="h-5 px-1.5 text-[10px] gap-1 hover:bg-primary hover:text-primary-foreground" onClick={onDetail}>
                Detay <ArrowLeft className="h-2.5 w-2.5 rotate-180" />
              </Button>
            </div>
            <p className="text-[11px] font-medium text-muted-foreground mt-0.5">
              {tr.type === 'PURCHASE' && <span>{sourceName} üzerinden alındı</span>}
              {tr.type === 'SALE' && <span>{sourceName} kişisine satıldı</span>}
              {tr.type === 'RETURN' && <span>{sourceName} tarafından iade edildi</span>}
              {tr.type === 'SUPPLIER_RETURN' && <span>{sourceName} tarafına iade edildi</span>}
            </p>
            <p className="text-[10px] text-muted-foreground/60 mt-1">{dateStr(tr.date)}</p>
          </div>
          <div className="text-right">
            <p className="font-bold text-sm text-primary">{<Money amount={tr.unit_price || tr.unit_cost} />}</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-tight">İşlem Tutarı</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-3 pt-3 border-t border-border/30">
          <div>
            <p className="text-[10px] text-muted-foreground uppercase font-semibold">Tedarikçi/Müşteri</p>
            <p className="text-xs font-medium">{sourceName}</p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground uppercase font-semibold">İşlemi Yapan</p>
            <p className="text-xs font-medium">{employeeName}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SingleDeviceFormModal({ open, onOpenChange, target, onSuccess }: { open: boolean; onOpenChange: (open: boolean) => void; target: SingleDevice; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: target.name || '',
    imei: target.imei || '',
    battery_health: target.battery_health || '',
    device_condition: target.device_condition || 'USED',
    condition_note: target.condition_note || '',
    purchase_price: target.purchase_price || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.patch(`/single-devices/${target.id}`, {
        ...formData,
        battery_health: formData.battery_health ? Number(formData.battery_health) : null,
        purchase_price: Number(formData.purchase_price),
      });
      toast.success('Cihaz başarıyla güncellendi.');
      onSuccess();
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Cihazı Düzenle</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Cihaz Adı</Label>
            <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="imei">IMEI *</Label>
            <Input id="imei" value={formData.imei} onChange={(e) => setFormData({ ...formData, imei: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="battery_health">Pil Sağlığı (%)</Label>
              <Input id="battery_health" type="number" min="0" max="100" value={formData.battery_health} onChange={(e) => setFormData({ ...formData, battery_health: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="device_condition">Durum</Label>
              <Select value={formData.device_condition} onValueChange={(v) => setFormData({ ...formData, device_condition: v as any })}>
                <SelectTrigger id="device_condition">
                  <SelectValue placeholder="Seçiniz" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NEW">Sıfır</SelectItem>
                  <SelectItem value="USED">İkinci El</SelectItem>
                  <SelectItem value="DISPLAY">Teşhir</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="condition_note">Durum Notu</Label>
            <Input id="condition_note" value={formData.condition_note} onChange={(e) => setFormData({ ...formData, condition_note: e.target.value })} placeholder="örn: Ekranda hafif çizik" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="purchase_price">Alış Fiyatı (TL)</Label>
            <Input id="purchase_price" type="number" step="0.01" value={formData.purchase_price} onChange={(e) => setFormData({ ...formData, purchase_price: e.target.value })} required />
          </div>
          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>İptal</Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Güncelle
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
