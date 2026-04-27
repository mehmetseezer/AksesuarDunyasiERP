'use client';

import { useState } from 'react';
import { validatePhone } from '@/lib/validation';
import {
  Users,
  Plus,
  Search,
  Phone,
  CreditCard,
  Edit2,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ChevronRight,
  Trash2,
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { PaginationBar } from '@/components/ui/pagination';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { usePagination } from '@/hooks/usePagination';
import { useRole } from '@/hooks/useRole';
import api from '@/lib/axios';
import { Customer } from '@/lib/types';
import { cn } from '@/lib/utils';

function fmt(n: string | number) {
  return `₺${Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`;
}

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

  const { data: customers, meta, page, isLoading, goToPage, refetch, limit, changeLimit } = usePagination<Customer>('/customers', {}, { initialLimit: 15 });

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      (c.identity_no ?? '').includes(search),
  );

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await api.delete(`/customers/${deleteTarget.id}`);
      toast.success('Müşteri başarıyla silindi');
      refetch();
      setDeleteTarget(null);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Silme işlemi başarısız');
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: ColumnDef<Customer>[] = [
    {
      key: 'name',
      header: 'Müşteri',
      render: (row) => (
        <div className="flex flex-col">
          <span className="font-semibold text-foreground">{row.name}</span>
          {row.identity_no && <span className="text-xs text-muted-foreground">TC: {row.identity_no}</span>}
        </div>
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
        <span className={cn('font-semibold', Number(row.balance) > 0 ? 'text-destructive' : 'text-muted-foreground')}>
          {Number(row.balance) > 0 ? fmt(row.balance) : '—'}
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
      header: '',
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
        <Button className="gap-2" onClick={() => { setEditTarget(null); setShowForm(true); }}>
          <Plus className="h-4 w-4" />
          Yeni Müşteri
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <Card className="border-border/60">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Toplam Müşteri</p>
            <p className="text-3xl font-bold mt-1">{meta.total}</p>
          </CardContent>
        </Card>
        <Card className="border-border/60">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Borçlu Müşteri</p>
            <p className="text-3xl font-bold mt-1 text-destructive">
              {customers.filter((c) => Number(c.balance) > 0).length}
            </p>
          </CardContent>
        </Card>
        <Card className="border-border/60 hidden sm:block">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Toplam Alacak</p>
            <p className="text-3xl font-bold mt-1 text-destructive">
              {fmt(customers.reduce((s, c) => s + Number(c.balance), 0))}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="İsim, telefon veya TC ara..."
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={filtered}
        isLoading={isLoading}
        emptyText="Müşteri bulunamadı"
        emptyIcon={<Users className="h-8 w-8 text-muted-foreground/40" />}
        rowKey={(r) => r.id}
        tableId="customers"
      />

      <PaginationBar page={page} totalPages={meta.totalPages} onPageChange={goToPage}  limit={limit} onLimitChange={changeLimit} />

      {showForm && (
        <CustomerFormModal
          customer={editTarget}
          onClose={() => { setShowForm(false); setEditTarget(null); }}
          onSuccess={() => { refetch(); setShowForm(false); setEditTarget(null); }}
        />
      )}

      {showPayment && (
        <CustomerPaymentModal
          customer={paymentTarget!}
          mode={paymentMode}
          onClose={() => { setShowPayment(false); setPaymentTarget(null); }}
          onSuccess={() => { refetch(); setShowPayment(false); setPaymentTarget(null); }}
        />
      )}

      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Müşteriyi silmek istediğinize emin misiniz?</AlertDialogTitle>
            <AlertDialogDescription>
              <strong>{deleteTarget?.name}</strong> isimli müşteri sistemden silinecek. 
              {Number(deleteTarget?.balance) > 0 && (
                <div className="mt-2 p-2 bg-destructive/10 text-destructive rounded-lg text-xs font-bold">
                  DİKKAT: Bu müşterinin {fmt(deleteTarget!.balance)} borcu bulunmaktadır!
                </div>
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

// ─── Payment Modal ──────────────────────────────────────────────
function CustomerPaymentModal({
  customer,
  mode,
  onClose,
  onSuccess,
}: {
  customer: Customer;
  mode: 'PAY' | 'RECEIVE';
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!amount || Number(amount) <= 0) { toast.error('Geçerli bir tutar girin'); return; }
    setIsSubmitting(true);
    try {
      const endpoint = mode === 'PAY' ? `/customers/${customer.id}/pay` : `/customers/${customer.id}/receive`;
      await api.post(endpoint, {
        amount: Number(amount),
        description: description || undefined,
      });
      onSuccess();
    } catch (e: any) {
      setError(e?.response?.data?.message ?? 'İşlem başarısız');
    } finally { setIsSubmitting(false); }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{mode === 'PAY' ? 'Müşteriye Ödeme Yap' : 'Müşteriden Tahsilat Yap'}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-2">
          <div className="rounded-xl bg-muted/40 p-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Müşteri:</span>
              <span className="font-semibold">{customer.name}</span>
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-muted-foreground">Mevcut Bakiye:</span>
              <span className={cn('font-bold', Number(customer.balance) > 0 ? 'text-destructive' : 'text-success')}>
                {fmt(customer.balance)}
              </span>
            </div>
          </div>

          <div className="form-field">
            <Label>Tutar (₺)</Label>
            <Input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              autoFocus
            />
          </div>

          <div className="form-field">
            <Label>Açıklama (Opsiyonel)</Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Örn: Borç kapama, Tahsilat..."
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-2 text-xs text-destructive">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />{error}
            </div>
          )}
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>İptal</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="gap-2" variant={mode === 'PAY' ? 'destructive' : 'default'}>
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
            {mode === 'PAY' ? 'Ödemeyi Onayla' : 'Tahsilatı Onayla'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Form Modal ───────────────────────────────────────────────
function CustomerFormModal({
  customer,
  onClose,
  onSuccess,
}: {
  customer: Customer | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [name, setName] = useState(customer?.name ?? '');
  const [phone, setPhone] = useState(customer?.phone ?? '');
  const [identityNo, setIdentityNo] = useState(customer?.identity_no ?? '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!name || !phone) { toast.error('İsim ve telefon zorunlu'); return; }
    if (!validatePhone(phone)) { toast.error('Geçersiz telefon numarası formatı (Örn: 05xx xxx xx xx)'); return; }
    setIsSubmitting(true);
    try {
      if (customer) {
        await api.patch(`/customers/${customer.id}`, {
          name,
          phone,
          identity_no: identityNo || undefined,
        });
      } else {
        await api.post('/customers', {
          name,
          phone,
          identity_no: identityNo || undefined,
        });
      }
      onSuccess();
    } catch (e: any) {
      setError(e?.response?.data?.message ?? 'İşlem başarısız');
    } finally { setIsSubmitting(false); }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{customer ? 'Müşteriyi Düzenle' : 'Yeni Müşteri'}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-2">
          <div className="form-field">
            <Label>Ad Soyad *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ahmet Yılmaz" />
          </div>
          <div className="form-field">
            <Label>Telefon *</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="05xx xxx xx xx" />
          </div>
          <div className="form-field">
            <Label>TC Kimlik No (Opsiyonel)</Label>
            <Input value={identityNo} onChange={(e) => setIdentityNo(e.target.value)} placeholder="12345678901" />
          </div>
          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-2 text-xs text-destructive">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />{error}
            </div>
          )}
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>İptal</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="gap-2">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            {customer ? 'Güncelle' : 'Kaydet'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}