'use client';

import { useEffect, useState } from 'react';
import { Money } from '@/components/ui/money';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Briefcase,
  TrendingUp,
  ShoppingCart,
  Award,
  Calendar,
  Loader2,
  AlertCircle,
  Clock,
  DollarSign,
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
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PaginationBar } from '@/components/ui/pagination';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { usePagination } from '@/hooks/usePagination';
import api from '@/lib/axios';
import { Employee, Sale, Commission, AuditLog } from '@/lib/types';
import { cn } from '@/lib/utils';


function dateStr(d: string) {
  return new Date(d).toLocaleDateString('tr-TR', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

const ACTION_LABEL: Record<string, string> = {
  LOGIN: 'Giriş', LOGOUT: 'Çıkış', SALE_CREATE: 'Satış', PURCHASE_CREATE: 'Alım',
  EMPLOYEE_UPDATE: 'Personel Güncellendi', PRICE_UPDATE: 'Fiyat Güncellendi', STOCK_ADJUSTMENT: 'Stok',
};

function RoleBadge({ role }: { role: string }) {
  const cls: Record<string, string> = { ADMIN: 'badge-indigo', MANAGER: 'badge-amber', STAFF: 'badge-slate' };
  const lbl: Record<string, string> = { ADMIN: 'Admin', MANAGER: 'Müdür', STAFF: 'Personel' };
  return <span className={cls[role] ?? 'badge-slate'}>{lbl[role] ?? role}</span>;
}
function StatusBadge({ status }: { status: string }) {
  if (status === 'ACTIVE') return <span className="badge-emerald">Aktif</span>;
  if (status === 'SUSPENDED') return <span className="badge-rose">Askıda</span>;
  return <span className="badge-slate">Pasif</span>;
}

export default function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [employee, setEmployee] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAdvanceModal, setShowAdvanceModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const refetchEmployee = () => {
    api.get<any>(`/employees/${id}`).then((r) => setEmployee(r.data));
  };

  // Paginated sub-lists
  const salesPagination = usePagination<Sale>(`/employees/${id}/sales`, {}, { initialLimit: 10 });
  const activitiesPagination = usePagination<AuditLog>(`/employees/${id}/activities`, {}, { initialLimit: 10 });

  useEffect(() => {
    if (!id) return;
    api.get<any>(`/employees/${id}`)
      .then((r) => setEmployee(r.data))
      .catch((e) => setError(e?.response?.data?.message ?? 'Personel yüklenemedi'))
      .finally(() => setIsLoading(false));
  }, [id]);

  const salesColumns: ColumnDef<Sale>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => <span className="text-sm text-muted-foreground">{dateStr(row.created_at)}</span>,
    },
    {
      key: 'customer',
      header: 'Müşteri',
      render: (row) => <span className="text-sm">{row.customer?.name ?? 'Anonim'}</span>,
    },
    {
      key: 'items',
      header: 'Ürünler',
      render: (row) => (
        <div className="text-sm text-muted-foreground">
          {(row.items ?? []).slice(0, 1).map((item, i) => (
            <span key={i}>
              {item.bulkProduct
                ? `${item.bulkProduct.brand} ${item.bulkProduct.model}`
                : item.singleDevice?.name ?? '—'}
            </span>
          ))}
          {(row.items?.length ?? 0) > 1 && <span> +{row.items!.length - 1} daha</span>}
        </div>
      ),
    },
    {
      key: 'total_amount',
      header: 'Tutar',
      render: (row) => <span className="font-semibold">{<Money amount={row.total_amount} />}</span>,
    },
    {
      key: 'profit',
      header: 'Kâr',
      render: (row) => <span className={cn('font-semibold', Number(row.profit) >= 0 ? 'text-success' : 'text-destructive')}>{<Money amount={row.profit} />}</span>,
    },
    {
      key: 'commission',
      header: 'Komisyon',
      render: (row) => (row as any).commission
        ? <span className="badge-indigo">{<Money amount={(row as any).commission.amount} />}</span>
        : <span className="text-muted-foreground text-sm">—</span>,
    },
  ];

  const activityColumns: ColumnDef<AuditLog>[] = [
    {
      key: 'created_at',
      header: 'Zaman',
      render: (row) => <span className="text-xs text-muted-foreground font-mono">{dateStr(row.created_at)}</span>,
    },
    {
      key: 'action',
      header: 'İşlem',
      render: (row) => <span className="badge-slate">{ACTION_LABEL[row.action] ?? row.action}</span>,
    },
    {
      key: 'entity',
      header: 'Kayıt',
      render: (row) => <span className="text-sm text-muted-foreground">{row.entity}{row.entity_id ? ` #${row.entity_id}` : ''}</span>,
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 text-center">
        <AlertCircle className="h-10 w-10 text-destructive" />
        <p className="text-destructive font-medium">{error ?? 'Personel bulunamadı'}</p>
        <Link href="/employees"><Button variant="outline">Geri Dön</Button></Link>
      </div>
    );
  }

  const recentCommissions: any[] = employee.commissions ?? [];
  const totalCommission = recentCommissions.reduce((s: number, c: any) => s + Number(c.amount), 0);

  return (
    <div className="page-container">
      <div className="flex items-center gap-3">
        <Link href="/employees">
          <Button size="sm" variant="ghost" className="gap-1.5 h-8">
            <ArrowLeft className="h-4 w-4" />Çalışanlar
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border/60 sm:col-span-2">
          <CardContent className="p-6">
            <div className="flex items-start gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10">
                <Briefcase className="h-7 w-7 text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl font-bold tracking-tight">{employee.name}</h1>
                  <RoleBadge role={employee.role} />
                  <StatusBadge status={employee.status} />
                </div>
                <p className="text-muted-foreground mt-1">{employee.email}</p>
                <div className="flex flex-wrap gap-4 mt-3 text-sm text-muted-foreground">
                  {employee.last_login_at && (
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />Son giriş: {dateStr(employee.last_login_at)}
                    </span>
                  )}
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />Kayıt: {dateStr(employee.created_at)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-border/40 grid grid-cols-2 sm:grid-cols-4 gap-4">
               <div className="space-y-1">
                 <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Sabit Maaş</p>
                 <p className="text-lg font-black">{<Money amount={employee.salary || 0} />}</p>
               </div>
               <div className="space-y-1">
                 <p className="text-[10px] uppercase font-bold text-indigo-500 tracking-wider">Biriken Komisyon</p>
                 <p className="text-lg font-black text-indigo-600">{<Money amount={employee.commission_balance || 0} />}</p>
               </div>
               <div className="space-y-1">
                 <p className="text-[10px] uppercase font-bold text-rose-500 tracking-wider">Alınan Avans</p>
                 <p className="text-lg font-black text-rose-600">{<Money amount={employee.advance_balance || 0} />}</p>
               </div>
               <div className="flex flex-col gap-2">
                 <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5 border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700" onClick={() => setShowAdvanceModal(true)}>
                   <DollarSign className="h-3 w-3" /> Avans Ver
                 </Button>
                 <Button size="sm" className="h-8 text-xs gap-1.5" onClick={() => setShowPaymentModal(true)}>
                   <CheckCircle2 className="h-3 w-3" /> Ödeme Yap
                 </Button>
               </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-4">
          {[
            { label: 'Toplam Satış', value: employee._count?.sales ?? 0, icon: ShoppingCart, color: 'text-primary', bg: 'bg-primary/10' },
            { label: 'Toplam Alım', value: employee._count?.purchases ?? 0, icon: TrendingUp, color: 'text-success', bg: 'bg-success/10' },
            { label: 'Hak Edilen Komisyon', value: <Money amount={employee.commission_balance || 0} />, icon: Award, color: 'text-warning', bg: 'bg-warning/10' },
          ].map((s) => (
            <Card key={s.label} className="border-border/60">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={cn('flex h-9 w-9 items-center justify-center rounded-xl', s.bg)}>
                  <s.icon className={cn('h-4 w-4', s.color)} />
                </div>
                <div>
                  <p className="text-lg font-bold">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {showAdvanceModal && (
        <AdvanceModal
          employeeId={Number(id)}
          onClose={() => setShowAdvanceModal(false)}
          onSuccess={() => { setShowAdvanceModal(false); refetchEmployee(); }}
        />
      )}

      {showPaymentModal && (
        <PaymentModal
          employee={employee}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={() => { setShowPaymentModal(false); refetchEmployee(); }}
        />
      )}

      {recentCommissions.length > 0 && (
        <Card className="border-border/60">
          <CardHeader className="border-b border-border/60 pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Award className="h-4 w-4 text-warning" />Son Komisyonlar
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border/40">
              {recentCommissions.map((c: any) => (
                <div key={c.id} className="flex items-center justify-between p-4 text-sm">
                  <div>
                    <p className="font-medium">{c.rule_snapshot?.name ?? 'Komisyon'}</p>
                    {c.sale && <p className="text-xs text-muted-foreground">Satış: {<Money amount={c.sale.total_amount} />} • {dateStr(c.sale.created_at)}</p>}
                  </div>
                  <span className="text-warning font-bold">{<Money amount={c.amount} />}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs defaultValue="sales">
        <TabsList>
          <TabsTrigger value="sales" className="gap-1.5">
            <ShoppingCart className="h-3.5 w-3.5" />Satış Geçmişi
          </TabsTrigger>
          <TabsTrigger value="activities" className="gap-1.5">
            <Clock className="h-3.5 w-3.5" />Aktiviteler
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sales" className="mt-4 flex flex-col gap-4">
          <DataTable
            columns={salesColumns}
            data={salesPagination.data}
            isLoading={salesPagination.isLoading}
            emptyText="Satış kaydı bulunamadı"
            emptyIcon={<ShoppingCart className="h-8 w-8 text-muted-foreground/40" />}
            rowKey={(r) => r.id}
          />
          <PaginationBar
            page={salesPagination.page}
            totalPages={salesPagination.meta.totalPages}
            onPageChange={salesPagination.goToPage}
           limit={salesPagination.limit} onLimitChange={salesPagination.changeLimit} />
        </TabsContent>

        <TabsContent value="activities" className="mt-4 flex flex-col gap-4">
          <DataTable
            columns={activityColumns}
            data={activitiesPagination.data}
            isLoading={activitiesPagination.isLoading}
            emptyText="Aktivite kaydı bulunamadı"
            emptyIcon={<Clock className="h-8 w-8 text-muted-foreground/40" />}
            rowKey={(r) => r.id}
          />
          <PaginationBar
            page={activitiesPagination.page}
            totalPages={activitiesPagination.meta.totalPages}
            onPageChange={activitiesPagination.goToPage}
           limit={activitiesPagination.limit} onLimitChange={activitiesPagination.changeLimit} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function AdvanceModal({ employeeId, onClose, onSuccess }: { employeeId: number; onClose: () => void; onSuccess: () => void }) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!amount) return;
    setIsSubmitting(true);
    try {
      await api.post(`/employees/${employeeId}/advance`, {
        amount: parseFloat(amount),
        description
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
          <DialogTitle>Avans Ver</DialogTitle>
          <DialogDescription>Personele verilecek nakit avans miktarını giriniz.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Tutar (₺)</Label>
            <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
          </div>
          <div className="space-y-2">
            <Label>Açıklama</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Okul masrafları vb." />
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>İptal</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || !amount}>
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}Onayla
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PaymentModal({ employee, onClose, onSuccess }: { employee: any; onClose: () => void; onSuccess: () => void }) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('MAAŞ');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!amount) return;
    setIsSubmitting(true);
    try {
      await api.post(`/employees/${employee.id}/payment`, {
        amount: parseFloat(amount),
        category,
        description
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
          <DialogTitle>Ödeme Yap</DialogTitle>
          <DialogDescription>Personele yapılacak ödeme detaylarını giriniz.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Tutar (₺)</Label>
              <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
            </div>
            <div className="space-y-2">
              <Label>Kategori</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="MAAŞ">Maaş Ödemesi</SelectItem>
                  <SelectItem value="KOMİSYON">Komisyon Ödemesi</SelectItem>
                  <SelectItem value="AVANS_KAPAMA">Avans Kapama</SelectItem>
                  <SelectItem value="BONUS">Prim / Bonus</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Açıklama</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Nisan ayı ödemesi" />
          </div>
          
          <div className="bg-muted/30 p-3 rounded-lg space-y-1 text-[11px]">
             <div className="flex justify-between">
               <span className="text-muted-foreground">Biriken Komisyon:</span>
               <span className="font-bold text-indigo-600">{<Money amount={employee.commission_balance || 0} />}</span>
             </div>
             <div className="flex justify-between">
               <span className="text-muted-foreground">Alınan Avans:</span>
               <span className="font-bold text-rose-600">{<Money amount={employee.advance_balance || 0} />}</span>
             </div>
          </div>

          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>İptal</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || !amount}>
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}Ödemeyi Kaydet
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
