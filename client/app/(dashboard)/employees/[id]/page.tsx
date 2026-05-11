'use client';

import { useEffect, useState } from 'react';
import { Money } from '@/components/ui/money';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Briefcase,
  TrendingUp,
  Award,
  Loader2,
  AlertCircle,
  Clock,
  Wallet,
  Settings,
  TrendingDown,
  Zap,
  ChevronRight,
  CreditCard,
  Edit2,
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
import { Sale, AuditLog, CommissionRule, Employee, Ledger } from '@/lib/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { CommissionFormModal } from '../page';
import { EmployeeFormModal } from '@/components/employee-form-modal';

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
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAdvanceModal, setShowAdvanceModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showRuleModal, setShowRuleModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedRule, setSelectedRule] = useState<CommissionRule | null>(null);
  const [accruing, setAccruing] = useState(false);

  const refetchEmployee = () => {
    api.get<Employee>(`/employees/${id}`).then((r) => setEmployee(r.data));
  };

  const salesPagination = usePagination<Sale>(`/employees/${id}/sales`, {}, { initialLimit: 10 });
  const activitiesPagination = usePagination<AuditLog>(`/employees/${id}/activities`, {}, { initialLimit: 10 });
  const paymentsPagination = usePagination<any>(`/employees/${id}/payments`, {}, { initialLimit: 10 });

  useEffect(() => {
    if (!id) return;
    api.get<Employee>(`/employees/${id}`)
      .then((r) => setEmployee(r.data))
      .catch((e) => setError(e?.response?.data?.message ?? 'Personel yüklenemedi'))
      .finally(() => setIsLoading(false));
  }, [id]);

  // accrueSalary remains in backend but UI button removed as requested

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
      render: (row) => {
        const commAmount = row.commissions?.reduce((sum, c) => sum + Number(c.amount), 0) || 0;
        return commAmount > 0
          ? <span className="badge-indigo"><Money amount={commAmount} /></span>
          : <span className="text-muted-foreground text-sm">—</span>;
      },
    },
  ];

  const paymentColumns: ColumnDef<any>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => <span className="text-sm text-muted-foreground">{dateStr(row.created_at)}</span>,
    },
    {
      key: 'category',
      header: 'Kategori',
      render: (row) => <span className="badge-slate font-bold">{row.category}</span>,
    },
    {
      key: 'amount',
      header: 'Tutar',
      render: (row) => <span className="font-black text-success"><Money amount={row.amount} /></span>,
    },
    {
      key: 'description',
      header: 'Açıklama',
      render: (row) => <span className="text-sm text-muted-foreground italic truncate max-w-[200px] block">{row.description || '—'}</span>,
    },
  ];

  const ledgerColumns: ColumnDef<Ledger>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => <span className="text-sm text-muted-foreground">{dateStr(row.created_at)}</span>,
    },
    {
      key: 'type',
      header: 'İşlem',
      render: (row) => {
        const labels: Record<string, string> = {
          SALARY: 'Maaş Tahakkuku',
          SALARY_PAYMENT: 'Maaş Ödemesi',
          COMMISSION: 'Komisyon',
          ADVANCE: 'Avans',
          EXPENSE: 'Gider',
          ADJUSTMENT: 'Düzeltme',
        };
        return <span className="text-xs font-bold uppercase tracking-tight">{labels[row.type] || row.type}</span>;
      },
    },
    {
      key: 'amount',
      header: 'Tutar',
      render: (row) => {
        const amount = Number(row.amount);
        return (
          <div className={cn("flex items-center gap-1.5 font-bold", amount >= 0 ? "text-success" : "text-destructive")}>
            {amount >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            <Money amount={Math.abs(amount)} />
          </div>
        );
      },
    },
    {
      key: 'description',
      header: 'Açıklama',
      render: (row) => <span className="text-xs text-muted-foreground italic">{row.description || '—'}</span>,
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

  const activeRules = employee.commissionRules?.filter((r: CommissionRule) => r.is_active) || [];

  return (
    <div className="page-container space-y-6">
      {/* Üst Navigasyon */}
      <div className="flex items-center justify-between">
        <Link href="/employees">
          <Button size="sm" variant="ghost" className="gap-1.5 h-8">
            <ArrowLeft className="h-4 w-4" />Çalışanlar
          </Button>
        </Link>
        <div className="flex items-center gap-2">
          <RoleBadge role={employee.role} />
          <StatusBadge status={employee.status} />
        </div>
      </div>

      {!employee.employment_date && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3 text-amber-800 shadow-sm animate-in fade-in slide-in-from-top-2">
          <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shrink-0">
            <AlertCircle className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-black uppercase tracking-tight">İşe Başlama Tarihi Eksik!</h4>
            <p className="text-[11px] font-medium opacity-90">Bu personelin işe giriş tarihi henüz ayarlanmamış. Sistem otomatik olarak kayıt ayı başını <strong>({new Date(new Date(employee.created_at).getFullYear(), new Date(employee.created_at).getMonth(), 1).toLocaleDateString('tr-TR')})</strong> baz almaktadır. Lütfen düzenleyiniz.</p>
          </div>
          <Button size="sm" variant="outline" className="h-8 text-[10px] font-bold border-amber-300 hover:bg-amber-100" onClick={() => setShowEditModal(true)}>
            Şimdi Ayarla
          </Button>
        </div>
      )}

      {/* Ana Özet Kartları */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Toplam Bakiye Kartı */}
        <Card className="border-border/60 shadow-sm overflow-hidden relative">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="h-10 w-10 rounded-xl bg-success/10 flex items-center justify-center text-success">
                <Wallet className="h-5 w-5" />
              </div>
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-2 py-1 bg-slate-100 rounded-md">NET BAKİYE</span>
            </div>
            <p className="text-muted-foreground text-xs font-medium mb-1">Toplam Alacak</p>
            <h2 className={cn('text-3xl font-black truncate', Number(employee.calculated_balance ?? employee.balance) >= 0 ? 'text-success' : 'text-destructive')}>
              <Money amount={employee.calculated_balance ?? employee.balance} />
            </h2>
            <div className="mt-6 flex items-center justify-between">
              <span className="text-[9px] font-bold text-muted-foreground uppercase">Genel Borç/Alacak Durumu</span>
              <Button size="sm" variant="outline" className="h-7 text-[10px] font-bold px-3 border-success/20 text-success hover:bg-success/5" onClick={() => setShowPaymentModal(true)}>
                Ödeme Yap
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Komisyon Kartı */}
        <Card className="border-border/60 shadow-sm overflow-hidden relative">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="h-10 w-10 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-600">
                <Award className="h-5 w-5" />
              </div>
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-2 py-1 bg-slate-100 rounded-md">SATIŞ PRİMİ</span>
            </div>
            <p className="text-muted-foreground text-xs font-medium mb-1">Bekleyen Komisyon</p>
            <h2 className="text-3xl font-black text-indigo-600 truncate">
              <Money amount={employee.commission_balance || 0} />
            </h2>
            <div className="mt-6 flex items-center justify-between">
              <span className="text-[9px] font-bold text-muted-foreground uppercase">Kazanılan toplam komisyon</span>
              <div className="h-7 flex items-center text-[10px] font-bold text-indigo-600/60 uppercase">
                Aktif Takip <ChevronRight className="h-3 w-3 ml-0.5" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Personel Bilgi Kartı */}
        <Card className="border-border/60 shadow-sm flex flex-col justify-center">
          <CardContent className="p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-bold text-lg leading-tight">{employee.name}</h1>
                <p className="text-xs text-muted-foreground">{employee.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-y-4 pt-4 border-t border-border/40">
              <div className="col-span-2 sm:col-span-1">
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter mb-0.5">Sabit Maaş</p>
                <p className="text-sm font-black text-slate-900"><Money amount={employee.salary || 0} /></p>
              </div>
              <div className="col-span-1">
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter mb-0.5">İşe Başlama</p>
                <p className={`text-xs font-black ${!employee.employment_date ? 'text-amber-600' : 'text-slate-600'}`}>
                  {employee.employment_date 
                    ? new Date(employee.employment_date).toLocaleDateString('tr-TR') 
                    : `${new Date(new Date(employee.created_at).getFullYear(), new Date(employee.created_at).getMonth(), 1).toLocaleDateString('tr-TR')}*`}
                </p>
              </div>
              <div className="col-span-1">
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter mb-0.5">Toplam Satış</p>
                <p className="text-sm font-black text-slate-900">{employee._count?.sales ?? 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-8 min-w-0">
          <Tabs defaultValue="ledger" className="w-full">
            <Card className="border-border/60 shadow-sm overflow-hidden">
              <CardHeader className="px-4 sm:px-6 py-4 border-b border-border/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:space-y-0">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" /> Son İşlemler
                </CardTitle>
                <div className="w-full sm:w-auto overflow-x-auto no-scrollbar">
                  <TabsList className="h-8 bg-muted/50 inline-flex w-auto min-w-full sm:min-w-0">
                    <TabsTrigger value="ledger" className="text-[10px] font-bold px-3 shrink-0">Defter</TabsTrigger>
                    <TabsTrigger value="sales" className="text-[10px] font-bold px-3 shrink-0">Satışlar</TabsTrigger>
                    <TabsTrigger value="payments" className="text-[10px] font-bold px-3 shrink-0">Ödemeler</TabsTrigger>
                    <TabsTrigger value="activities" className="text-[10px] font-bold px-3 shrink-0">Aktiviteler</TabsTrigger>
                  </TabsList>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <TabsContent value="ledger" className="m-0 border-none overflow-x-auto">
                  <div className="min-w-[600px] sm:min-w-0">
                    <DataTable columns={ledgerColumns} data={employee.ledgers || []} isLoading={isLoading} rowKey={(r) => r.id} emptyText="Defter kaydı bulunamadı." />
                  </div>
                </TabsContent>
                <TabsContent value="sales" className="m-0 border-none overflow-x-auto">
                  <div className="min-w-[600px] sm:min-w-0">
                    <DataTable 
                      columns={salesColumns} 
                      data={salesPagination.data} 
                      isLoading={salesPagination.isLoading} 
                      rowKey={(r) => r.id} 
                      emptyText="Henüz satış kaydı yok." 
                      page={salesPagination.page}
                      limit={salesPagination.limit}
                    />
                  </div>
                  <div className="p-4 border-t border-border/40">
                    <PaginationBar page={salesPagination.page} totalPages={salesPagination.meta.totalPages} onPageChange={salesPagination.goToPage} limit={salesPagination.limit} onLimitChange={salesPagination.changeLimit} />
                  </div>
                </TabsContent>
                <TabsContent value="payments" className="m-0 border-none overflow-x-auto">
                  <div className="min-w-[600px] sm:min-w-0">
                    <DataTable 
                      columns={paymentColumns} 
                      data={paymentsPagination.data} 
                      isLoading={paymentsPagination.isLoading} 
                      rowKey={(r) => r.id} 
                      emptyText="Henüz ödeme kaydı yok." 
                      page={paymentsPagination.page}
                      limit={paymentsPagination.limit}
                    />
                  </div>
                  <div className="p-4 border-t border-border/40">
                    <PaginationBar page={paymentsPagination.page} totalPages={paymentsPagination.meta.totalPages} onPageChange={paymentsPagination.goToPage} limit={paymentsPagination.limit} onLimitChange={paymentsPagination.changeLimit} />
                  </div>
                </TabsContent>
                <TabsContent value="activities" className="m-0 border-none overflow-x-auto">
                  <div className="min-w-[600px] sm:min-w-0">
                    <DataTable 
                      columns={activityColumns} 
                      data={activitiesPagination.data} 
                      isLoading={activitiesPagination.isLoading} 
                      rowKey={(r) => r.id} 
                      page={activitiesPagination.page}
                      limit={activitiesPagination.limit}
                    />
                  </div>
                  <div className="p-4 border-t border-border/40">
                    <PaginationBar page={activitiesPagination.page} totalPages={activitiesPagination.meta.totalPages} onPageChange={activitiesPagination.goToPage} limit={activitiesPagination.limit} onLimitChange={activitiesPagination.changeLimit} />
                  </div>
                </TabsContent>
              </CardContent>
            </Card>
          </Tabs>
        </div>

        <div className="md:col-span-4 space-y-6 min-w-0">
          {/* Komisyon Kuralı */}
          <Card className="border-border/60 shadow-sm">
            <div className="bg-slate-50 px-4 py-3 border-b border-border/40 flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <Zap className="h-4 w-4 text-amber-500" /> Komisyon Kuralları
              </h3>
              <Button size="icon" variant="ghost" className="h-7 w-7 text-indigo-600 hover:bg-indigo-50" onClick={() => { setSelectedRule(null); setShowRuleModal(true); }}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <CardContent className="p-5">
              {activeRules.length > 0 ? (
                <div className="space-y-6">
                  {activeRules.map((rule: CommissionRule) => (
                    <div key={rule.id} className="space-y-3 pb-4 border-b border-border/40 last:border-0 last:pb-0 group">
                      <div className="flex justify-between items-start">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{rule.name}</span>
                          <span className="text-[9px] font-bold px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full border border-indigo-100 w-fit">
                            {rule.type === 'TIERED' ? 'Kademeli' : rule.type === 'PERCENTAGE' ? 'Yüzde' : 'Sabit'}
                          </span>
                        </div>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity" 
                          onClick={() => { setSelectedRule(rule); setShowRuleModal(true); }}
                        >
                          <Edit2 className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                      </div>
                      <div className="p-3 bg-slate-50 rounded-xl border border-border/40 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-lg bg-white flex items-center justify-center text-indigo-600 shadow-sm border border-border/40">
                            <TrendingUp className="h-4 w-4" />
                          </div>
                          <span className="text-xs font-bold text-slate-700">Kazanç Oranı</span>
                        </div>
                        <span className="text-xl font-black text-slate-900">
                          {rule.type.includes('PERCENTAGE') ? `%${rule.value}` : <Money amount={rule.value} />}
                        </span>
                      </div>
                      {Number(rule.min_profit) > 0 && (
                        <p className="text-[9px] text-amber-600 font-medium flex items-center gap-1.5 px-1">
                          <AlertCircle className="h-3 w-3" /> Min. {<Money amount={rule.min_profit} />} kâr şartı.
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-xs text-muted-foreground italic mb-3">Tanımlı aktif kural yok</p>
                  <Button size="sm" variant="outline" className="text-[10px] h-7" onClick={() => { setSelectedRule(null); setShowRuleModal(true); }}>Kural Oluştur</Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Son Komisyonlar - Sade Liste */}
          <Card className="border-border/60 shadow-sm overflow-hidden">
            <div className="bg-slate-50 px-4 py-3 border-b border-border/40">
              <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-success" /> Son Komisyonlar
              </h3>
            </div>
            <div className="divide-y divide-border/40">
              {(employee.commissions ?? []).slice(0, 5).map((c: any) => (
                <div key={c.id} className="p-4 flex justify-between items-center bg-white group hover:bg-slate-50 transition-colors">
                  <div>
                    <p className="font-bold text-xs text-slate-800">Satış Kazancı</p>
                    <p className="text-[10px] text-muted-foreground font-medium">{dateStr(c.created_at)}</p>
                  </div>
                  <span className="font-black text-success text-sm">+<Money amount={c.amount} /></span>
                </div>
              ))}
              {(employee.commissions?.length ?? 0) === 0 && (
                <p className="p-8 text-center text-xs text-muted-foreground italic">Henüz komisyon kazancı yok.</p>
              )}
            </div>
          </Card>
        </div>
      </div>

      {showPaymentModal && <PaymentModal employee={employee} onClose={() => setShowPaymentModal(false)} onSuccess={() => { setShowPaymentModal(false); refetchEmployee(); }} />}
      {showRuleModal && <CommissionFormModal rule={selectedRule} employeeId={Number(id)} onClose={() => setShowRuleModal(false)} onSuccess={() => { refetchEmployee(); setShowRuleModal(false); }} />}

      {showEditModal && (
        <EmployeeFormModal
          employee={employee}
          onClose={() => setShowEditModal(false)}
          onSuccess={() => {
            setShowEditModal(false);
            refetchEmployee();
          }}
        />
      )}
    </div>
  );
}


function PaymentModal({ employee, onClose, onSuccess }: { employee: Employee; onClose: () => void; onSuccess: () => void }) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('MAAŞ');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const insufficientCommission = category === 'KOMİSYON' && Number(amount) > Number(employee.commission_balance || 0);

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
                  <SelectItem value="BONUS">Prim / Bonus</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2"><Label>Açıklama</Label><Input value={description} onChange={(e) => setDescription(e.target.value)} /></div>
          <div className="bg-muted/40 p-4 rounded-xl text-[11px] flex flex-col gap-2 border border-border/40">
            <div className="flex justify-between">
              <span className="text-muted-foreground font-medium">Güncel Bakiye:</span>
              <span className={cn('font-black', Number(employee.calculated_balance ?? employee.balance) >= 0 ? 'text-success' : 'text-destructive')}>
                <Money amount={employee.calculated_balance ?? employee.balance} />
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground font-medium">Komisyon Alacağı:</span>
              <span className="font-black text-indigo-600">
                <Money amount={employee.commission_balance || 0} />
              </span>
            </div>
            <div className="mt-1 pt-2 border-t border-border/40 text-muted-foreground italic">
              Ödeme yapıldığında kasadan para çıkışı kaydedilir ve bakiye düşer.
            </div>
            {insufficientCommission && (
              <div className="flex items-center gap-1.5 text-destructive font-bold animate-pulse mt-1">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>Yetersiz komisyon bakiyesi!</span>
              </div>
            )}
          </div>
        </div>
        <DialogFooter><Button variant="outline" onClick={onClose}>İptal</Button><Button onClick={handleSubmit} disabled={isSubmitting || !amount || insufficientCommission}>{isSubmitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}Ödemeyi Kaydet</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
