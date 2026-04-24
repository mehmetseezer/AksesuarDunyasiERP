'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Building2,
  ArrowLeft,
  Phone,
  TrendingDown,
  Package,
  Calendar,
  Loader2,
  AlertCircle,
  CreditCard,
  CheckCircle2,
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
import { Supplier, Purchase } from '@/lib/types';
import { cn } from '@/lib/utils';

function fmt(n: string | number) {
  return `₺${Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`;
}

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

  const { data: purchases,
    meta,
    page,
    isLoading: purchasesLoading,
    goToPage, limit, changeLimit } = usePagination<Purchase>('/purchases', {}, { initialLimit: 10 });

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

  const supplierPurchases = purchases.filter(
    (p) => p.supplier_id !== undefined && String(p.supplier_id ?? '') === id,
  );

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
          {(row.items ?? []).slice(0, 2).map((item, i) => (
            <span key={i} className="text-sm">
              {item.bulkProduct
                ? `${item.bulkProduct.brand} ${item.bulkProduct.model} ×${item.quantity}`
                : item.singleDevice
                ? `${item.singleDevice.name} (${item.singleDevice.imei})`
                : '—'}
            </span>
          ))}
          {(row.items?.length ?? 0) > 2 && (
            <span className="text-xs text-muted-foreground">+{row.items!.length - 2} daha</span>
          )}
        </div>
      ),
    },
    {
      key: 'total_amount',
      header: 'Tutar',
      render: (row) => <span className="font-semibold">{fmt(row.total_amount)}</span>,
    },
    {
      key: 'paid_amount',
      header: 'Ödenen',
      render: (row) => <span className="text-success font-semibold">{fmt(row.paid_amount)}</span>,
    },
    {
      key: 'remaining',
      header: 'Kalan',
      render: (row) => {
        const rem = Number(row.total_amount) - Number(row.paid_amount);
        return <span className={cn('font-semibold', rem > 0 ? 'text-destructive' : 'text-muted-foreground')}>{fmt(rem)}</span>;
      },
    },
    {
      key: 'employee',
      header: 'Personel',
      render: (row) => <span className="text-sm text-muted-foreground">{row.employee?.name ?? '—'}</span>,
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
              <Building2 className="h-7 w-7 text-primary" />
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
                {fmt(supplier.total_debt)}
              </p>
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

      {/* Purchases */}
      <Card className="border-border/60">
        <CardHeader className="border-b border-border/60">
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" />
            Alım Geçmişi
          </CardTitle>
          <CardDescription>Bu tedarikçiden yapılan tüm alımlar</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <DataTable
            columns={columns}
            data={purchases.filter((p) => String(p.supplier?.name ?? '') !== '' || true)}
            isLoading={purchasesLoading}
            emptyText="Henüz alım kaydı yok"
            emptyIcon={<Package className="h-8 w-8 text-muted-foreground/40" />}
            rowKey={(r) => r.id}
          />
        </CardContent>
      </Card>
      <PaginationBar page={page} totalPages={meta.totalPages} onPageChange={goToPage}  limit={limit} onLimitChange={changeLimit} />
      
      {showPaymentModal && supplier && (
        <SupplierPaymentModal
          supplier={supplier}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={() => {
            setShowPaymentModal(false);
            loadSupplier();
          }}
        />
      )}
    </div>
  );
}

// ─── Payment Modal ──────────────────────────────────────────────
function SupplierPaymentModal({
  supplier,
  onClose,
  onSuccess,
}: {
  supplier: Supplier;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const maxAmount = Number(supplier.total_debt);
  const [amount, setAmount] = useState(String(maxAmount));
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    const val = parseFloat(amount);
    if (!amount || isNaN(val) || val <= 0) {
      setError('Geçerli bir tutar girin');
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      await api.post(`/suppliers/${supplier.id}/pay`, {
        amount: val,
        description: description || undefined,
      });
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
            <span className="font-bold text-destructive">{fmt(maxAmount)}</span>
          </div>
          
          <div className="form-field">
            <Label>Ödenecek Tutar (₺) *</Label>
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
