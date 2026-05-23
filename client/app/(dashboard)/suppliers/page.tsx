'use client';

import { useState } from 'react';
import { Money } from '@/components/ui/money';
import { validatePhone } from '@/lib/validation';
import {
  Truck,
  Plus,
  Search,
  Phone,
  TrendingDown,
  Edit2,
  Trash2,
  ChevronRight,
  Loader2,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  Download,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { PaginationBar } from '@/components/ui/pagination';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { useRole } from '@/hooks/useRole';
import { usePagination } from '@/hooks/usePagination';
import { useDebounce } from '@/hooks/useDebounce';
import api from '@/lib/axios';
import { Supplier } from '@/lib/types';
import { cn } from '@/lib/utils';
import Link from 'next/link';

import { useUndo } from '@/contexts/UndoContext';

// ─── Shared components ───────────────────────────────────────────
import { PageHeader } from '@/components/shared/PageHeader';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';

// ─── Page ────────────────────────────────────────────────────────
export default function SuppliersPage() {
  const { isAdmin, isManager } = useRole();
  const canEdit = isAdmin || isManager;
  const { pushUndoAction } = useUndo();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Supplier | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Supplier | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleExportExcel = async () => {
    setIsExporting(true);
    try {
      const response = await api.post(
        '/suppliers/export',
        { search: debouncedSearch || undefined },
        { responseType: 'blob' },
      );
      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `tedarikciler_${Date.now()}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Excel raporu başarıyla indirildi');
    } catch {
      toast.error('Rapor indirilirken bir hata oluştu');
    } finally {
      setIsExporting(false);
    }
  };

  interface SupplierStats {
    totalDebt: number;
    totalDebtUsd: number;
    totalReceivable: number;
    balance: number;
  }

  const {
    data: suppliers,
    meta,
    page,
    isLoading,
    goToPage,
    refetch,
    limit,
    changeLimit,
    stats,
  } = usePagination<Supplier, SupplierStats>(
    '/suppliers',
    { search: debouncedSearch || undefined },
    { initialLimit: 15 },
  );
  const s = stats as SupplierStats | null;

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await api.delete(`/suppliers/${deleteTarget.id}`);
      refetch();
      setDeleteTarget(null);
      pushUndoAction('Tedarikçi silindi!', () => {
        refetch();
      });
    } catch (e: unknown) {
      const errorMsg = e as { response?: { data?: { message?: string } } };
      toast.error(errorMsg?.response?.data?.message || 'Silme işlemi başarısız');
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: ColumnDef<Supplier>[] = [
    {
      key: 'name',
      header: 'Tedarikçi',
      render: (row) => (
        <Link
          href={`/suppliers/${row.id}`}
          className="font-semibold text-foreground hover:text-primary transition-colors flex items-center gap-1.5"
        >
          <Truck className="h-3.5 w-3.5 text-primary shrink-0" />
          {row.name}
        </Link>
      ),
    },
    {
      key: 'phone',
      header: 'Telefon',
      render: (row) =>
        row.phone ? (
          <span className="flex items-center gap-1.5 text-muted-foreground text-sm">
            <Phone className="h-3.5 w-3.5" />
            {row.phone}
          </span>
        ) : (
          <span className="text-muted-foreground text-sm">—</span>
        ),
    },
    {
      key: 'total_debt',
      header: 'Toplam Borç',
      render: (row) => (
        <div className="flex flex-col">
          <span
            className={cn(
              'font-semibold',
              Number(row.total_debt) > 0 ? 'text-destructive' : 'text-success',
            )}
          >
            <Money amount={row.total_debt} hideUsd />
          </span>
          {Number(row.total_debt) > 0 && (
            <div className="flex items-center gap-1">
              <span className="text-[10px] px-1 bg-primary/10 text-primary font-bold rounded">
                USD
              </span>
              <span className="text-[10px] text-muted-foreground font-mono font-bold">
                {row.total_debt_usd
                  ? `$${Number(row.total_debt_usd).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                  : '...'}
              </span>
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'İşlemler',
      headerClassName: 'w-24',
      render: (row) =>
        canEdit ? (
          <div className="flex items-center gap-1 justify-end">
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 p-0"
              onClick={() => {
                setEditTarget(row);
                setShowForm(true);
              }}
            >
              <Edit2 className="h-3.5 w-3.5" />
            </Button>
            {isAdmin && (
              <Button
                size="sm"
                variant="ghost"
                className="h-7 w-7 p-0 hover:text-destructive"
                onClick={() => setDeleteTarget(row)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
            <Link href={`/suppliers/${row.id}`}>
              <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        ) : null,
    },
  ];

  return (
    <div className="page-container">
      {/* ── Header ── */}
      <PageHeader
        title="Tedarikçiler"
        description="Tedarikçi firmalar ve borç durumu"
        icon={<Truck className="h-5 w-5 text-primary" />}
        actions={
          <>
            <Button
              variant="outline"
              className="gap-2 bg-card border-border/60 hover:text-primary transition-colors"
              onClick={handleExportExcel}
              disabled={isExporting}
            >
              {isExporting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">Excel İndir</span>
              <span className="sm:hidden">Excel</span>
            </Button>
            {canEdit && (
              <Button
                className="gap-2"
                onClick={() => {
                  setEditTarget(null);
                  setShowForm(true);
                }}
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Yeni Tedarikçi</span>
                <span className="sm:hidden">Tedarikçi</span>
              </Button>
            )}
          </>
        }
      />

      {/* ── Stats ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in-up">
        <Card className="border-border/60 bg-card shadow-card relative overflow-hidden group hover-lift">
          <div className="absolute top-0 left-0 w-1 h-full bg-destructive" />
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                  Toplam Borç
                </p>
                <div className="text-2xl font-bold mt-1 text-destructive">
                  {s ? (
                    <div className="flex flex-col">
                      <Money amount={s.totalDebt} hideUsd />
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] px-1.5 py-0.5 bg-destructive/10 text-destructive font-black rounded border border-destructive/20">
                          USD
                        </span>
                        <span className="text-sm font-mono font-bold">
                          {s.totalDebtUsd
                            ? `$${Number(s.totalDebtUsd).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                            : '...'}
                        </span>
                      </div>
                    </div>
                  ) : (
                    '...'
                  )}
                </div>
              </div>
              <div className="bg-destructive/10 p-2.5 rounded-xl transition-transform group-hover:scale-110">
                <TrendingDown className="h-5 w-5 text-destructive" />
              </div>
            </div>
            <p className="text-[10px] text-muted-foreground mt-2 font-medium">
              Tedarikçilere ödenecek toplam tutar
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card shadow-card relative overflow-hidden group hover-lift">
          <div className="absolute top-0 left-0 w-1 h-full bg-success" />
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                  Toplam Alacak
                </p>
                <p className="text-2xl font-bold mt-1 text-success">
                  {s ? <Money amount={s.totalReceivable} hideUsd /> : '...'}
                </p>
              </div>
              <div className="bg-success/10 p-2.5 rounded-xl transition-transform group-hover:scale-110">
                <Truck className="h-5 w-5 text-success" />
              </div>
            </div>
            <p className="text-[10px] text-muted-foreground mt-2 font-medium">
              Eksi borçların toplamı (Alacaklarımız)
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-card shadow-card relative overflow-hidden group hover-lift">
          <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                  Genel Denge
                </p>
                <p
                  className={cn(
                    'text-2xl font-bold mt-1',
                    s && s.balance < 0
                      ? 'text-success'
                      : s && s.balance > 0
                      ? 'text-destructive'
                      : 'text-primary',
                  )}
                >
                  {s ? <Money amount={s.balance} hideUsd /> : '...'}
                </p>
              </div>
              <div className="bg-primary/10 p-2.5 rounded-xl transition-transform group-hover:scale-110">
                <CreditCard className="h-5 w-5 text-primary" />
              </div>
            </div>
            <p className="text-[10px] text-muted-foreground mt-2 font-medium">
              Borç ve alacak sonrası net bakiye
            </p>
          </CardContent>
        </Card>
      </div>

      {/* ── Search ── */}
      <div className="relative max-w-sm animate-fade-in-up stagger-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="İsim veya telefon ara..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* ── Table ── */}
      <div className="animate-fade-in-up stagger-2">
        <DataTable
          columns={columns}
          data={suppliers}
          isLoading={isLoading}
          emptyText="Tedarikçi bulunamadı"
          emptyIcon={<Truck className="h-8 w-8 text-muted-foreground/40" />}
          rowKey={(r) => r.id}
          tableId="suppliers"
          page={page}
          limit={limit}
        />
      </div>

      {/* ── Pagination ── */}
      <PaginationBar
        page={page}
        totalPages={meta.totalPages}
        onPageChange={goToPage}
        limit={limit}
        onLimitChange={changeLimit}
      />

      {/* ── Form Modal ── */}
      {showForm && (
        <SupplierFormModal
          supplier={editTarget}
          onClose={() => {
            setShowForm(false);
            setEditTarget(null);
          }}
          onSuccess={() => {
            refetch();
            setShowForm(false);
            setEditTarget(null);
          }}
        />
      )}

      {/* ── Delete Confirm ── */}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={() => setDeleteTarget(null)}
        title="Tedarikçiyi sil?"
        description={
          <>
            <strong>{deleteTarget?.name}</strong> adlı tedarikçi kalıcı olarak silinecek. Bu işlem
            geri alınamaz.
          </>
        }
        confirmLabel="Sil"
        onConfirm={handleDelete}
        isLoading={isDeleting}
      />
    </div>
  );
}

// ─── Supplier Form Modal ──────────────────────────────────────────
function SupplierFormModal({
  supplier,
  onClose,
  onSuccess,
}: {
  supplier: Supplier | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [name, setName] = useState(supplier?.name ?? '');
  const [phone, setPhone] = useState(supplier?.phone ?? '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!name || !phone) {
      toast.error('İsim ve telefon zorunlu');
      return;
    }
    if (!validatePhone(phone)) {
      toast.error('Geçersiz telefon numarası formatı (Örn: 05xx xxx xx xx)');
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      if (supplier) {
        await api.patch(`/suppliers/${supplier.id}`, { name, phone: phone || undefined });
      } else {
        await api.post('/suppliers', { name, phone: phone || undefined });
      }
      toast.success(supplier ? 'Tedarikçi güncellendi' : 'Yeni tedarikçi kaydedildi');
      onSuccess();
    } catch (e: any) {
      setError(e?.response?.data?.message ?? 'İşlem başarısız');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{supplier ? 'Tedarikçiyi Düzenle' : 'Yeni Tedarikçi'}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-2">
          <div className="form-field">
            <Label>Tedarikçi Adı *</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Firma adı"
            />
          </div>
          <div className="form-field">
            <Label>Telefon *</Label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="05xx xxx xx xx"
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
          <Button variant="outline" onClick={onClose}>
            İptal
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="gap-2">
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            {supplier ? 'Güncelle' : 'Kaydet'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
