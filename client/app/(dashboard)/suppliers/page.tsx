'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Building2,
  Plus,
  Search,
  Phone,
  TrendingDown,
  Edit2,
  Trash2,
  ChevronRight,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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
import { Label } from '@/components/ui/label';
import { PaginationBar } from '@/components/ui/pagination';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { useRole } from '@/hooks/useRole';
import { usePagination } from '@/hooks/usePagination';
import api from '@/lib/axios';
import { Supplier } from '@/lib/types';
import { cn } from '@/lib/utils';
import Link from 'next/link';

// ─── Helpers ─────────────────────────────────────────────────
function fmt(n: string | number) {
  return `₺${Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`;
}

// ─── Page ────────────────────────────────────────────────────
export default function SuppliersPage() {
  const { isAdmin, isManager } = useRole();
  const canEdit = isAdmin || isManager;

  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Supplier | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Supplier | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: suppliers, meta, page, isLoading, error, goToPage, refetch, limit, changeLimit } = usePagination<Supplier>('/suppliers', {}, { initialLimit: 15 });

  const filtered = suppliers.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      (s.phone ?? '').includes(search),
  );

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await api.delete(`/suppliers/${deleteTarget.id}`);
      refetch();
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: ColumnDef<Supplier>[] = [
    {
      key: 'name',
      header: 'Tedarikçi',
      render: (row) => (
        <Link href={`/suppliers/${row.id}`} className="font-semibold text-foreground hover:text-primary transition-colors flex items-center gap-1.5">
          <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />
          {row.name}
        </Link>
      ),
    },
    {
      key: 'phone',
      header: 'Telefon',
      render: (row) => row.phone ? (
        <span className="flex items-center gap-1.5 text-muted-foreground text-sm">
          <Phone className="h-3.5 w-3.5" />{row.phone}
        </span>
      ) : <span className="text-muted-foreground text-sm">—</span>,
    },
    {
      key: 'total_debt',
      header: 'Toplam Borç',
      render: (row) => (
        <span className={cn('font-semibold', Number(row.total_debt) > 0 ? 'text-destructive' : 'text-success')}>
          {fmt(row.total_debt)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      headerClassName: 'w-24',
      render: (row) => canEdit ? (
        <div className="flex items-center gap-1 justify-end">
          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => { setEditTarget(row); setShowForm(true); }}>
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          {isAdmin && (
            <Button size="sm" variant="ghost" className="h-7 w-7 p-0 hover:text-destructive" onClick={() => setDeleteTarget(row)}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
          <Link href={`/suppliers/${row.id}`}>
            <Button size="sm" variant="ghost" className="h-7 w-7 p-0"><ChevronRight className="h-3.5 w-3.5" /></Button>
          </Link>
        </div>
      ) : null,
    },
  ];

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Tedarikçiler</h1>
          <p className="page-description">Tedarikçi firmalar ve borç durumu</p>
        </div>
        {canEdit && (
          <Button className="gap-2" onClick={() => { setEditTarget(null); setShowForm(true); }}>
            <Plus className="h-4 w-4" />
            Yeni Tedarikçi
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Card className="border-border/60">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Toplam Tedarikçi</p>
            <p className="text-3xl font-bold mt-1">{meta.total}</p>
          </CardContent>
        </Card>
        <Card className="border-border/60">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Toplam Borç</p>
            <p className="text-3xl font-bold mt-1 text-destructive">
              {fmt(suppliers.reduce((s, sup) => s + Number(sup.total_debt), 0))}
            </p>
          </CardContent>
        </Card>
        <Card className="border-border/60 hidden sm:block">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">Borçlu Tedarikçi</p>
            <p className="text-3xl font-bold mt-1 text-warning">
              {suppliers.filter((s) => Number(s.total_debt) > 0).length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="İsim veya telefon ara..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={filtered}
        isLoading={isLoading}
        emptyText="Tedarikçi bulunamadı"
        emptyIcon={<Building2 className="h-8 w-8 text-muted-foreground/40" />}
        rowKey={(r) => r.id}
      />

      {/* Pagination */}
      <PaginationBar page={page} totalPages={meta.totalPages} onPageChange={goToPage}  limit={limit} onLimitChange={changeLimit} />

      {/* Form Modal */}
      {showForm && (
        <SupplierFormModal
          supplier={editTarget}
          onClose={() => { setShowForm(false); setEditTarget(null); }}
          onSuccess={() => { refetch(); setShowForm(false); setEditTarget(null); }}
        />
      )}

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Tedarikçiyi sil?</AlertDialogTitle>
            <AlertDialogDescription>
              <strong>{deleteTarget?.name}</strong> adlı tedarikçi kalıcı olarak silinecek. Bu işlem geri alınamaz.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>İptal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90" disabled={isDeleting}>
              {isDeleting ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : null}
              Sil
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ─── Form Modal ───────────────────────────────────────────────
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
    if (!name.trim()) { setError('Tedarikçi adı zorunlu'); return; }
    setIsSubmitting(true); setError(null);
    try {
      if (supplier) {
        await api.patch(`/suppliers/${supplier.id}`, { name, phone: phone || undefined });
      } else {
        await api.post('/suppliers', { name, phone: phone || undefined });
      }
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
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Firma adı" />
          </div>
          <div className="form-field">
            <Label>Telefon</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="05xx xxx xx xx" />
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
            {supplier ? 'Güncelle' : 'Kaydet'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
