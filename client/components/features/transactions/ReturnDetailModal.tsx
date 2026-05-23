'use client';

import Link from 'next/link';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Money } from '@/components/ui/money';
import { TransactionStatusBadge } from '@/components/shared/StatusBadge';
import { Return, ReturnItem } from '@/lib/types';
import { dateStr } from './utils';

export function ReturnDetailModal({ data, onClose }: { data: Return; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <DialogTitle>İade Detayı #{data.id}</DialogTitle>
            <TransactionStatusBadge status={data.status} />
          </div>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-2">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Tarih</p>
              <p className="font-medium">{dateStr(data.created_at)}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Müşteri</p>
              <p className="font-medium">{data.customer?.name ?? 'Anonim'}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Personel</p>
              <p className="font-medium">{data.employee?.name ?? '—'}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Satış No</p>
              <p className="font-mono">#{data.sale_id}</p>
            </div>
          </div>

          {data.reason && (
            <div className="bg-amber-500/5 p-3 rounded-xl border border-amber-500/10 text-xs">
              <p className="text-amber-600 text-[10px] uppercase font-bold tracking-tight mb-1">İade Sebebi</p>
              <p className="text-amber-700 italic">"{data.reason}"</p>
            </div>
          )}

          {data.description && (
            <div className="bg-muted/30 p-3 rounded-xl border border-border/40 text-xs">
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight mb-1">İşlem Notu</p>
              <p className="text-foreground italic">"{data.description}"</p>
            </div>
          )}

          {(data.items?.length ?? 0) > 0 && (
            <div className="space-y-1.5">
              <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest ml-1">İade Edilen Ürünler</p>
              <div className="rounded-xl border border-border/60 divide-y divide-border/40 overflow-hidden">
                {data.items?.map((item: ReturnItem, i: number) => (
                  <div key={i} className="flex justify-between p-3 text-sm bg-background/50">
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">
                          {item.bulkProduct ? `${item.bulkProduct.brand} ${item.bulkProduct.model}` : item.singleDevice?.name ?? '—'}
                        </span>
                        {item.quantity > 1 && (
                          <span className="text-[10px] text-muted-foreground font-bold italic">x{item.quantity}</span>
                        )}
                      </div>
                      {item.singleDevice?.imei && (
                        <p className="text-[10px] font-mono text-muted-foreground">IMEI: {item.singleDevice.imei}</p>
                      )}
                    </div>
                    <span className="font-bold text-destructive">
                      <Money amount={Number(item.unit_price) * item.quantity} specificRate={data.usd_rate} />
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2 bg-muted/40 rounded-xl p-4 border border-border/60">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Toplam İade Tutarı</span>
              <span className="text-lg font-bold text-destructive">
                <Money amount={data.total_amount} specificRate={data.usd_rate} />
              </span>
            </div>
            <div className="flex justify-between items-center py-1 border-t border-border/20 mt-1 pt-2">
              <span className="text-muted-foreground">Nakit İade Edilen</span>
              <span className="font-bold text-rose-600 text-lg">
                <Money amount={data.refund_amount} specificRate={data.usd_rate} />
              </span>
            </div>
            {Number(data.total_amount) > Number(data.refund_amount) && (
              <div className="flex justify-between items-center pt-2 border-t border-emerald-500/20 italic">
                <span className="text-emerald-600 font-bold">Borçtan Düşülen</span>
                <span className="text-emerald-600 font-black">
                  <Money amount={Number(data.total_amount) - Number(data.refund_amount)} specificRate={data.usd_rate} />
                </span>
              </div>
            )}
          </div>
        </div>
        <div className="flex justify-end">
          <Button variant="outline" onClick={onClose}>Kapat</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
