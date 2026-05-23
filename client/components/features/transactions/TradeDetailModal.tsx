'use client';

import { ArrowRightLeft, ShoppingCart, ShoppingBag } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Money } from '@/components/ui/money';
import { TransactionStatusBadge } from '@/components/shared/StatusBadge';
import { Trade } from '@/lib/types';
import { cn } from '@/lib/utils';
import { dateStr } from './utils';

export function TradeDetailModal({ trade, onClose }: { trade: Trade; onClose: () => void }) {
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

          <div className="bg-muted/40 rounded-2xl p-5 border border-border/60 space-y-4 shadow-sm">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground text-sm font-medium">Net Fark</span>
              <div className="text-right">
                <p className={cn("text-2xl font-black", Number(trade.remaining_amount) >= 0 ? "text-emerald-600" : "text-rose-600")}>
                  <Money amount={Math.abs(Number(trade.remaining_amount))} specificRate={trade.usd_rate} />
                </p>
                <p className="text-[10px] text-muted-foreground uppercase font-bold">
                  {Number(trade.remaining_amount) >= 0 ? 'Müşteriden Alınacak' : 'Müşteriye Ödenecek'}
                </p>
              </div>
            </div>

            <div className="h-px bg-border/40" />

            <div className="flex justify-between items-center">
              <span className="text-muted-foreground text-sm font-medium">Ödenen / Tahsil Edilen</span>
              <div className="text-right">
                <span className="text-xl font-bold text-foreground">
                  <Money amount={trade.paid_amount} specificRate={trade.usd_rate} />
                </span>
                {(Number(trade.cash_amount || 0) > 0 || Number(trade.card_amount || 0) > 0) && (
                  <p className="text-[10px] text-muted-foreground font-semibold mt-1">
                    {Number(trade.cash_amount || 0) > 0 && `Nakit: ₺${Number(trade.cash_amount).toLocaleString('tr-TR')} `}
                    {Number(trade.card_amount || 0) > 0 && `Kart: ₺${Number(trade.card_amount).toLocaleString('tr-TR')}`}
                  </p>
                )}
              </div>
            </div>

            {Number(trade.remaining_amount) !== Number(trade.paid_amount) && (
              <div className="flex justify-between items-center pt-1">
                <span className="text-muted-foreground text-xs font-medium">Kalan Bakiye (Cariye İşlenen)</span>
                <span className="text-sm font-bold text-muted-foreground">
                  <Money amount={Math.abs(Number(trade.remaining_amount) - Number(trade.paid_amount))} specificRate={trade.usd_rate} />
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button variant="outline" className="rounded-xl px-8" onClick={onClose}>Kapat</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
