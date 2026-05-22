'use client';

import { useEffect, useState } from 'react';
import { Money } from '@/components/ui/money';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Truck,
  ArrowLeft,
  Phone,
  TrendingDown,
  Package,
  Calendar,
  Loader2,
  AlertCircle,
  CreditCard,
  CheckCircle2,
  RotateCcw,
  Eye,
  Edit2,
  Check,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { PaginationBar } from '@/components/ui/pagination';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { usePagination } from '@/hooks/usePagination';
import api from '@/lib/axios';
import { Supplier, Purchase, PurchaseItem } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useRole } from '@/hooks/useRole';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import CreateSupplierReturnModal from '@/components/supplier-return/CreateSupplierReturnModal';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { toast } from 'sonner';
import { useUndo } from '@/contexts/UndoContext';

function dateStr(d: string) {
  return new Date(d).toLocaleDateString('tr-TR', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

function ItemStatusBadge({ status, returnedQty, totalQty }: { status: string; returnedQty: number; totalQty: number }) {
  if (status === 'NORMAL') return null;
  if (status === 'RETURNED') {
    return (
      <Badge variant="destructive" className="ml-2 bg-red-500/10 text-red-500 border-red-500/20 text-[10px] h-4 px-1.5">
        İade Edildi
      </Badge>
    );
  }
  if (status === 'PARTIALLY_RETURNED') {
    return (
      <Badge variant="secondary" className="ml-2 bg-amber-500/10 text-amber-500 border-amber-500/20 text-[10px] h-4 px-1.5">
        {returnedQty}/{totalQty} İade
      </Badge>
    );
  }
  return null;
}

function TransactionStatusBadge({ status }: { status: string }) {
  const cls: Record<string, string> = {
    COMPLETED: 'badge-emerald',
    RETURNED: 'badge-rose',
    PARTIALLY_RETURNED: 'badge-amber',
    CANCELLED: 'bg-slate-500/10 text-slate-500 border-slate-500/20 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border',
  };
  const lbl: Record<string, string> = {
    COMPLETED: 'Tamamlandı',
    RETURNED: 'İade Edildi',
    PARTIALLY_RETURNED: 'Kısmi İade',
    CANCELLED: 'İptal Edildi',
  };
  return <span className={cls[status] ?? 'badge-slate'}>{lbl[status] ?? status}</span>;
}

export default function SupplierDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [supplier, setSupplier] = useState<Supplier & { purchases?: Purchase[] } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);
  const [returnPurchase, setReturnPurchase] = useState<Purchase | null>(null);
  const { isAdmin, isManager } = useRole();

  const { data: purchases,
    meta,
    page,
    isLoading: purchasesLoading,
    goToPage, limit, changeLimit, refetch: refetchPurchases } = usePagination<Purchase>('/purchases', { supplier_id: id }, { initialLimit: 10 });

  const { 
    data: payments,
    meta: paymentsMeta,
    page: paymentsPage,
    isLoading: paymentsLoading,
    goToPage: goToPaymentsPage, 
    limit: paymentsLimit, 
    changeLimit: changePaymentsLimit, 
    refetch: refetchPayments 
  } = usePagination<any>(`/suppliers/${id}/payments`, {}, { initialLimit: 10 });

  const [cancelPaymentTarget, setCancelPaymentTarget] = useState<any | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelingPayment, setIsCancelingPayment] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const handleCancelPayment = async () => {
    if (!cancelPaymentTarget) return;
    if (!cancelReason.trim()) {
      setCancelError('İptal gerekçesi girmek zorunludur.');
      return;
    }
    setIsCancelingPayment(true);
    setCancelError(null);
    try {
      await api.post(`/suppliers/payment/${cancelPaymentTarget.id}/cancel`, {
        reason: cancelReason,
      });
      toast.success('Ödeme başarıyla iptal edildi.');
      setCancelPaymentTarget(null);
      setCancelReason('');
      loadSupplier();
      refetchPurchases();
      refetchPayments();
    } catch (e: any) {
      setCancelError(e?.response?.data?.message || 'Ödeme iptal edilemedi.');
    } finally {
      setIsCancelingPayment(false);
    }
  };

  const loadSupplier = () => {
    if (!id) return;
    setIsLoading(true);
    api.get<any>(`/suppliers/${id}`)
      .then((r) => setSupplier(r.data))
      .catch((e) => setError(e?.response?.data?.message ?? 'Tedarikçi yüklenemedi'))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    loadSupplier();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const columns: ColumnDef<Purchase>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => (
        <span className="text-sm text-muted-foreground flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5" />
          {dateStr(row.created_at)}
        </span>
      ),
    },
    {
      key: 'items',
      header: 'Ürünler',
      render: (row) => (
        <div className="flex flex-col gap-0.5">
          {(row.items ?? []).slice(0, 2).map((item, i) => {
            const isBulk = !!item.bulkProduct;
            const linkHref = isBulk ? `/devices/bulk/${item.bulk_product_id}` : `/devices/${item.single_device_id}`;
            const name = item.bulkProduct
              ? `${item.bulkProduct.brand} ${item.bulkProduct.model} ×${item.quantity}`
              : item.singleDevice
              ? `${item.singleDevice.name} (${item.singleDevice.imei})`
              : '—';

            if (!item.bulkProduct && !item.singleDevice) return <span key={i}>—</span>;

            return (
              <TooltipProvider key={i}>
                <Tooltip delayDuration={100}>
                  <TooltipTrigger asChild>
                    <Link
                      href={linkHref}
                      className="text-sm font-semibold hover:text-primary transition-colors cursor-pointer block underline decoration-dotted decoration-border hover:decoration-primary"
                    >
                      {name}
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs">
                    {isBulk ? 'Toptan Ürün Detayına Git' : 'Tekil Cihaz Detayına Git'}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            );
          })}
          {(row.items?.length ?? 0) > 2 && (
            <span className="text-xs text-muted-foreground">+{row.items!.length - 2} daha</span>
          )}
        </div>
      ),
    },
    {
      key: 'total_amount',
      header: 'Tutar',
      render: (row) => <span className="font-semibold">{<Money amount={row.total_amount} specificRate={row.usd_rate} />}</span>,
    },
    {
      key: 'paid_amount',
      header: 'Ödenen',
      render: (row) => <span className="text-success font-semibold">{<Money amount={row.paid_amount} specificRate={row.usd_rate} />}</span>,
    },
    {
      key: 'remaining',
      header: 'Kalan',
      render: (row) => {
        const rem = Number(row.total_amount) - Number(row.paid_amount);
        return <span className={cn('font-semibold', rem > 0 ? 'text-destructive' : 'text-muted-foreground')}>{<Money amount={rem} specificRate={row.usd_rate} />}</span>;
      },
    },
    {
      key: 'usd_rate',
      header: 'Kur',
      render: (row) => <span className="text-xs font-mono text-muted-foreground">{(Number(row.usd_rate) || 0).toFixed(2)}</span>,
    },
    {
      key: 'employee',
      header: 'Personel',
      render: (row) => (
        <TooltipProvider>
          <Tooltip delayDuration={100}>
            <TooltipTrigger asChild>
              <Link
                href={`/employees/${row.employee_id}`}
                className="text-sm font-semibold hover:text-primary transition-colors cursor-pointer underline decoration-dotted decoration-border hover:decoration-primary"
              >
                {row.employee?.name ?? '—'}
              </Link>
            </TooltipTrigger>
            <TooltipContent side="top" className="text-xs">
              Personel Detayına Git
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
    },
    {
      key: 'status',
      header: 'Durum',
      render: (row) => <TransactionStatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'İşlemler',
      headerClassName: 'w-20',
      render: (row) => (
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" title="İncele" onClick={() => setSelectedPurchase(row)}>
            <Eye className="h-3.5 w-3.5" />
          </Button>
          {(isAdmin || isManager) && (
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
              title="İade Et"
              onClick={() => setReturnPurchase(row)}
              disabled={row.status === 'RETURNED'}
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  const paymentColumns: ColumnDef<any>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => (
        <span className="text-sm text-muted-foreground flex items-center gap-1.5 font-medium">
          <Calendar className="h-3.5 w-3.5" />
          {dateStr(row.created_at)}
        </span>
      ),
    },
    {
      key: 'description',
      header: 'Açıklama',
      render: (row) => {
        const isCancelled = row.description.includes('[İPTAL EDİLDİ]');
        return (
          <span className={cn('text-sm font-semibold', isCancelled ? 'text-muted-foreground line-through decoration-destructive/40' : 'text-foreground')}>
            {row.description}
          </span>
        );
      },
    },
    {
      key: 'amount',
      header: 'Tutar',
      render: (row) => {
        const isIncome = row.type === 'OTHER_INCOME';
        const isCancelled = row.description.includes('[İPTAL EDİLDİ]');
        return (
          <span className={cn('font-black text-sm', isCancelled ? 'text-muted-foreground' : isIncome ? 'text-emerald-600' : 'text-rose-600')}>
            {isIncome ? '+' : '-'}<Money amount={row.amount} hideUsd />
          </span>
        );
      },
    },
    {
      key: 'actions',
      header: 'İşlemler',
      headerClassName: 'w-24',
      render: (row) => {
        const isCancelled = row.description.includes('[İPTAL EDİLDİ]');
        const isPayment = row.type === 'SUPPLIER_PAYMENT';
        if (isCancelled || !isPayment) return null;
        if (!isAdmin && !isManager) return null;

        return (
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-100 hover:border-rose-200 rounded-xl gap-1"
            onClick={() => setCancelPaymentTarget(row)}
          >
            <X className="h-3 w-3" />
            İptal Et
          </Button>
        );
      },
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !supplier) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 text-center">
        <AlertCircle className="h-10 w-10 text-destructive" />
        <p className="text-destructive font-medium">{error ?? 'Tedarikçi bulunamadı'}</p>
        <Link href="/suppliers"><Button variant="outline">Geri Dön</Button></Link>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="flex items-center gap-3">
        <Link href="/suppliers">
          <Button size="sm" variant="ghost" className="gap-1.5 h-8">
            <ArrowLeft className="h-4 w-4" />Tedarikçiler
          </Button>
        </Link>
      </div>

      {/* Supplier info */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border/60 sm:col-span-2">
          <CardContent className="p-6 flex items-start gap-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10">
              <Truck className="h-7 w-7 text-primary" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold tracking-tight">{supplier.name}</h1>
              {supplier.phone && (
                <p className="flex items-center gap-1.5 text-muted-foreground mt-1">
                  <Phone className="h-4 w-4" />{supplier.phone}
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-2">
                Kayıt: {dateStr(supplier.created_at)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="flex flex-col justify-center">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Toplam Borç</p>
              <p className={cn('text-3xl sm:text-4xl font-bold mt-1', Number(supplier.total_debt) > 0 ? 'text-destructive' : 'text-success')}>
                {<Money amount={supplier.total_debt} hideUsd />}
              </p>
              {Number(supplier.total_debt) > 0 && (
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] px-1.5 py-0.5 bg-destructive/10 text-destructive font-black rounded border border-destructive/20">USD BORÇ</span>
                  <p className="text-xl font-mono font-bold text-destructive">
                    {supplier.total_debt_usd ? `$${Number(supplier.total_debt_usd).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '...'}
                  </p>
                </div>
              )}
              {Number(supplier.total_debt) === 0 && (
                <Badge className="mt-2 w-fit badge-emerald">Borç Yok</Badge>
              )}
            </div>
            {Number(supplier.total_debt) > 0 && (
              <Button onClick={() => setShowPaymentModal(true)} className="gap-2">
                <CreditCard className="h-4 w-4" />
                Ödeme Yap
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Tabs Layout */}
      <Tabs defaultValue="purchases" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[400px] mb-4 bg-muted/60 p-1 rounded-2xl h-11">
          <TabsTrigger value="purchases" className="rounded-xl font-bold text-xs gap-1.5 data-[state=active]:shadow-sm">
            <Package className="h-4 w-4" /> Alımlar
          </TabsTrigger>
          <TabsTrigger value="payments" className="rounded-xl font-bold text-xs gap-1.5 data-[state=active]:shadow-sm">
            <CreditCard className="h-4 w-4" /> Ödemeler & Cari Hareketler
          </TabsTrigger>
        </TabsList>

        <TabsContent value="purchases" className="space-y-4 focus-visible:outline-none focus-visible:ring-0">
          <Card className="border-border/60">
            <CardHeader className="border-b border-border/60">
              <CardTitle className="flex items-center gap-2 text-base font-bold">
                <Package className="h-5 w-5 text-primary" />
                Alım Geçmişi
              </CardTitle>
              <CardDescription>Bu tedarikçiden yapılan tüm alımlar</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <DataTable
                columns={columns}
                data={purchases}
                isLoading={purchasesLoading}
                emptyText="Henüz alım kaydı yok"
                emptyIcon={<Package className="h-8 w-8 text-muted-foreground/40" />}
                rowKey={(r) => r.id}
                tableId="supplier_purchases"
                page={page}
                limit={limit}
              />
            </CardContent>
          </Card>
          <PaginationBar page={page} totalPages={meta.totalPages} onPageChange={goToPage} limit={limit} onLimitChange={changeLimit} />
        </TabsContent>

        <TabsContent value="payments" className="space-y-4 focus-visible:outline-none focus-visible:ring-0">
          <Card className="border-border/60">
            <CardHeader className="border-b border-border/60">
              <CardTitle className="flex items-center gap-2 text-base font-bold">
                <CreditCard className="h-5 w-5 text-primary" />
                Ödeme ve Cari Hareketler
              </CardTitle>
              <CardDescription>Tedarikçiye yapılan ödemeler ve geri alma hareketleri</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <DataTable
                columns={paymentColumns}
                data={payments}
                isLoading={paymentsLoading}
                emptyText="Henüz ödeme kaydı yok"
                emptyIcon={<CreditCard className="h-8 w-8 text-muted-foreground/40" />}
                rowKey={(r) => r.id}
                tableId="supplier_payments"
                page={paymentsPage}
                limit={paymentsLimit}
              />
            </CardContent>
          </Card>
          <PaginationBar page={paymentsPage} totalPages={paymentsMeta.totalPages} onPageChange={goToPaymentsPage} limit={paymentsLimit} onLimitChange={changePaymentsLimit} />
        </TabsContent>
      </Tabs>
      
      {showPaymentModal && supplier && (
        <SupplierPaymentModal
          supplier={supplier}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={() => {
            setShowPaymentModal(false);
            loadSupplier();
            refetchPurchases();
          }}
          onUndo={() => {
            loadSupplier();
            refetchPurchases();
            refetchPayments();
          }}
        />
      )}

      {selectedPurchase && (
        <PurchaseDetailModal
          purchase={selectedPurchase}
          onClose={() => setSelectedPurchase(null)}
          onUpdate={() => {
            loadSupplier();
            refetchPurchases();
          }}
        />
      )}

      {returnPurchase && (
        <CreateSupplierReturnModal
          initialPurchase={returnPurchase}
          onClose={() => setReturnPurchase(null)}
          onSuccess={() => {
            setReturnPurchase(null);
            refetchPurchases();
            loadSupplier();
          }}
        />
      )}

      {cancelPaymentTarget && (
        <Dialog open={!!cancelPaymentTarget} onOpenChange={() => setCancelPaymentTarget(null)}>
          <DialogContent className="sm:max-w-md rounded-3xl border-border/80 shadow-2xl">
            <DialogHeader>
              <DialogTitle className="font-black text-xl tracking-tight text-destructive">
                Ödemeyi İptal Et
              </DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-4 py-2">
              <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/20 text-rose-900 dark:text-rose-100 border border-rose-100 dark:border-rose-950/50 text-xs font-medium leading-relaxed">
                Bu ödemeyi iptal etmek, ödeme tutarını tedarikçi borcuna geri ekleyecek ve kasadan düşecektir.
                Ayrıca bu ödemeye bağlı gider kaydı silinecektir.
                <div className="mt-2 font-mono font-bold text-sm">
                  Tutar: <Money amount={cancelPaymentTarget.amount} hideUsd />
                </div>
              </div>

              <div className="form-field animate-fade-in-up">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">İptal Gerekçesi *</Label>
                <Input 
                  value={cancelReason} 
                  onChange={(e) => setCancelReason(e.target.value)} 
                  placeholder="Örn: Hatalı tutar girişi"
                  className="h-11 font-bold rounded-xl mt-1"
                />
              </div>

              {cancelError && (
                <div className="text-xs font-bold text-destructive px-1.5 animate-pulse">
                  {cancelError}
                </div>
              )}
            </div>
            <DialogFooter className="gap-2 sm:justify-end border-t pt-3">
              <Button 
                variant="outline" 
                onClick={() => {
                  setCancelPaymentTarget(null);
                  setCancelReason('');
                  setCancelError(null);
                }} 
                disabled={isCancelingPayment}
                className="rounded-xl font-bold"
              >
                Vazgeç
              </Button>
              <Button 
                variant="destructive"
                onClick={handleCancelPayment} 
                disabled={isCancelingPayment}
                className="rounded-xl font-bold gap-1.5"
              >
                {isCancelingPayment ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
                Ödemeyi İptal Et
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

// ─── Purchase Detail Modal ────────────────────────────────────
function PurchaseDetailModal({ 
  purchase, 
  onClose,
  onUpdate
}: { 
  purchase: Purchase; 
  onClose: () => void;
  onUpdate?: () => void;
}) {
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
        paid_amount: Number(newPaidAmount)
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
    if (!confirm('Bu alımı iptal etmek istediğinize emin misiniz? Tüm stok ve finansal etkiler geri alınacaktır.')) return;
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
            <div><p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Tarih</p><p className="font-medium">{dateStr(purchase.created_at)}</p></div>
            <div><p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Kaynak</p><p className="font-medium">{purchase.supplier?.name ?? purchase.customer?.name ?? '—'}</p></div>
            <div><p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Personel</p><p className="font-medium">{purchase.employee?.name ?? '—'}</p></div>
            <div>
              <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-tight">Tip</p>
              <p className="font-medium">
                {purchase.supplier ? <span className="badge-indigo">Tedarikçi</span> : <span className="badge-amber">Müşteri</span>}
              </p>
            </div>
          </div>

          {(purchase.items?.length ?? 0) > 0 && (
            <div className="space-y-1.5">
              <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest ml-1">İşlem Kalemleri</p>
              <div className="rounded-xl border border-border/60 divide-y divide-border/40 overflow-hidden">
                {purchase.items?.map((item: PurchaseItem, i: number) => (
                  <div key={i} className="flex flex-col p-3 text-sm bg-background/50">
                    <div className="flex justify-between font-medium">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">
                          {item.bulkProduct ? `${item.bulkProduct.brand} ${item.bulkProduct.model}` : item.singleDevice?.name ?? '—'}
                          {item.quantity > 1 && <span className="text-[10px] text-muted-foreground font-bold italic ml-1">x{item.quantity}</span>}
                        </span>
                        <ItemStatusBadge status={item.status} returnedQty={item.returned_quantity} totalQty={item.quantity} />
                      </div>
                      <span className="font-bold">{<Money amount={Number(item.unit_cost) * item.quantity} specificRate={purchase.usd_rate} />}</span>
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
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2 bg-muted/40 rounded-xl p-4 border border-border/60">
            <div className="flex justify-between items-center"><span className="text-muted-foreground">Toplam Tutar</span><span className="text-lg font-bold">{<Money amount={purchase.total_amount} specificRate={purchase.usd_rate} />}</span></div>
            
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
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50" onClick={handleUpdatePayment} disabled={isUpdating}>
                    {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  </Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-rose-600 hover:text-rose-700 hover:bg-rose-50" onClick={() => { setIsEditingPayment(false); setNewPaidAmount(purchase.paid_amount.toString()); }} disabled={isUpdating}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2 group">
                  <span className="font-bold text-emerald-600 text-lg">{<Money amount={purchase.paid_amount} specificRate={purchase.usd_rate} />}</span>
                  {(isAdmin || isManager) && purchase.status !== 'RETURNED' && purchase.status !== 'CANCELLED' && (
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

            {Number(purchase.total_amount) > Number(isEditingPayment ? (newPaidAmount || 0) : purchase.paid_amount) && (
              <div className="flex justify-between items-center pt-2 border-t border-emerald-500/20 italic">
                <span className="text-rose-600 font-bold">Kalan Borç</span>
                <span className="text-rose-600 font-black">{<Money amount={Number(purchase.total_amount) - Number(isEditingPayment ? (newPaidAmount || 0) : purchase.paid_amount)} specificRate={purchase.usd_rate} />}</span>
              </div>
            )}

            {error && <p className="text-[10px] text-destructive font-bold text-right animate-pulse">{error}</p>}
          </div>

          {(isAdmin || isManager) && purchase.status !== 'CANCELLED' && (
            <Button variant="destructive" className="w-full mt-2 gap-2" onClick={handleCancel} disabled={isUpdating}>
              {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />} Alımı İptal Et
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Payment Modal ──────────────────────────────────────────────
function SupplierPaymentModal({
  supplier,
  onClose,
  onSuccess,
  onUndo,
}: {
  supplier: Supplier;
  onClose: () => void;
  onSuccess: () => void;
  onUndo?: () => void;
}) {
  const { pushUndoAction } = useUndo();
  const maxAmount = Number(supplier.total_debt);
  const [amount, setAmount] = useState(String(maxAmount));
  const [description, setDescription] = useState('');
  const [currency, setCurrency] = useState<'TL' | 'USD'>('TL');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    const val = parseFloat(amount);
    if (amount === '' || isNaN(val) || val < 0) {
      setError('Geçerli bir tutar girin');
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      await api.post(`/suppliers/${supplier.id}/pay`, {
        amount: val,
        currency: currency,
        description: description || undefined,
      });
      pushUndoAction('Ödeme başarıyla kaydedildi!', onUndo);
      onSuccess();
    } catch (e: any) {
      setError(e?.response?.data?.message ?? 'Ödeme işlemi başarısız');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Tedarikçi Ödemesi Yap</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-2">
          <div className="rounded-xl border border-warning/30 bg-warning/5 p-3 text-sm flex justify-between items-center">
            <span>Kalan Borç:</span>
            <div className="flex flex-col items-end gap-0.5"><span className="font-bold text-destructive">{<Money amount={maxAmount} />}</span><span className="text-[10px] text-muted-foreground font-semibold">({<Money amount={supplier.total_debt_usd || 0} hideUsd={false} />})</span></div>
          </div>
          
          <div className="form-field">
            <div className="flex items-center justify-between">
              <Label>Ödenecek Tutar ({currency}) *</Label>
              <div className="flex rounded-lg border border-border overflow-hidden">
                <button 
                  onClick={() => setCurrency('TL')} 
                  className={`px-3 py-1 text-xs font-medium transition-colors ${currency === 'TL' ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-muted text-muted-foreground'}`}
                >TL</button>
                <button 
                  onClick={() => {
                    setCurrency('USD');
                    setAmount(String(supplier.total_debt_usd || 0));
                  }} 
                  className={`px-3 py-1 text-xs font-medium transition-colors ${currency === 'USD' ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-muted text-muted-foreground'}`}
                >USD</button>
              </div>
            </div>
            <Input 
              type="number" 
              value={amount} 
              onChange={(e) => setAmount(e.target.value)} 
              placeholder="0.00" 
              className="text-right text-lg font-bold"
            />
          </div>

          <div className="form-field">
            <Label>Açıklama (Opsiyonel)</Label>
            <Input 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
              placeholder="Nakit ödeme vb." 
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-2 text-xs text-destructive">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {error}
            </div>
          )}
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>İptal</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="gap-2">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            Ödemeyi Kaydet
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
