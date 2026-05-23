'use client';

import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Loader2, Check, X, RotateCcw, Edit2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Money } from '@/components/ui/money';
import { TransactionStatusBadge, ItemStatusBadge } from '@/components/shared/StatusBadge';
import { useRole } from '@/hooks/useRole';
import api from '@/lib/axios';
import { Sale, SaleItem } from '@/lib/types';
import { cn } from '@/lib/utils';
import { dateStr } from './utils';

export function SaleDetailModal({
  sale,
  onClose,
  onUpdate,
  onReturn,
}: {
  sale: Sale;
  onClose: () => void;
  onUpdate?: () => void;
  onReturn?: (sale: Sale) => void;
}) {
  const { isAdmin, isManager } = useRole();
  const [isEditingPayment, setIsEditingPayment] = useState(false);
  const [newPaidAmount, setNewPaidAmount] = useState(sale.paid_amount.toString());
  const [isUpdating, setIsUpdating] = useState(false);

  const canReturn = (isAdmin || isManager) && sale.status !== 'RETURNED' && !sale.trade_id && onReturn;

  const handleUpdatePayment = async () => {
    setIsUpdating(true);
    try {
      await api.post(`/sales/${sale.id}/payment`, {
        paid_amount: Number(newPaidAmount),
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
            <div>
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Tarih</p>
              <p className="font-medium">{dateStr(sale.created_at)}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Müşteri</p>
              <p className="font-medium">{sale.customer?.name ?? 'Anonim'}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Personel</p>
              <p className="font-medium">{sale.employee?.name ?? '—'}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Komisyon</p>
              <p className="font-medium text-primary">
                {sale.commissions && sale.commissions.length > 0 ? (
                  <Money
                    amount={sale.commissions.reduce((sum, c) => sum + Number(c.amount), 0)}
                    specificRate={sale.usd_rate}
                  />
                ) : (
                  '—'
                )}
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
                              href={
                                item.bulkProduct
                                  ? `/devices?search=${item.bulkProduct.barcode}`
                                  : item.singleDevice && item.singleDevice.id
                                    ? `/devices/${item.singleDevice.id}`
                                    : '#'
                              }
                              className="font-medium hover:text-primary transition-colors cursor-pointer"
                            >
                              {item.bulkProduct ? `${item.bulkProduct.brand} ${item.bulkProduct.model}` : item.singleDevice?.name ?? '—'}
                            </Link>
                            {item.quantity > 1 && (
                              <span className="text-[10px] text-muted-foreground font-bold italic">x{item.quantity}</span>
                            )}
                            <ItemStatusBadge status={item.status} returnedQty={item.returned_quantity} totalQty={item.quantity} />
                          </div>
                          {item.singleDevice?.imei && (
                            <p className="text-[10px] font-mono text-muted-foreground">IMEI: {item.singleDevice.imei}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="font-bold">
                            <Money amount={unitPrice * item.quantity} specificRate={sale.usd_rate} />
                          </p>
                          <p className={cn('text-[10px] font-bold', itemProfit >= 0 ? 'text-emerald-600' : 'text-rose-600')}>
                            {itemProfit >= 0 ? '+' : ''}
                            <Money amount={itemProfit} specificRate={sale.usd_rate} /> Kâr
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
                  amount={
                    sale.paid_amount_usd && Number(sale.paid_amount_usd) > 0 ? sale.paid_amount_usd : sale.total_amount
                  }
                  currency={sale.paid_amount_usd && Number(sale.paid_amount_usd) > 0 ? 'USD' : 'TL'}
                  specificRate={sale.usd_rate}
                />
              </span>
            </div>
            {(isAdmin || isManager) && (
              <div className="flex justify-between items-center text-xs border-t border-border/20 mt-1 pt-2">
                <span className="text-muted-foreground">Toplam Kâr</span>
                <span className="font-bold text-emerald-600">
                  <Money amount={sale.profit} specificRate={sale.usd_rate} />
                </span>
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
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                    onClick={handleUpdatePayment}
                    disabled={isUpdating}
                  >
                    {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                    onClick={() => {
                      setIsEditingPayment(false);
                      setNewPaidAmount(sale.paid_amount.toString());
                    }}
                    disabled={isUpdating}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2 group">
                  <span className="font-bold text-emerald-600 text-lg">
                    <Money
                      amount={
                        sale.paid_amount_usd && Number(sale.paid_amount_usd) > 0 ? sale.paid_amount_usd : sale.paid_amount
                      }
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
              <Button
                variant="outline"
                className="border-dashed border-destructive/30 text-destructive/70 hover:text-destructive hover:bg-destructive/5 gap-2"
                onClick={() => onReturn(sale)}
              >
                <RotateCcw className="h-4 w-4" /> İade Al
              </Button>
            )}
            {(isAdmin || isManager) && sale.status !== 'CANCELLED' && (
              <Button
                variant="destructive"
                className="gap-2"
                onClick={sale.trade_id ? undefined : handleCancel}
                disabled={isUpdating || !!sale.trade_id}
                title={sale.trade_id ? 'Takas işlemlerine bağlı satışlar doğrudan iptal edilemez.' : ''}
              >
                {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
                {sale.trade_id ? 'Takas Satışı İptal Edilemez' : 'Satışı İptal Et'}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
