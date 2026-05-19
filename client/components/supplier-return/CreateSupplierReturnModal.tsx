'use client';

import { useState, useEffect } from 'react';
import { RotateCcw, Loader2, AlertCircle, ShoppingBag, Plus, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import api from '@/lib/axios';
import { Purchase, Supplier } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useSettings } from '@/contexts/SettingsContext';

interface Props {
  initialPurchase?: Purchase;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateSupplierReturnModal({ initialPurchase, onClose, onSuccess }: Props) {
  const [purchaseId, setPurchaseId] = useState(initialPurchase?.id.toString() ?? '');
  const [reason, setReason] = useState('');
  const [purchaseData, setPurchaseData] = useState<Purchase | null>(initialPurchase ?? null);
  const [selectedItems, setSelectedItems] = useState<Record<number, number>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receivedAmount, setReceivedAmount] = useState<string>('');
  const [description, setDescription] = useState('');
  const { usdRate: globalUsdRate } = useSettings();
  const [currency, setCurrency] = useState<'TL' | 'USD'>('TL');
  const [usdRate, setUsdRate] = useState<string>(globalUsdRate.toString());

  useEffect(() => {
    if (globalUsdRate > 0) setUsdRate(globalUsdRate.toString());
  }, [globalUsdRate]);

  const fetchPurchase = async () => {
    if (!purchaseId) return;
    setIsLoading(true);
    try {
      const { data } = await api.get<Purchase>(`/purchases/${purchaseId}`);
      if (!data.supplier_id) {
        toast.error('Sadece tedarikçi alımları iade edilebilir');
        setPurchaseData(null);
      } else if (data.trade_id) {
        toast.error('Takaslı alımlar iade edilemez');
        setPurchaseData(null);
      } else {
        setPurchaseData(data);
        setSelectedItems({});
      }
    } catch (e: any) {
      toast.error('Alım bulunamadı');
      setPurchaseData(null);
    } finally { setIsLoading(false); }
  };

  const toggleItem = (itemId: number, qty: number) => {
    setSelectedItems((prev) =>
      prev[itemId] !== undefined
        ? Object.fromEntries(Object.entries(prev).filter(([k]) => Number(k) !== itemId))
        : { ...prev, [itemId]: qty },
    );
  };

  const totalReturn = (purchaseData?.items ?? [])
    .filter((item) => selectedItems[item.id] !== undefined)
    .reduce((s, item) => s + Number(item.unit_cost) * (selectedItems[item.id] ?? 0), 0);

  // Sync receivedAmount with 0 by default (assuming debt deduction)
  useEffect(() => {
    setReceivedAmount('0');
  }, [totalReturn]);

  const handleSubmit = async () => {
    if (!purchaseData || Object.keys(selectedItems).length === 0) { toast.error('İade için ürün seçin'); return; }
    setIsSubmitting(true);
    try {
      await api.post('/supplier-return', {
        supplier_id: purchaseData.supplier_id,
        purchase_id: purchaseData.id,
        reason: reason || undefined,
        description: description || undefined,
        total_amount: totalReturn,
        received_amount: parseFloat(receivedAmount) || 0,
        received_currency: currency,
        usd_rate: currency === 'USD' ? parseFloat(usdRate) : undefined,
        items: Object.entries(selectedItems).map(([id, qty]) => {
            const item = purchaseData.items?.find(i => i.id === parseInt(id));
            return {
                purchase_item_id: parseInt(id),
                bulk_product_id: item?.bulk_product_id,
                single_device_id: item?.single_device_id,
                quantity: qty,
                unit_price: Number(item?.unit_cost)
            };
        }),
      });
      toast.success('İade başarıyla oluşturuldu');
      onSuccess();
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? 'İade oluşturulamadı');
    } finally { setIsSubmitting(false); }
  };

  const fmt = (n: string | number) => `₺${Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`;

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RotateCcw className="h-5 w-5 text-destructive" />
            Tedarikçi İadesi Oluştur
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-2">
          {!initialPurchase && (
            <div className="form-field">
              <Label>Alım ID</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Alım numarasını girin"
                  value={purchaseId}
                  onChange={(e) => setPurchaseId(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchPurchase()}
                />
                <Button variant="outline" onClick={fetchPurchase} disabled={isLoading || !purchaseId}>
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Ara'}
                </Button>
              </div>
            </div>
          )}

          {purchaseData && (
            <>
              <div className="rounded-xl bg-muted/30 p-3 text-sm flex flex-col gap-1">
                <div className="flex justify-between"><span className="text-muted-foreground">Tedarikçi</span><span>{purchaseData.supplier?.name ?? '—'}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Tarih</span><span>{new Date(purchaseData.created_at).toLocaleDateString('tr-TR')}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Toplam Tutar</span><span className="font-bold">{fmt(purchaseData.total_amount)}</span></div>
              </div>

              <div>
                <Label className="mb-2 block">İade Edilecek Ürünler</Label>
                <div className="rounded-xl border border-border/60 divide-y divide-border/40 max-h-[200px] overflow-y-auto">
                  {purchaseData.items?.map((item) => {
                    const isSelected = selectedItems[item.id] !== undefined;
                    const isSold = item.singleDevice && item.singleDevice.status !== 'IN_STOCK';
                    const availableQty = item.bulkProduct ? item.bulkProduct.quantity : (isSold ? 0 : item.quantity);
                    const isDisabled = !!isSold || (!!item.bulkProduct && item.bulkProduct.quantity <= 0);
                    
                    return (
                      <div key={item.id} className={cn(
                        'flex items-center justify-between p-3 text-sm transition-colors',
                        isDisabled ? 'opacity-50 cursor-not-allowed bg-muted/50' : 'cursor-pointer hover:bg-muted/30',
                        isSelected && 'bg-primary/5'
                      )}
                        onClick={() => !isDisabled && toggleItem(item.id, Math.min(item.quantity, availableQty))}>
                        <div className="flex items-center gap-2">
                          {!isDisabled && <div className={cn('h-4 w-4 rounded border-2 transition-colors', isSelected ? 'bg-primary border-primary' : 'border-border')} />}
                          {isDisabled && <AlertCircle className="h-4 w-4 text-muted-foreground" />}
                          <div className="flex flex-col">
                            <span className={cn(isDisabled && 'text-muted-foreground line-through')}>
                              {item.bulkProduct ? `${item.bulkProduct.brand} ${item.bulkProduct.model}` : item.singleDevice?.name ?? '—'}
                            </span>
                            <div className="flex items-center gap-2">
                               <span className="text-[10px] text-muted-foreground">{item.singleDevice?.imei || item.bulkProduct?.barcode}</span>
                               {isDisabled && <span className="text-[10px] font-bold text-destructive">SATILMIŞ / STOK YOK</span>}
                            </div>
                          </div>
                          <span className="text-muted-foreground">×{item.quantity}</span>
                        </div>
                        <span className="font-semibold">{fmt(Number(item.unit_cost) * item.quantity)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="form-field">
                <Label>İade Sebebi (Opsiyonel)</Label>
                <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Örn: Arızalı ürün, yanlış gönderim..." />
              </div>

              <div className="form-field">
                <Label>İşlem Notu (Opsiyonel)</Label>
                <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="İşlem ile ilgili ekstra not..." />
              </div>

              {Object.keys(selectedItems).length > 0 && (
                <div className="flex flex-col gap-4 border-t border-border/40 pt-4 mt-2">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="form-field">
                      <Label>İade Bedeli (TL)</Label>
                      <div className="h-9 flex items-center px-3 rounded-lg bg-muted/50 text-sm font-bold">
                        {fmt(totalReturn)}
                      </div>
                    </div>
                    
                    <div className="form-field">
                      <div className="flex items-center justify-between mb-1.5">
                        <Label>İade Para Birimi</Label>
                      </div>
                      <div className="flex p-0.5 rounded-lg bg-muted/50 border border-border/40">
                        <button 
                          type="button"
                          onClick={() => setCurrency('TL')}
                          className={cn(
                            "flex-1 px-3 py-1 text-[10px] font-bold rounded-md transition-all",
                            currency === 'TL' ? "bg-white shadow-sm text-primary" : "text-muted-foreground hover:text-foreground"
                          )}
                        >TL</button>
                        <button 
                          type="button"
                          onClick={() => setCurrency('USD')}
                          className={cn(
                            "flex-1 px-3 py-1 text-[10px] font-bold rounded-md transition-all",
                            currency === 'USD' ? "bg-white shadow-sm text-primary" : "text-muted-foreground hover:text-foreground"
                          )}
                        >USD</button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="form-field">
                      <Label>Alınan Nakit ({currency})</Label>
                      <div className="relative">
                        <Input
                          type="number"
                          value={receivedAmount}
                          onChange={(e) => setReceivedAmount(e.target.value)}
                          placeholder="0"
                          className={cn("font-mono font-bold pl-7", currency === 'USD' ? "text-primary" : "text-success")}
                        />
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">
                          {currency === 'USD' ? '$' : '₺'}
                        </span>
                      </div>
                      {currency === 'USD' && (
                         <p className="text-[10px] font-bold text-primary mt-1">
                           ≈ {fmt(Number(receivedAmount || 0) * Number(usdRate || 0))}
                         </p>
                      )}
                    </div>

                    {currency === 'USD' ? (
                      <div className="form-field">
                        <Label>USD Kuru</Label>
                        <Input
                          type="number"
                          step="0.0001"
                          value={usdRate}
                          onChange={(e) => setUsdRate(e.target.value)}
                          placeholder="0.00"
                          className="font-mono text-xs font-bold"
                        />
                      </div>
                    ) : (
                      <div className="flex items-end pb-1">
                         <p className="text-[10px] text-muted-foreground italic">Geri kalanı tedarikçi borcundan düşülür.</p>
                      </div>
                    )}
                  </div>
                  
                  {currency === 'USD' && (
                     <div className="rounded-lg bg-primary/5 border border-primary/10 p-2 text-[10px] font-medium text-primary/80">
                        USD olarak alınan iade güncel kur üzerinden TL'ye çevrilerek borçtan düşülür ve kasaya işlenir.
                     </div>
                  )}
                </div>
              )}
            </>
          )}

        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>İptal</Button>
          <Button
            variant="destructive"
            onClick={handleSubmit}
            disabled={isSubmitting || !purchaseData || Object.keys(selectedItems).length === 0}
            className="gap-2"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />}
            İadeyi Tamamla
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
