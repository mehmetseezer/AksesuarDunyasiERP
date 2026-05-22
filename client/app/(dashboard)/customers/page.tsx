'use client';

import { useState } from 'react';
import { Money } from '@/components/ui/money';
import Link from 'next/link';
import {
  Users,
  Plus,
  Search,
  Phone,
  CreditCard,
  Edit2,
  Loader2,
  Trash2,
  Download,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Card, CardContent } from '@/components/ui/card';
import { PaginationBar } from '@/components/ui/pagination';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { usePagination } from '@/hooks/usePagination';
import { useRole } from '@/hooks/useRole';
import api from '@/lib/axios';
import { Customer } from '@/lib/types';
import { cn } from '@/lib/utils';
import { CustomerFormModal } from '@/components/customer-form-modal';
import { CustomerPaymentModal } from '@/components/customer-payment-modal';

export default function CustomersPage() {
  const { isAdmin } = useRole();
  const [search, setSearch] = useState('');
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
        { search: search.trim() || undefined },
        { responseType: 'blob' }
      );
      
      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `musteriler_${Date.now()}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Excel raporu başarıyla indirildi');
    } catch (e: any) {
      toast.error('Rapor indirilirken bir hata oluştu');
    } finally {
      setIsExporting(false);
    }
  };

  const { data: customers, meta, page, isLoading, goToPage, refetch, limit, changeLimit } = usePagination<Customer>(
    '/customers',
    { search: search.trim() || undefined },
    { initialLimit: 15 }
  );

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await api.delete(`/customers/${deleteTarget.id}`);
      toast.success('Müşteri başarıyla silindi');
      refetch();
      setDeleteTarget(null);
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
          <span className="font-semibold text-foreground group-hover:text-primary transition-colors">{row.name}</span>
          {row.identity_no && <span className="text-xs text-muted-foreground">TC: {row.identity_no}</span>}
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
      headerClassName: 'w-24',
      render: (row) => (
        <div className="flex items-center gap-1 justify-end">
          <Button
            size="sm"
            variant="ghost"
            className="h-8 px-2 text-xs gap-1 text-success hover:text-success hover:bg-success/10"
            onClick={() => { setPaymentTarget(row); setPaymentMode('RECEIVE'); setShowPayment(true); }}
          >
            <Plus className="h-3 w-3" /> Al
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-8 px-2 text-xs gap-1 text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={() => { setPaymentTarget(row); setPaymentMode('PAY'); setShowPayment(true); }}
          >
            <CreditCard className="h-3 w-3" /> Öde
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0"
            onClick={() => { setEditTarget(row); setShowForm(true); }}
          >
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          {isAdmin && (
            <Button
              size="sm"
              variant="ghost"
              className="h-8 w-8 p-0 hover:text-destructive"
              onClick={() => setDeleteTarget(row)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            Müşteriler
          </h1>
          <p className="page-description">Müşteri kayıtları ve bakiye durumu</p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            className="gap-2 bg-white border-border/60 hover:text-primary transition-colors flex-1 sm:flex-none"
            onClick={handleExportExcel}
            disabled={isExporting}
          >
            {isExporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            <span className="hidden sm:inline">Excel İndir</span>
            <span className="sm:hidden">Excel</span>
          </Button>
          <Button className="gap-2 flex-1 sm:flex-none" onClick={() => { setEditTarget(null); setShowForm(true); }}>
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Yeni Müşteri</span>
            <span className="sm:hidden">Müşteri</span>
          </Button>
        </div>
      </div>

      <Card className="border-border/60">
        <CardContent className="p-0">
          <div className="p-4 border-b border-border/60 flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Müşteri adı veya telefon..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          
          <DataTable
            columns={columns}
            data={customers}
            isLoading={isLoading}
            page={page}
            limit={limit}
          />
          
          <div className="p-4 border-t border-border/60">
            <PaginationBar
              page={page}
              totalPages={meta.totalPages}
              onPageChange={goToPage}
              limit={limit}
              onLimitChange={changeLimit}
            />
          </div>
        </CardContent>
      </Card>

      {showForm && (
        <CustomerFormModal
          customer={editTarget}
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            setShowForm(false);
            refetch();
          }}
        />
      )}

      {showPayment && paymentTarget && (
        <CustomerPaymentModal
          customerId={paymentTarget.id}
          customerName={paymentTarget.name}
          initialMode={paymentMode}
          onClose={() => setShowPayment(false)}
          onSuccess={() => {
            setShowPayment(false);
            refetch();
          }}
          onUndo={refetch}
        />
      )}

      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Emin misiniz?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget?.name} isimli müşteriyi silmek istediğinize emin misiniz? 
              {Number(deleteTarget?.balance) !== 0 && (
                <span className="block mt-2 font-bold text-destructive">
                  Dikkat: Müşterinin bakiyesi sıfır değildir!
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>İptal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90" disabled={isDeleting}>
              {isDeleting && <Loader2 className="h-4 w-4 animate-spin mr-1" />}Sil
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}