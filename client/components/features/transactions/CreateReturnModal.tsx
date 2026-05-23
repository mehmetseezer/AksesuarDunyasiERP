'use client';

import { useState, useEffect } from 'react';
import { RotateCcw, AlertCircle, Loader2 } from 'lucide-react';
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
import { Money } from '@/components/ui/money';
import api from '@/lib/axios';
import { Sale, SaleItem } from '@/lib/types';
import { cn } from '@/lib/utils';
import { dateStr } from './utils';

export function CreateReturnModal({
  initialSale,
  onClose,
  onSuccess,
}: {
  initialSale?: Sale;
  onClose: () => void;
  onSuccess: () => void;
}) {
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
    setIsLoading(true);
    setError(null);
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
    } finally {
      setIsLoading(false);
    }
  };

  const toggleItem = (itemId: number, qty: number) => {
    setSelectedItems((prev) =>
      prev[itemId] !== undefined
        ? Object.fromEntries(Object.entries(prev).filter(([k]) => Number(k) !== itemId))
        : { ...prev, [itemId]: qty }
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
    if (!saleData || Object.keys(selectedItems).length === 0) {
      setError('İade için satış kalemi seçin');
      return;
    }
    setIsSubmitting(true);
    setError(null);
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
    } finally {
      setIsSubmitting(false);
    }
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
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Müşteri</span>
                  <span>{saleData.customer?.name ?? 'Anonim'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tarih</span>
                  <span>{dateStr(saleData.created_at)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Toplam</span>
                  <span className="font-bold">
                    <Money amount={saleData.total_amount} />
                  </span>
                </div>
              </div>

              <div>
                <Label className="mb-2 block">İade Edilecek Ürünler</Label>
                <div className="rounded-xl border border-border/60 divide-y divide-border/40">
                  {saleData.items?.map((item: SaleItem) => {
                    const isSelected = selectedItems[item.id] !== undefined;
                    return (
                      <div
                        key={item.id}
                        className={cn(
                          'flex items-center justify-between p-3 text-sm cursor-pointer transition-colors hover:bg-muted/30',
                          isSelected && 'bg-primary/5'
                        )}
                        onClick={() => toggleItem(item.id, item.quantity)}
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className={cn(
                              'h-4 w-4 rounded border-2 transition-colors',
                              isSelected ? 'bg-primary border-primary' : 'border-border'
                            )}
                          />
                          <span>
                            {item.bulkProduct
                              ? `${item.bulkProduct.brand} ${item.bulkProduct.model}`
                              : item.singleDevice?.name ?? '—'}
                          </span>
                          <span className="text-muted-foreground">×{item.quantity}</span>
                        </div>
                        <span className="font-semibold">
                          <Money amount={Number(item.unit_price) * item.quantity} />
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="form-field">
                <Label>İade Sebebi (Opsiyonel)</Label>
                <Input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Örn: Kutu hasarlı, ürün bozuk..."
                />
              </div>

              <div className="form-field">
                <Label>İşlem Notu (Opsiyonel)</Label>
                <Input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="İşlem ile ilgili ekstra not..."
                />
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
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {error}
            </div>
          )}
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>
            İptal
          </Button>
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
