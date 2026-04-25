'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import api from '@/lib/axios';
import { SingleDevice } from '@/lib/types';
import { cn } from '@/lib/utils';

function fmt(n: string | number) {
  return `₺${Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`;
}

function dateStr(d: string) {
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
  const [device, setDevice] = useState<SingleDevice | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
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
    fetchDevice();
  }, [id]);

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

  // Combine all transactions into a single list for the "Tüm Geçmiş" tab if desired, 
  // but for now let's show them in structured tabs or a single timeline.
  const transactions = [
    ...(device.purchaseItems || []).map(p => ({ ...p, type: 'PURCHASE', date: p.purchase?.created_at })),
    ...(device.saleItems || []).map(s => ({ ...s, type: 'SALE', date: s.sale?.created_at })),
    ...(device.returnItems || []).map(r => ({ ...r, type: 'RETURN', date: r.return?.created_at })),
    ...(device.supplierReturnItems || []).map(sr => ({ ...sr, type: 'SUPPLIER_RETURN', date: sr.supplierReturn?.created_at })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="page-container max-w-5xl mx-auto">
      <div className="mb-6">
        <Link href="/devices">
          <Button variant="ghost" size="sm" className="-ml-2 gap-1.5 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Cihaz Listesine Dön
          </Button>
        </Link>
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
                <InfoItem icon={<Clock className="h-4 w-4" />} label="Eklenme Tarihi" value={dateStr(device.created_at)} />
                <InfoItem icon={<BatteryMedium className="h-4 w-4" />} label="Batarya Sağlığı" value={device.battery_health ? `%${device.battery_health}` : '—'} />
                <InfoItem icon={<DollarSign className="h-4 w-4" />} label="Alış Fiyatı" value={fmt(device.purchase_price)} />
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
                  <div className="divide-y divide-border/40">
                    {transactions.length === 0 ? (
                      <div className="p-8 text-center text-muted-foreground">
                        Henüz ticari bir işlem bulunmuyor.
                      </div>
                    ) : (
                      transactions.map((tr, idx) => (
                        <TransactionItem key={idx} tr={tr} />
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="movements" className="mt-6">
              <Card className="border-border/60">
                <CardHeader>
                  <CardTitle className="text-lg">Teknik Hareketler</CardTitle>
                  <CardDescription>Sistem üzerindeki durum ve stok değişimleri</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="relative space-y-4 before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                    {device.stockMovements?.map((m, idx) => (
                      <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                        <div className="flex items-center justify-center w-10 h-10 rounded-full border border-border bg-background text-muted-foreground group-[.is-active]:text-primary group-[.is-active]:border-primary/30 z-10">
                          <Clock className="h-4 w-4" />
                        </div>
                        <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border border-border/60 bg-muted/20">
                          <div className="flex items-center justify-between space-x-2 mb-1">
                            <div className="font-bold text-foreground">
                                {m.type === 'IN' ? 'Giriş' : m.type === 'OUT' ? 'Çıkış' : 'Ayarlama'}
                            </div>
                            <time className="font-mono text-xs text-muted-foreground">{dateStr(m.created_at)}</time>
                          </div>
                          <div className="text-sm text-muted-foreground">{m.reason}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

function InfoItem({ icon, label, value }: { icon: any; label: string; value: string }) {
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

function TransactionItem({ tr }: { tr: any }) {
  const isEntry = tr.type === 'PURCHASE' || tr.type === 'RETURN';
  
  const icons: Record<string, any> = {
    PURCHASE: <Package className="h-4 w-4 text-emerald-500" />,
    SALE: <ShoppingCart className="h-4 w-4 text-primary" />,
    RETURN: <RotateCcw className="h-4 w-4 text-amber-500" />,
    SUPPLIER_RETURN: <ArrowLeft className="h-4 w-4 text-rose-500" />,
  };

  const titles: Record<string, string> = {
    PURCHASE: 'Sisteme Giriş (Alım)',
    SALE: 'Sistemden Çıkış (Satış)',
    RETURN: 'Müşteri İadesi',
    SUPPLIER_RETURN: 'Tedarikçiye İade',
  };

  const sourceLabel = tr.type === 'PURCHASE' ? 'Tedarikçi/Kaynak' : tr.type === 'SALE' ? 'Müşteri' : tr.type === 'RETURN' ? 'Müşteri' : 'Tedarikçi';
  const sourceName = tr.purchase?.supplier?.name || tr.purchase?.customer?.name || tr.sale?.customer?.name || tr.return?.customer?.name || tr.supplierReturn?.supplier?.name || 'Anonim';
  const employeeName = tr.purchase?.employee?.name || tr.sale?.employee?.name || tr.return?.employee?.name || tr.supplierReturn?.employee?.name || '—';

  return (
    <div className="p-4 flex items-start gap-4">
      <div className={cn('p-2 rounded-xl mt-1', isEntry ? 'bg-emerald-500/10' : 'bg-primary/10')}>
        {icons[tr.type]}
      </div>
      <div className="flex-1">
        <div className="flex justify-between items-start">
          <div>
            <h4 className="font-bold text-sm">{titles[tr.type]}</h4>
            <p className="text-xs text-muted-foreground">{dateStr(tr.date)}</p>
          </div>
          <div className="text-right">
            <p className="font-bold text-sm">{fmt(tr.unit_price || tr.unit_cost)}</p>
            <p className="text-[10px] text-muted-foreground uppercase">Birim Fiyat</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-3 pt-3 border-t border-border/30">
          <div>
            <p className="text-[10px] text-muted-foreground uppercase font-semibold">{sourceLabel}</p>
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
