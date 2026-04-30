'use client';

import { useEffect, useState } from 'react';
import { Money } from '@/components/ui/money';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Package,
  Calendar,
  Loader2,
  AlertCircle,
  DollarSign,
  TrendingUp,
  History,
  ShoppingCart,
  RotateCcw,
  Plus,
  Barcode,
  Edit2,
  Printer,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BarcodePrintModal } from '@/components/barcode-print-modal';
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
import { useRole } from '@/hooks/useRole';
import { usePagination } from '@/hooks/usePagination';
import api from '@/lib/axios';
import { BulkProduct } from '@/lib/types';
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

export default function BulkProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { isAdmin, isManager } = useRole();
  const [product, setProduct] = useState<BulkProduct | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal State
  const [selectedTx, setSelectedTx] = useState<{ id: number; type: string } | null>(null);
  const [txData, setTxData] = useState<any>(null);
  const [isTxLoading, setIsTxLoading] = useState(false);

  const {
    data: historyData,
    page: historyPage,
    meta: historyMeta,
    isLoading: isHistoryLoading,
    goToPage: goToHistoryPage,
    limit: historyLimit,
    changeLimit: changeHistoryLimit,
    refetch: refetchHistory
  } = usePagination<any>(`/bulk-products/${id}/commercial-history`, {}, { initialLimit: 10 });

  const {
    data: movementsData,
    page: movementsPage,
    meta: movementsMeta,
    isLoading: isMovementsLoading,
    goToPage: goToMovementsPage,
    limit: movementsLimit,
    changeLimit: changeMovementsLimit,
    refetch: refetchMovements
  } = usePagination<any>(`/bulk-products/${id}/stock-movements`, {}, { initialLimit: 10 });

  const [showEditForm, setShowEditForm] = useState(false);
  const [printModalOpen, setPrintModalOpen] = useState(false);

  const fetchProduct = async () => {
    try {
      const res = await api.get(`/bulk-products/${id}`);
      setProduct(res.data);
    } catch (err) {
      setError('Ürün bilgileri yüklenemedi.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProduct();
  }, [id]);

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

  if (error || !product) {
    return (
      <div className="flex h-[400px] flex-col items-center justify-center gap-4">
        <AlertCircle className="h-12 w-12 text-destructive/50" />
        <p className="text-muted-foreground">{error || 'Ürün bulunamadı.'}</p>
        <Link href="/devices">
          <Button variant="outline">Geri Dön</Button>
        </Link>
      </div>
    );
  }

  const margin = ((Number(product.selling_price) - Number(product.purchase_price)) / Number(product.purchase_price)) * 100;

  return (
    <div className="page-container max-w-5xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <Link href="/devices">
          <Button variant="ghost" size="sm" className="-ml-2 gap-1.5 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Ürün Listesine Dön
          </Button>
        </Link>
        <div className="flex items-center gap-2">
          {(isAdmin || isManager) && (
            <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setShowEditForm(true)}>
              <Edit2 className="h-4 w-4" />
              Düzenle
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-6">
          <Card className="border-border/60 overflow-hidden">
            <div className="h-2 bg-indigo-500/80" />
            <CardHeader className="pb-4">
              <div className="flex justify-between items-start">
                <div className="p-2 bg-indigo-500/10 rounded-xl">
                  <Package className="h-6 w-6 text-indigo-600" />
                </div>
                <div className={cn(
                  "px-2 py-1 rounded-lg border text-[10px] font-bold uppercase",
                  product.quantity > 2 ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                )}>
                  {product.quantity > 2 ? 'Stokta' : 'Kritik Stok'}
                </div>
              </div>
              <CardTitle className="text-2xl mt-4">{product.brand} {product.model}</CardTitle>
              <CardDescription className="font-mono text-xs flex items-center gap-1.5">
                <Barcode className="h-3 w-3" /> {product.barcode || `ID: ${product.id}`}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 pt-2">
                <InfoItem icon={<Calendar className="h-4 w-4" />} label="Eklenme Tarihi" value={dateStr(product.created_at)} />
                <InfoItem icon={<DollarSign className="h-4 w-4" />} label="Alış Fiyatı" value={<Money amount={product.purchase_price} />} />
                <InfoItem icon={<DollarSign className="h-4 w-4" />} label="Satış Fiyatı" value={<Money amount={product.selling_price} />} />
                <InfoItem
                  icon={<TrendingUp className="h-4 w-4" />}
                  label="Kâr Marjı"
                  value={<span className={cn('font-bold', margin > 0 ? 'text-success' : 'text-destructive')}>%{margin.toFixed(1)}</span>}
                />
              </div>

              <div className="mt-6 p-4 bg-indigo-500/5 rounded-2xl border border-indigo-500/10">
                <p className="text-[10px] uppercase font-black text-indigo-600 tracking-widest mb-1">Güncel Stok</p>
                <p className="text-4xl font-black text-indigo-700">{product.quantity} <span className="text-sm font-medium text-indigo-600/60 ml-1">adet</span></p>
              </div>
            </CardContent>
          </Card>

          {/* Barcode Section */}
          <Card className="border-border/60 overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold flex items-center gap-2 text-muted-foreground">
                <Barcode className="h-4 w-4" /> Barkod Bilgisi
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4 py-4">
              <div className="bg-white p-2 rounded-lg border border-border/40 shadow-sm scale-110 origin-center my-2">
                <div className="text-[8px] font-bold text-center mb-1 opacity-60">Nexus POS</div>
                <div className="text-[10px] font-bold text-center mb-1">{product.brand} {product.model}</div>
                {/* Visual Placeholder */}
                <div className="flex flex-col items-center">
                   <div className="h-10 w-32 bg-[repeating-linear-gradient(90deg,#000,#000_1px,#fff_1px,#fff_4px)] opacity-80" />
                   <div className="text-[8px] font-mono mt-1">{product.barcode || `${product.id}`}</div>
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full gap-2 border-indigo-500/20 hover:border-indigo-500/50" 
                onClick={() => setPrintModalOpen(true)}
              >
                <Printer className="h-4 w-4 text-indigo-600" />
                Barkod Yazdır
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2">
          <Tabs defaultValue="history" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="history" className="gap-2">
                <History className="h-4 w-4" /> İşlem Geçmişi
              </TabsTrigger>
              <TabsTrigger value="movements" className="gap-2">
                <Plus className="h-4 w-4" /> Stok Hareketleri
              </TabsTrigger>
            </TabsList>

            <TabsContent value="history" className="mt-6">
              <Card className="border-border/60">
                <CardHeader>
                  <CardTitle className="text-lg">Ticari Hareketler</CardTitle>
                  <CardDescription>Bu ürünle ilgili alım, satım ve iade süreçleri</CardDescription>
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
                  <CardTitle className="text-lg">Stok Değişimleri</CardTitle>
                  <CardDescription>Sistem üzerindeki miktar ve giriş-çıkış hareketleri</CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-6 min-h-[300px]">
                    {isMovementsLoading ? (
                      <div className="h-[300px] flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
                    ) : movementsData.length === 0 ? (
                      <div className="text-center py-12 text-muted-foreground flex flex-col items-center gap-3">
                        <Plus className="h-8 w-8 opacity-20" />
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
                              <span className="text-sm font-bold flex items-center gap-2">
                                {m.type === 'IN' ? 'Stok Girişi' : m.type === 'OUT' ? 'Stok Çıkışı' : 'Güncelleme'}
                                <span className={cn(
                                  "text-[10px] px-1.5 py-0.5 rounded-full",
                                  m.type === 'IN' ? "bg-emerald-500/10 text-emerald-600" : "bg-rose-500/10 text-rose-600"
                                )}>
                                  {m.type === 'IN' ? '+' : '-'}{m.quantity} Adet
                                </span>
                              </span>
                              <span className="text-[10px] font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded uppercase">
                                {dateStr(m.created_at)}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">{m.reason}</p>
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

      {/* Bulk Product Edit Modal */}
      {showEditForm && product && (
        <BulkProductFormModal
          open={showEditForm}
          onOpenChange={setShowEditForm}
          target={product}
          onSuccess={() => {
            fetchProduct();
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
                      <div key={i} className={cn("p-3 flex justify-between items-center", (item.bulk_product_id === Number(id)) ? "bg-primary/5" : "bg-background/50")}>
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

      {/* Barcode Print Modal */}
      <BarcodePrintModal
        open={printModalOpen}
        onClose={() => setPrintModalOpen(false)}
        product={{
          brand: product.brand,
          model: product.model,
          barcode: product.barcode || `${product.id}`,
          selling_price: product.selling_price,
          quantity: product.quantity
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

function BulkProductFormModal({ open, onOpenChange, target, onSuccess }: { open: boolean; onOpenChange: (open: boolean) => void; target?: BulkProduct; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    brand: target?.brand || '',
    model: target?.model || '',
    barcode: target?.barcode || '',
    purchase_price: target?.purchase_price || '',
    selling_price: target?.selling_price || '',
    quantity: target?.quantity || 0,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (target) {
        await api.patch(`/bulk-products/${target.id}`, formData);
        toast.success('Ürün başarıyla güncellendi.');
      } else {
        await api.post('/bulk-products', formData);
        toast.success('Ürün başarıyla eklendi.');
      }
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
          <DialogTitle>{target ? 'Ürünü Düzenle' : 'Yeni Toptan Ürün'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="brand">Marka</Label>
              <Input id="brand" value={formData.brand} onChange={(e) => setFormData({ ...formData, brand: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="model">Model</Label>
              <Input id="model" value={formData.model} onChange={(e) => setFormData({ ...formData, model: e.target.value })} required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="barcode">Barkod</Label>
            <Input id="barcode" value={formData.barcode} onChange={(e) => setFormData({ ...formData, barcode: e.target.value })} placeholder="Boş bırakılırsa otomatik üretilir" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="purchase_price">Alış Fiyatı (TL)</Label>
              <Input id="purchase_price" type="number" step="0.01" value={formData.purchase_price} onChange={(e) => setFormData({ ...formData, purchase_price: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="selling_price">Satış Fiyatı (TL)</Label>
              <Input id="selling_price" type="number" step="0.01" value={formData.selling_price} onChange={(e) => setFormData({ ...formData, selling_price: e.target.value })} required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="quantity">Mevcut Stok</Label>
            <Input id="quantity" type="number" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })} required />
          </div>
          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>İptal</Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {target ? 'Güncelle' : 'Kaydet'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
