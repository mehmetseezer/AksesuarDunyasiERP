'use client';

import { useEffect, useState } from 'react';
import { Money } from '@/components/ui/money';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Truck,
  Phone,
  Package,
  Calendar,
  Loader2,
  AlertCircle,
  CreditCard,
  RotateCcw,
  Eye,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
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
import { Card, CardContent } from '@/components/ui/card';

// ─── Shared components ───────────────────────────────────────────
import { PageHeader } from '@/components/shared/PageHeader';
import { SectionCard } from '@/components/shared/SectionCard';
import { TransactionStatusBadge, ItemStatusBadge } from '@/components/shared/StatusBadge';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';

// ─── Feature components ──────────────────────────────────────────
import { SupplierPaymentModal } from '@/components/features/suppliers/SupplierPaymentModal';
import { PurchaseDetailModal } from '@/components/features/suppliers/PurchaseDetailModal';

function dateStr(d: string) {
  return new Date(d).toLocaleDateString('tr-TR', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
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

  const {
    data: purchases,
    meta,
    page,
    isLoading: purchasesLoading,
    goToPage,
    limit,
    changeLimit,
    refetch: refetchPurchases,
  } = usePagination<Purchase>('/purchases', { supplier_id: id }, { initialLimit: 10 });

  const {
    data: payments,
    meta: paymentsMeta,
    page: paymentsPage,
    isLoading: paymentsLoading,
    goToPage: goToPaymentsPage,
    limit: paymentsLimit,
    changeLimit: changePaymentsLimit,
    refetch: refetchPayments,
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
    api
      .get<any>(`/suppliers/${id}`)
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
            const linkHref = isBulk
              ? `/devices/bulk/${item.bulk_product_id}`
              : `/devices/${item.single_device_id}`;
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
      render: (row) => (
        <span className="font-semibold">
          <Money amount={row.total_amount} specificRate={row.usd_rate} />
        </span>
      ),
    },
    {
      key: 'paid_amount',
      header: 'Ödenen',
      render: (row) => (
        <span className="text-success font-semibold">
          <Money amount={row.paid_amount} specificRate={row.usd_rate} />
        </span>
      ),
    },
    {
      key: 'remaining',
      header: 'Kalan',
      render: (row) => {
        const rem = Number(row.total_amount) - Number(row.paid_amount);
        return (
          <span className={cn('font-semibold', rem > 0 ? 'text-destructive' : 'text-muted-foreground')}>
            <Money amount={rem} specificRate={row.usd_rate} />
          </span>
        );
      },
    },
    {
      key: 'usd_rate',
      header: 'Kur',
      render: (row) => (
        <span className="text-xs font-mono text-muted-foreground">
          {(Number(row.usd_rate) || 0).toFixed(2)}
        </span>
      ),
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
          <Button
            size="sm"
            variant="ghost"
            className="h-7 w-7 p-0"
            title="İncele"
            onClick={() => setSelectedPurchase(row)}
          >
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
          <span
            className={cn(
              'text-sm font-semibold',
              isCancelled ? 'text-muted-foreground line-through decoration-destructive/40' : 'text-foreground',
            )}
          >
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
          <span
            className={cn(
              'font-black text-sm',
              isCancelled ? 'text-muted-foreground' : isIncome ? 'text-success' : 'text-destructive',
            )}
          >
            {isIncome ? '+' : '-'}
            <Money amount={row.amount} hideUsd />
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
            className="h-8 text-xs font-bold text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/20 hover:border-destructive/30 rounded-xl gap-1"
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
        <Link href="/suppliers">
          <Button variant="outline">Geri Dön</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* ── Header ── */}
      <PageHeader
        title={supplier.name}
        description={`Kayıt: ${dateStr(supplier.created_at)}`}
        backHref="/suppliers"
        backLabel="Tedarikçiler"
        icon={<Truck className="h-5 w-5 text-primary" />}
      />

      {/* ── Supplier Info + Debt Card ── */}
      <div className="grid gap-4 sm:grid-cols-3 animate-fade-in-up">
        {/* Info Card */}
        <Card className="border-border/60 sm:col-span-2">
          <CardContent className="p-4 sm:p-6 flex items-start gap-4">
            <div className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10">
              <Truck className="h-6 w-6 sm:h-7 sm:w-7 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight truncate">
                {supplier.name}
              </h2>
              {supplier.phone && (
                <p className="flex items-center gap-1.5 text-muted-foreground mt-1 text-sm">
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                  {supplier.phone}
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-2">
                Kayıt: {dateStr(supplier.created_at)}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Debt Card */}
        <Card className="border-border/60">
          <CardContent className="p-4 sm:p-6 flex items-center justify-between gap-3">
            <div className="flex flex-col justify-center min-w-0">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Toplam Borç</p>
              <p
                className={cn(
                  'text-2xl sm:text-4xl font-bold mt-1',
                  Number(supplier.total_debt) > 0 ? 'text-destructive' : 'text-success',
                )}
              >
                <Money amount={supplier.total_debt} hideUsd />
              </p>
              {Number(supplier.total_debt) > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                  <span className="text-[10px] px-1.5 py-0.5 bg-destructive/10 text-destructive font-black rounded border border-destructive/20 shrink-0">
                    USD
                  </span>
                  <p className="text-base sm:text-xl font-mono font-bold text-destructive">
                    {supplier.total_debt_usd
                      ? `$${Number(supplier.total_debt_usd).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                      : '...'}
                  </p>
                </div>
              )}
              {Number(supplier.total_debt) === 0 && (
                <Badge className="mt-2 w-fit badge-emerald">Borç Yok</Badge>
              )}
            </div>
            {Number(supplier.total_debt) > 0 && (
              <Button
                onClick={() => setShowPaymentModal(true)}
                className="gap-2 shrink-0"
                size="sm"
              >
                <CreditCard className="h-4 w-4" />
                <span className="hidden sm:inline">Ödeme Yap</span>
                <span className="sm:hidden">Öde</span>
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      {/* ── Tabs ── */}
      <Tabs defaultValue="purchases" className="w-full min-w-0 animate-fade-in-up stagger-1">
        <TabsList className="grid w-full grid-cols-2 mb-4 bg-muted/60 p-1 rounded-2xl h-auto min-h-[44px]">
          <TabsTrigger
            value="purchases"
            className="rounded-xl font-bold text-xs gap-1 sm:gap-1.5 data-[state=active]:shadow-sm py-2 whitespace-normal text-center leading-tight"
          >
            <Package className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
            <span>Alımlar</span>
          </TabsTrigger>
          <TabsTrigger
            value="payments"
            className="rounded-xl font-bold text-xs gap-1 sm:gap-1.5 data-[state=active]:shadow-sm py-2 whitespace-normal text-center leading-tight"
          >
            <CreditCard className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
            <span className="hidden sm:inline">Ödemeler &amp; Cari Hareketler</span>
            <span className="sm:hidden">Ödemeler</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent
          value="purchases"
          className="space-y-4 focus-visible:outline-none focus-visible:ring-0 min-w-0"
        >
          <SectionCard
            title="Alım Geçmişi"
            description="Bu tedarikçiden yapılan tüm alımlar"
            icon={<Package className="h-5 w-5" />}
            noPadding
          >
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
          </SectionCard>
          <PaginationBar
            page={page}
            totalPages={meta.totalPages}
            onPageChange={goToPage}
            limit={limit}
            onLimitChange={changeLimit}
          />
        </TabsContent>

        <TabsContent
          value="payments"
          className="space-y-4 focus-visible:outline-none focus-visible:ring-0 min-w-0"
        >
          <SectionCard
            title="Ödeme ve Cari Hareketler"
            description="Tedarikçiye yapılan ödemeler ve geri alma hareketleri"
            icon={<CreditCard className="h-5 w-5" />}
            noPadding
          >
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
          </SectionCard>
          <PaginationBar
            page={paymentsPage}
            totalPages={paymentsMeta.totalPages}
            onPageChange={goToPaymentsPage}
            limit={paymentsLimit}
            onLimitChange={changePaymentsLimit}
          />
        </TabsContent>
      </Tabs>

      {/* ── Modals ── */}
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

      {/* ── Cancel Payment Dialog ── */}
      {cancelPaymentTarget && (
        <Dialog open={!!cancelPaymentTarget} onOpenChange={() => setCancelPaymentTarget(null)}>
          <DialogContent className="sm:max-w-md rounded-3xl border-border/80 shadow-2xl">
            <DialogHeader>
              <DialogTitle className="font-black text-xl tracking-tight text-destructive">
                Ödemeyi İptal Et
              </DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-4 py-2">
              <div className="p-4 rounded-2xl bg-destructive/5 text-foreground border border-destructive/10 text-xs font-medium leading-relaxed">
                Bu ödemeyi iptal etmek, ödeme tutarını tedarikçi borcuna geri ekleyecek ve kasadan
                düşecektir. Ayrıca bu ödemeye bağlı gider kaydı silinecektir.
                <div className="mt-2 font-mono font-bold text-sm">
                  Tutar: <Money amount={cancelPaymentTarget.amount} hideUsd />
                </div>
              </div>

              <div className="form-field animate-fade-in-up">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                  İptal Gerekçesi *
                </Label>
                <Input
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Örn: Hatalı tutar girişi"
                  className="h-11 font-bold rounded-xl mt-1"
                />
              </div>

              {cancelError && (
                <div className="text-xs font-bold text-destructive px-1.5">{cancelError}</div>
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
                {isCancelingPayment ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <X className="h-4 w-4" />
                )}
                Ödemeyi İptal Et
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
