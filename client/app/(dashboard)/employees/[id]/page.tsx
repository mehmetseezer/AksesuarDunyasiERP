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
  Wallet,
  Settings,
  Plus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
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
import { Sale, AuditLog, CommissionRule } from '@/lib/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { CommissionFormModal } from '../page';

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
  return <span className={cls[role] ?? 'badge-slate'}>{lbl[role] ?? lbl}</span>;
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
  const [showRuleModal, setShowRuleModal] = useState(false);
  const [accruing, setAccruing] = useState(false);

  const refetchEmployee = () => {
    api.get<any>(`/employees/${id}`).then((r) => setEmployee(r.data));
  };

  const salesPagination = usePagination<Sale>(`/employees/${id}/sales`, {}, { initialLimit: 10 });
  const activitiesPagination = usePagination<AuditLog>(`/employees/${id}/activities`, {}, { initialLimit: 10 });

  useEffect(() => {
    if (!id) return;
    api.get<any>(`/employees/${id}`)
      .then((r) => setEmployee(r.data))
      .catch((e) => setError(e?.response?.data?.message ?? 'Personel yüklenemedi'))
      .finally(() => setIsLoading(false));
  }, [id]);

  const handleAccrueSalary = async () => {
    setAccruing(true);
    try {
      await api.post(`/employees/${id}/accrue-salary`);
      toast.success('Maaş başarıyla bakiyeye eklendi');
      refetchEmployee();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'İşlem başarısız');
    } finally { setAccruing(false); }
  };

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

  if (isLoading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  if (error || !employee) return (
    <div className="flex flex-col items-center gap-4 py-20 text-center">
      <AlertCircle className="h-10 w-10 text-destructive" />
      <p className="text-destructive font-medium">{error ?? 'Personel bulunamadı'}</p>
      <Link href="/employees"><Button variant="outline">Geri Dön</Button></Link>
    </div>
  );

  const activeRule = employee.commissionRules?.find((r: CommissionRule) => r.is_active);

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
              </div>
              <div className="flex flex-col items-end gap-1">
                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Net Bakiye</p>
                <p className={cn('text-2xl font-black', Number(employee.balance) >= 0 ? 'text-success' : 'text-destructive')}>
                   <Money amount={employee.balance} />
                </p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-border/40 grid grid-cols-2 sm:grid-cols-4 gap-4">
               <div className="space-y-1">
                 <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Sabit Maaş</p>
                 <div className="flex items-center gap-2">
                    <p className="text-lg font-black">{<Money amount={employee.salary || 0} />}</p>
                    <Button size="icon" variant="ghost" className="h-6 w-6 text-primary" onClick={handleAccrueSalary} disabled={accruing}>
                      {accruing ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                    </Button>
                 </div>
               </div>
               <div className="space-y-1">
                 <p className="text-[10px] uppercase font-bold text-indigo-500 tracking-wider">Komisyon Bakiyesi</p>
                 <p className="text-lg font-black text-indigo-600">{<Money amount={employee.commission_balance || 0} />}</p>
               </div>
               <div className="space-y-1">
                 <p className="text-[10px] uppercase font-bold text-rose-500 tracking-wider">Avans Bakiyesi</p>
                 <p className="text-lg font-black text-rose-600">{<Money amount={employee.advance_balance || 0} />}</p>
               </div>
               <div className="flex flex-col gap-2">
                 <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5 border-rose-200 text-rose-600 hover:bg-rose-50" onClick={() => setShowAdvanceModal(true)}>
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
          <Card className="border-border/60">
             <CardHeader className="p-4 pb-0 flex flex-row items-center justify-between space-y-0">
               <CardTitle className="text-sm font-bold flex items-center gap-2">
                 <Settings className="h-4 w-4 text-primary" /> Komisyon Kuralı
               </CardTitle>
               <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => setShowRuleModal(true)}>
                 <Settings className="h-3.5 w-3.5" />
               </Button>
             </CardHeader>
             <CardContent className="p-4 pt-2">
               {activeRule ? (
                 <div className="space-y-1">
                   <p className="text-sm font-semibold">{activeRule.name}</p>
                   <p className="text-[11px] text-muted-foreground">
                      {activeRule.type === 'PERCENTAGE' ? `%${activeRule.value}` : 
                       activeRule.type === 'DAILY_PROFIT_PERCENTAGE' ? `Günlük Kâr %${activeRule.value}` : 
                       <Money amount={activeRule.value} />}
                   </p>
                 </div>
               ) : (
                 <p className="text-xs text-muted-foreground italic">Kural tanımlanmamış</p>
               )}
             </CardContent>
          </Card>
          
          <Card className="border-border/60 flex-1">
            <CardContent className="p-4 flex items-center gap-3 h-full">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-success/10 shrink-0">
                <TrendingUp className="h-4 w-4 text-success" />
              </div>
              <div>
                <p className="text-lg font-bold">{employee._count?.sales ?? 0}</p>
                <p className="text-xs text-muted-foreground">Toplam Satış</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <Tabs defaultValue="sales">
            <TabsList>
              <TabsTrigger value="sales" className="gap-1.5"><ShoppingCart className="h-3.5 w-3.5" />Satış Geçmişi</TabsTrigger>
              <TabsTrigger value="activities" className="gap-1.5"><Clock className="h-3.5 w-3.5" />Aktiviteler</TabsTrigger>
            </TabsList>
            <TabsContent value="sales" className="mt-4"><DataTable columns={salesColumns} data={salesPagination.data} isLoading={salesPagination.isLoading} rowKey={(r) => r.id} /><PaginationBar page={salesPagination.page} totalPages={salesPagination.meta.totalPages} onPageChange={salesPagination.goToPage} limit={salesPagination.limit} onLimitChange={salesPagination.changeLimit} /></TabsContent>
            <TabsContent value="activities" className="mt-4"><DataTable columns={activityColumns} data={activitiesPagination.data} isLoading={activitiesPagination.isLoading} rowKey={(r) => r.id} /><PaginationBar page={activitiesPagination.page} totalPages={activitiesPagination.meta.totalPages} onPageChange={activitiesPagination.goToPage} limit={activitiesPagination.limit} onLimitChange={activitiesPagination.changeLimit} /></TabsContent>
          </Tabs>
        </div>
        
        <div className="space-y-4">
           <Card className="border-border/60">
             <CardHeader className="p-4 pb-2 border-b border-border/40">
               <CardTitle className="text-sm flex items-center gap-2"><Award className="h-4 w-4 text-warning" />Son Komisyonlar</CardTitle>
             </CardHeader>
             <CardContent className="p-0 divide-y divide-border/40">
               {(employee.commissions ?? []).slice(0, 5).map((c: any) => (
                 <div key={c.id} className="p-3 flex justify-between items-center text-sm">
                   <div><p className="font-medium text-xs">{c.rule_snapshot?.name || 'Komisyon'}</p><p className="text-[10px] text-muted-foreground">{dateStr(c.created_at)}</p></div>
                   <span className="font-bold text-warning"><Money amount={c.amount} /></span>
                 </div>
               ))}
               {(employee.commissions?.length ?? 0) === 0 && <p className="p-4 text-xs text-muted-foreground italic text-center">Kayıt yok</p>}
             </CardContent>
           </Card>
        </div>
      </div>

      {showAdvanceModal && <AdvanceModal employeeId={Number(id)} onClose={() => setShowAdvanceModal(false)} onSuccess={() => { setShowAdvanceModal(false); refetchEmployee(); }} />}
      {showPaymentModal && <PaymentModal employee={employee} onClose={() => setShowPaymentModal(false)} onSuccess={() => { setShowPaymentModal(false); refetchEmployee(); }} />}
      {showRuleModal && <CommissionFormModal rule={activeRule} employeeId={Number(id)} onClose={() => setShowRuleModal(false)} onSuccess={() => { setShowRuleModal(false); refetchEmployee(); }} />}
    </div>
  );
}

function AdvanceModal({ employeeId, onClose, onSuccess }: { employeeId: number; onClose: () => void; onSuccess: () => void }) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!amount) return;
    setIsSubmitting(true);
    try {
      await api.post(`/employees/${employeeId}/advance`, { amount: parseFloat(amount), description });
      toast.success('Avans verildi');
      onSuccess();
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Hata oluştu'); } finally { setIsSubmitting(false); }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>Avans Ver</DialogTitle></DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2"><Label>Tutar (₺)</Label><Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
          <div className="space-y-2"><Label>Açıklama</Label><Input value={description} onChange={(e) => setDescription(e.target.value)} /></div>
        </div>
        <DialogFooter><Button variant="outline" onClick={onClose}>İptal</Button><Button onClick={handleSubmit} disabled={isSubmitting || !amount}>{isSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}Onayla</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PaymentModal({ employee, onClose, onSuccess }: { employee: any; onClose: () => void; onSuccess: () => void }) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('MAAŞ');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!amount) return;
    setIsSubmitting(true);
    try {
      await api.post(`/employees/${employee.id}/payment`, { amount: parseFloat(amount), category, description });
      toast.success('Ödeme yapıldı');
      onSuccess();
    } catch (e: any) { toast.error(e?.response?.data?.message || 'Hata oluştu'); } finally { setIsSubmitting(false); }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>Ödeme Yap</DialogTitle></DialogHeader>
        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Tutar (₺)</Label><Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
            <div className="space-y-2"><Label>Kategori</Label>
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
          <div className="space-y-2"><Label>Açıklama</Label><Input value={description} onChange={(e) => setDescription(e.target.value)} /></div>
          <div className="bg-muted/40 p-3 rounded-lg text-xs flex flex-col gap-1">
             <div className="flex justify-between"><span>Net Bakiye:</span><span className={cn('font-bold', Number(employee.balance) >= 0 ? 'text-success' : 'text-destructive')}><Money amount={employee.balance} /></span></div>
             <div className="flex justify-between text-muted-foreground italic"><span>Maaş Ödemesi yapıldığında bakiye azalır.</span></div>
          </div>
        </div>
        <DialogFooter><Button variant="outline" onClick={onClose}>İptal</Button><Button onClick={handleSubmit} disabled={isSubmitting || !amount}>{isSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}Ödemeyi Kaydet</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
