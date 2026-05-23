'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Money } from '@/components/ui/money';
import { Loader2, X, Check, Edit2, Package } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { TransactionStatusBadge, ItemStatusBadge } from '@/components/shared/StatusBadge';
import api from '@/lib/axios';
import { Purchase, PurchaseItem } from '@/lib/types';
import { useRole } from '@/hooks/useRole';
import { cn } from '@/lib/utils';

function dateStr(d: string) {
  return new Date(d).toLocaleDateString('tr-TR', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

interface PurchaseDetailModalProps {
  purchase: Purchase;
  onClose: () => void;
  onUpdate?: () => void;
}

export function PurchaseDetailModal({
  purchase,
  onClose,
  onUpdate,
}: PurchaseDetailModalProps) {
  const { isAdmin, isManager } = useRole();
  const [isEditingPayment, setIsEditingPayment] = useState(false);
  const [newPaidAmount, setNewPaidAmount] = useState(purchase.paid_amount.toString());
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpdatePayment = async () => {
    setIsUpdating(true);
    setError(null);
    try {
      await api.post(`/purchases/${purchase.id}/payment`, {
        paid_amount: Number(newPaidAmount),
      });
      setIsEditingPayment(false);
      onUpdate?.();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Güncelleme başarısız');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancel = async () => {
    if (
      !confirm(
        'Bu alımı iptal etmek istediğinize emin misiniz? Tüm stok ve finansal etkiler geri alınacaktır.',
      )
    )
      return;
    setIsUpdating(true);
    setError(null);
    try {
      await api.patch(`/purchases/${purchase.id}/cancel`);
      onUpdate?.();
      onClose();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'İptal işlemi başarısız');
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
            <div>
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Tarih</p>
              <p className="font-medium">{dateStr(purchase.created_at)}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Kaynak</p>
              <p className="font-medium">
                {purchase.supplier?.name ?? purchase.customer?.name ?? '—'}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Personel</p>
              <p className="font-medium">{purchase.employee?.name ?? '—'}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Tip</p>
              <p className="font-medium">
                {purchase.supplier ? (
                  <span className="badge-indigo">Tedarikçi</span>
                ) : (
                  <span className="badge-amber">Müşteri</span>
                )}
              </p>
            </div>
          </div>

          {(purchase.items?.length ?? 0) > 0 && (
            <div className="space-y-1.5">
              <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest ml-1">
                İşlem Kalemleri
              </p>
              <div className="rounded-xl border border-border/60 divide-y divide-border/40 overflow-hidden">
                {purchase.items?.map((item: PurchaseItem, i: number) => {
                  const isBulk = !!item.bulkProduct;
                  const linkHref = isBulk
                    ? `/devices/bulk/${item.bulk_product_id}`
                    : `/devices/${item.single_device_id}`;

                  return (
                    <div key={i} className="flex flex-col p-3 text-sm bg-background/50">
                      <div className="flex justify-between font-medium">
                        <div className="flex items-center gap-2 min-w-0">
                          <TooltipProvider>
                            <Tooltip delayDuration={100}>
                              <TooltipTrigger asChild>
                                <Link
                                  href={linkHref}
                                  className="font-medium hover:text-primary transition-colors underline decoration-dotted decoration-border hover:decoration-primary truncate"
                                >
                                  {item.bulkProduct
                                    ? `${item.bulkProduct.brand} ${item.bulkProduct.model}`
                                    : item.singleDevice?.name ?? '—'}
                                  {item.quantity > 1 && (
                                    <span className="text-[10px] text-muted-foreground font-bold italic ml-1">
                                      x{item.quantity}
                                    </span>
                                  )}
                                </Link>
                              </TooltipTrigger>
                              <TooltipContent side="top" className="text-xs">
                                {isBulk ? 'Toptan Ürün Detayına Git' : 'Tekil Cihaz Detayına Git'}
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                          <ItemStatusBadge
                            status={item.status}
                            returnedQty={item.returned_quantity}
                            totalQty={item.quantity}
                          />
                        </div>
                        <span className="font-bold shrink-0 ml-2">
                          <Money
                            amount={Number(item.unit_cost) * item.quantity}
                            specificRate={purchase.usd_rate}
                          />
                        </span>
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
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2 bg-muted/40 rounded-xl p-4 border border-border/60">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Toplam Tutar</span>
              <span className="text-lg font-bold">
                <Money amount={purchase.total_amount} specificRate={purchase.usd_rate} />
              </span>
            </div>

            <div className="flex justify-between items-center py-1 border-t border-border/20 mt-1 pt-2">
              <span className="text-muted-foreground">Ödenen</span>
              {isEditingPayment ? (
                <div className="flex items-center gap-2 animate-slide-in-right">
                  <Input
                    type="number"
                    value={newPaidAmount}
                    onChange={(e) => setNewPaidAmount(e.target.value)}
                    className="h-8 w-28 text-right font-bold py-0"
                    autoFocus
                  />
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-success hover:bg-success/10"
                    onClick={handleUpdatePayment}
                    disabled={isUpdating}
                  >
                    {isUpdating ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Check className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-destructive hover:bg-destructive/10"
                    onClick={() => {
                      setIsEditingPayment(false);
                      setNewPaidAmount(purchase.paid_amount.toString());
                    }}
                    disabled={isUpdating}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2 group">
                  <span className="font-bold text-success text-lg">
                    <Money amount={purchase.paid_amount} specificRate={purchase.usd_rate} />
                  </span>
                  {(isAdmin || isManager) &&
                    purchase.status !== 'RETURNED' &&
                    purchase.status !== 'CANCELLED' && (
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

            {Number(purchase.total_amount) >
              Number(isEditingPayment ? newPaidAmount || 0 : purchase.paid_amount) && (
              <div className="flex justify-between items-center pt-2 border-t border-destructive/20">
                <span className="text-destructive font-bold">Kalan Borç</span>
                <span className="text-destructive font-black">
                  <Money
                    amount={
                      Number(purchase.total_amount) -
                      Number(isEditingPayment ? newPaidAmount || 0 : purchase.paid_amount)
                    }
                    specificRate={purchase.usd_rate}
                  />
                </span>
              </div>
            )}

            {error && (
              <p className="text-[10px] text-destructive font-bold text-right">{error}</p>
            )}
          </div>

          {(isAdmin || isManager) && purchase.status !== 'CANCELLED' && (
            <Button
              variant="destructive"
              className="w-full mt-2 gap-2"
              onClick={handleCancel}
              disabled={isUpdating}
            >
              {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
              Alımı İptal Et
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
