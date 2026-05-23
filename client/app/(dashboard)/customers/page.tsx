'use client';

import { useState } from 'react';
import { Money } from '@/components/ui/money';
import Link from 'next/link';
import {
  Users,
  Plus,
  Phone,
  CreditCard,
  Edit2,
  Trash2,
  TrendingUp,
  TrendingDown,
  Download,
  Loader2,
  ChevronRight,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PaginationBar } from '@/components/ui/pagination';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { usePagination } from '@/hooks/usePagination';
import { useDebounce } from '@/hooks/useDebounce';
import { useRole } from '@/hooks/useRole';
import { useUndo } from '@/contexts/UndoContext';
import api from '@/lib/axios';
import { Customer } from '@/lib/types';
import { cn } from '@/lib/utils';
import { CustomerFormModal } from '@/components/customer-form-modal';
import { CustomerPaymentModal } from '@/components/customer-payment-modal';
import { PageHeader } from '@/components/shared/PageHeader';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Search } from 'lucide-react';

export default function CustomersPage() {
  const { isAdmin } = useRole();
  const { pushUndoAction } = useUndo();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Customer | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [paymentMode, setPaymentMode] = useState<'PAY' | 'RECEIVE'>('RECEIVE');
  const [paymentTarget, setPaymentTarget] = useState<Customer | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleExportExcel = async () => {
    setIsExporting(true);
    try {
      const response = await api.post(
        '/customers/export',
        { search: debouncedSearch.trim() || undefined },
        { responseType: 'blob' }
      );
      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `musteriler_${new Date().toISOString().slice(0,10)}.xlsx`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Müşteri listesi dışa aktarıldı');
    } catch (err) {
      console.error(err);
      toast.error('Dışa aktarma başarısız');
    } finally {
      setIsExporting(false);
    }
  };

  const { data: customers, meta, page, isLoading, goToPage, refetch, limit, changeLimit } = usePagination<Customer>(
    '/customers',
    { search: debouncedSearch.trim() || undefined },
    { initialLimit: 15 }
  );

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await api.delete(`/customers/${deleteTarget.id}`);
      refetch();
      setDeleteTarget(null);
      pushUndoAction('Müşteri silindi!', () => {
        refetch();
      });
    } catch (e: unknown) {
      const errorMsg = e as { response?: { data?: { message?: string } } };
      toast.error(errorMsg?.response?.data?.message || 'Silme işlemi başarısız');
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: ColumnDef<Customer>[] = [
    {
      key: 'name',
      header: 'Müşteri',
      render: (row) => (
        <Link href={`/customers/${row.id}`} className="flex flex-col group">
          <span className="font-semibold text-foreground group-hover:text-primary transition-colors flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-primary shrink-0" />
            {row.name}
          </span>
          {row.identity_no && <span className="text-xs text-muted-foreground pl-5">TC: {row.identity_no}</span>}
        </Link>
      ),
    },
    {
      key: 'phone',
      header: 'Telefon',
      render: (row) => (
        <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Phone className="h-3.5 w-3.5" />{row.phone}
        </span>
      ),
    },
    {
      key: 'balance',
      header: 'Bakiye (Borç)',
      render: (row) => (
        <span className={cn('font-semibold', Number(row.balance) > 0 ? 'text-destructive' : Number(row.balance) < 0 ? 'text-success' : 'text-muted-foreground')}>
          <Money amount={row.balance} />
        </span>
      ),
    },
    {
      key: 'created_at',
      header: 'Kayıt Tarihi',
      render: (row) => (
        <span className="text-sm text-muted-foreground">
          {new Date(row.created_at).toLocaleDateString('tr-TR')}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'İşlemler',
      headerClassName: 'w-36',
      render: (row) => (
        <div className="flex items-center gap-1 justify-end">
          <Button
            size="sm" variant="ghost"
            className="h-8 px-2 text-xs gap-1 text-success hover:text-success hover:bg-success/10"
            onClick={() => { setPaymentTarget(row); setPaymentMode('RECEIVE'); setShowPayment(true); }}
          >
            <TrendingDown className="h-3 w-3" /> Al
          </Button>
          <Button
            size="sm" variant="ghost"
            className="h-8 px-2 text-xs gap-1 text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={() => { setPaymentTarget(row); setPaymentMode('PAY'); setShowPayment(true); }}
          >
            <CreditCard className="h-3 w-3" /> Öde
          </Button>
          <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => { setEditTarget(row); setShowForm(true); }}>
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          {isAdmin && (
            <Button size="sm" variant="ghost" className="h-8 w-8 p-0 hover:text-destructive" onClick={() => setDeleteTarget(row)}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
          <Link href={`/customers/${row.id}`}>
            <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="page-container">
      {/* ── Header ── */}
      <PageHeader
        title="Müşteriler"
        description="Müşteri kayıtları ve bakiye durumu"
        icon={<Users className="h-5 w-5 text-primary" />}
        actions={
          <>
            <Button
              variant="outline"
              className="gap-2 bg-card border-border/60 hover:text-primary transition-colors"
              onClick={handleExportExcel}
              disabled={isExporting}
            >
              {isExporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              <span className="hidden sm:inline">Excel İndir</span>
              <span className="sm:hidden">Excel</span>
            </Button>
            <Button
              className="gap-2"
              onClick={() => { setEditTarget(null); setShowForm(true); }}
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Yeni Müşteri</span>
              <span className="sm:hidden">Müşteri</span>
            </Button>
          </>
        }
      />

      {/* ── Search ── */}
      <div className="relative max-w-sm animate-fade-in-up stagger-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Müşteri adı veya telefon..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* ── Table ── */}
      <div className="animate-fade-in-up stagger-2">
        <DataTable
          columns={columns}
          data={customers}
          isLoading={isLoading}
          emptyText="Müşteri bulunamadı"
          emptyIcon={<Users className="h-8 w-8 text-muted-foreground/40" />}
          rowKey={(r) => r.id}
          tableId="customers"
          page={page}
          limit={limit}
        />
      </div>

      <PaginationBar
        page={page}
        totalPages={meta.totalPages}
        onPageChange={goToPage}
        limit={limit}
        onLimitChange={changeLimit}
      />

      {/* ── Modals ── */}
      {showForm && (
        <CustomerFormModal
          customer={editTarget}
          onClose={() => { setShowForm(false); setEditTarget(null); }}
          onSuccess={() => { setShowForm(false); setEditTarget(null); refetch(); }}
        />
      )}

      {showPayment && paymentTarget && (
        <CustomerPaymentModal
          customerId={paymentTarget.id}
          customerName={paymentTarget.name}
          initialMode={paymentMode}
          onClose={() => setShowPayment(false)}
          onSuccess={() => { setShowPayment(false); refetch(); }}
          onUndo={refetch}
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={() => setDeleteTarget(null)}
        title="Müşteriyi sil?"
        description={
          <>
            <strong>{deleteTarget?.name}</strong> adlı müşteriyi silmek istediğinize emin misiniz?
            {Number(deleteTarget?.balance) !== 0 && (
              <span className="block mt-2 font-bold text-destructive">
                ⚠ Dikkat: Müşterinin bakiyesi sıfır değildir!
              </span>
            )}
          </>
        }
        confirmLabel="Sil"
        onConfirm={handleDelete}
        isLoading={isDeleting}
      />
    </div>
  );
}