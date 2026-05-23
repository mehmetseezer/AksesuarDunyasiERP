'use client';

import Link from 'next/link';
import { Package, Smartphone, ShoppingCart } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Money } from '@/components/ui/money';
import { TransactionStatusBadge } from '@/components/shared/StatusBadge';
import { SupplierReturn, SupplierReturnItem } from '@/lib/types';
import { dateStr } from './utils';

export function SupplierReturnDetailModal({ data, onClose }: { data: SupplierReturn; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>İade Detayı #{data.id}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-1">
              <p className="text-muted-foreground">Tedarikçi</p>
              <p className="font-semibold">
                {data.supplier ? (
                  <Link href={`/suppliers/${data.supplier_id}`} className="hover:text-primary transition-colors">
                    {data.supplier.name}
                  </Link>
                ) : '—'}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground">Tarih</p>
              <p className="font-semibold">{dateStr(data.created_at)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground">Personel</p>
              <p className="font-semibold">{data.employee?.name}</p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground">İade Sebebi</p>
              <p className="font-semibold">{data.reason || '—'}</p>
            </div>
          </div>

          {data.description && (
            <div className="bg-muted/30 p-3 rounded-xl border border-border/40 text-xs">
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight mb-1">İşlem Notu</p>
              <p className="text-foreground italic">"{data.description}"</p>
            </div>
          )}

          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">İade Edilen Ürünler</h3>
            <div className="rounded-xl border border-border/60 divide-y divide-border/40 overflow-hidden">
              {data.items?.map((item: SupplierReturnItem) => (
                <div key={item.id} className="p-3 text-sm hover:bg-muted/5 transition-colors">
                  <div className="flex justify-between items-start mb-1">
                    <div className="flex items-center gap-2">
                      {item.bulk_product_id ? <Package className="h-4 w-4 text-indigo-500" /> : <Smartphone className="h-4 w-4 text-amber-500" />}
                      <Link
                        href={item.bulkProduct ? `/devices?search=${item.bulkProduct.barcode}` : item.singleDevice ? `/devices/${item.singleDevice.id}` : '#'}
                        className="font-bold hover:text-primary transition-colors cursor-pointer"
                      >
                        {item.bulkProduct ? `${item.bulkProduct.brand} ${item.bulkProduct.model}` : item.singleDevice?.name ?? '—'}
                        {item.quantity > 1 ? ` ×${item.quantity}` : ''}
                      </Link>
                    </div>
                    <span className="font-black text-primary"><Money amount={Number(item.unit_price) * item.quantity} specificRate={data.usd_rate} /></span>
                  </div>
                  {(item.purchaseItem as any) && (
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-1">
                      <ShoppingCart className="h-3 w-3" />
                      <span>Alım #{(item.purchaseItem as any).purchase?.id} ({new Date((item.purchaseItem as any).purchase?.created_at).toLocaleDateString()})</span>
                    </div>
                  )}
                  {item.singleDevice?.imei && (
                    <p className="text-[10px] font-mono text-muted-foreground mt-0.5 ml-6">IMEI: {item.singleDevice.imei}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-muted/20 rounded-2xl p-4 border border-border/40 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Toplam İade Değeri</span>
              <span className="font-bold"><Money amount={data.total_amount} specificRate={data.usd_rate} /></span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground text-success font-medium">Alınan Nakit</span>
              <span className="font-bold text-success"><Money amount={data.received_amount} specificRate={data.usd_rate} /></span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-border/40">
              <span className="text-sm font-bold">Borçtan Düşülen</span>
              <span className="text-xl font-black text-destructive">
                <Money amount={Number(data.total_amount) - Number(data.received_amount)} specificRate={data.usd_rate} />
              </span>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button variant="outline" onClick={onClose}>Kapat</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
