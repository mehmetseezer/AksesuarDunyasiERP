'use client';

import { useState } from 'react';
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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import api from '@/lib/axios';
import { Customer } from '@/lib/types';
import { cn } from '@/lib/utils';

function fmt(n: string | number) {
  return `₺${Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`;
}

export default function CustomersPage() {
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Customer | null>(null);

  const { data: customers, meta, page, isLoading, goToPage, refetch, limit, changeLimit } = usePagination<Customer>('/customers', {}, { initialLimit: 15 });

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      (c.identity_no ?? '').includes(search),
  );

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
      headerClassName: 'w-16',
      render: (row) => (
        <Button
          size="sm"
          variant="ghost"
          className="h-7 w-7 p-0"
          onClick={() => { setEditTarget(row); setShowForm(true); }}
        >
          <Edit2 className="h-3.5 w-3.5" />
        </Button>
      ),
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Müşteriler</h1>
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
      />

      <PaginationBar page={page} totalPages={meta.totalPages} onPageChange={goToPage}  limit={limit} onLimitChange={changeLimit} />

      {showForm && (
        <CustomerFormModal
          customer={editTarget}
          onClose={() => { setShowForm(false); setEditTarget(null); }}
          onSuccess={() => { refetch(); setShowForm(false); setEditTarget(null); }}
        />
      )}
    </div>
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
    if (!name || !phone) { setError('İsim ve telefon zorunlu'); return; }
    setIsSubmitting(true); setError(null);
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