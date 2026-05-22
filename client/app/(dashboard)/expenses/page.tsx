'use client';

import { useState, useMemo } from 'react';
import { Money } from '@/components/ui/money';
import {
  TrendingDown,
  Plus,
  Search,
  Trash2,
  Calendar,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PaginationBar } from '@/components/ui/pagination';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { usePagination } from '@/hooks/usePagination';
import { useRole } from '@/hooks/useRole';
import api from '@/lib/axios';
import { useUndo } from '@/contexts/UndoContext';


interface Expense {
  id: number;
  title: string;
  amount: number | string;
  amount_usd?: number | string | null;
  category: string;
  description: string | null;
  created_at: string;
  usd_rate?: number;
  employee: { name: string } | null;
}

const CATEGORIES = ["ALIM", "SATIŞ İADESİ", "FATURA", "MAAŞ", "YEMEK", "KİRA", "ULAŞIM", "KARGO", "VERGİ", "DİĞER"];

export default function ExpensesPage() {
  const { isAdmin } = useRole();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Pagination hook - Parametreleri stabilize et
  const filters = useMemo(() => {
    const f: Record<string, string> = {};
    if (categoryFilter !== 'all') f.category = categoryFilter;
    if (search) f.search = search;
    return f;
  }, [categoryFilter, search]);

  const { data, meta, page, isLoading, goToPage, refetch, limit, changeLimit } =
    usePagination<Expense>('/expenses', filters, { initialLimit: 15 });


  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await api.delete(`/expenses/${deleteTarget.id}`);
      toast.success('Gider kaydı başarıyla silindi');
      refetch();
      setDeleteTarget(null);
    } catch (e: unknown) {
      const errorMsg = e as { response?: { data?: { message?: string } } };
      toast.error(errorMsg?.response?.data?.message || 'Silme işlemi başarısız');
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: ColumnDef<Expense>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => (
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground whitespace-nowrap">
          <Calendar className="h-3.5 w-3.5" />
          {new Date(row.created_at).toLocaleDateString('tr-TR', {
            day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
          })}
        </div>
      ),
    },
    {
      key: 'title',
      header: 'Gider Başlığı',
      render: (row) => (
        <div>
          <p className="font-semibold text-sm">{row.title}</p>
          <span className="inline-flex items-center rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground mt-1">
            {row.category}
          </span>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Tutar',
      render: (row) => (
        <span className="font-bold text-destructive">
          - {<Money 
              amount={row.amount_usd && Number(row.amount_usd) > 0 ? row.amount_usd : row.amount} 
              currency={row.amount_usd && Number(row.amount_usd) > 0 ? 'USD' : 'TL'}
              specificRate={row.usd_rate} 
            />}
        </span>
      ),
    },
    {
      key: 'employee',
      header: 'Personel',
      render: (row) => <span className="text-sm text-muted-foreground">{row.employee?.name || '—'}</span>,
    },
    {
      key: 'usd_rate',
      header: 'Kur',
      render: (row) => <span className="text-xs font-mono text-muted-foreground">{(Number(row.usd_rate) || 0).toFixed(2)}</span>,
    },
    {
      key: 'description',
      header: 'Açıklama',
      render: (row) => <span className="text-xs text-muted-foreground max-w-[300px] break-words block">{row.description || '—'}</span>,
    },
    {
      key: 'actions',
      header: 'İşlemler',
      headerClassName: 'w-16',
      render: (row) => isAdmin ? (
        <div className="flex justify-end">
          <Button size="sm" variant="ghost" className="h-7 w-7 p-0 hover:text-destructive" onClick={() => setDeleteTarget(row)}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ) : null,
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header flex gap-4 flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <TrendingDown className="h-6 w-6 text-primary" />
            Giderler
          </h1>
          <p className="page-description">Şirket giderleri takibi ve ödeme çıkışları</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setShowAddModal(true)} className="gap-2">
            <Plus className="h-4 w-4" /> Gider Ekle
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Başlık ya da açıklama ile ara..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="w-40">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger><SelectValue placeholder="Kategori Filtresi" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tüm Kategoriler</SelectItem>
              {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-4 border-border/60 rounded-xl overflow-hidden shadow-sm bg-card">
        <DataTable
          columns={columns}
          data={data}
          isLoading={isLoading}
          emptyText="Herhangi bir gider kaydı bulunamadı"
          emptyIcon={<TrendingDown className="h-8 w-8 text-muted-foreground/40" />}
          rowKey={(r) => r.id}
          tableId="expenses"
          page={page}
          limit={limit}
        />
      </div>
      
      <div className="mt-4">
        <PaginationBar page={page} totalPages={meta.totalPages} onPageChange={goToPage} limit={limit} onLimitChange={changeLimit} />
      </div>

      {showAddModal && (
        <AddExpenseModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => { setShowAddModal(false); refetch(); }}
          onUndo={refetch}
        />
      )}

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Gideri Sil?</AlertDialogTitle>
            <AlertDialogDescription>
              <strong>{deleteTarget?.title}</strong> başlıklı ({<Money amount={deleteTarget?.amount || 0} />}) gider kaydını silmek istediğinizden emin misiniz? Bu işlem kasa bakiyesini etkileyebilir (eğer silme mantığı bunu içeriyorsa).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>İptal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90" disabled={isDeleting}>
              {isDeleting && <Loader2 className="h-4 w-4 animate-spin mr-1" />} Sil
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function AddExpenseModal({ 
  onClose, 
  onSuccess,
  onUndo,
}: { 
  onClose: () => void; 
  onSuccess: () => void;
  onUndo?: () => void;
}) {
  const { pushUndoAction } = useUndo();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!title || !amount) { toast.error('Başlık ve tutar zorunlu'); return; }
    setIsSubmitting(true);
    try {
      await api.post('/expenses', {
        title,
        category,
        amount: parseFloat(amount),
        description: description || undefined,
      });
      pushUndoAction('Gider başarıyla kaydedildi!', onUndo);
      onSuccess();
    } catch (e: unknown) {
      const errorMsg = e as { response?: { data?: { message?: string } } };
      toast.error(errorMsg?.response?.data?.message || 'Gider eklenirken hata oluştu');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader><DialogTitle>Gider Ekle</DialogTitle></DialogHeader>
        <div className="flex flex-col gap-4 py-2">
          <div className="form-field"><Label>Başlık *</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Elektrik Faturası, Mutfak Masrafı" /></div>
          
          <div className="form-field">
            <Label>Kategori *</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="form-field">
            <Label>Tutar (₺) *</Label>
            <Input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
          </div>

          <div className="form-field">
            <Label>Açıklama (Opsiyonel)</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Detay..." />
          </div>

        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>İptal</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="gap-2">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} Ekle
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
