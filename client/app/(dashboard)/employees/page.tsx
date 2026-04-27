'use client';

import { useState, useEffect } from 'react';
import {
  Briefcase,
  Plus,
  Search,
  Edit2,
  Trash2,
  ChevronRight,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  UserCheck,
  UserX,
  Settings,
} from 'lucide-react';
import { toast } from 'sonner';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PaginationBar } from '@/components/ui/pagination';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { useRole } from '@/hooks/useRole';
import { usePagination } from '@/hooks/usePagination';
import api from '@/lib/axios';
import { Employee, CommissionRule } from '@/lib/types';
import { cn } from '@/lib/utils';
import Link from 'next/link';

function RoleBadge({ role }: { role: string }) {
  const variants: Record<string, string> = {
    ADMIN: 'badge-indigo',
    MANAGER: 'badge-amber',
    STAFF: 'badge-slate',
  };
  const labels: Record<string, string> = { ADMIN: 'Admin', MANAGER: 'Müdür', STAFF: 'Personel' };
  return <span className={variants[role] ?? 'badge-slate'}>{labels[role] ?? role}</span>;
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'ACTIVE') return <span className="badge-emerald">Aktif</span>;
  if (status === 'SUSPENDED') return <span className="badge-rose">Askıya Alındı</span>;
  return <span className="badge-slate">Pasif</span>;
}

function fmt(n: string | number) {
  return `₺${Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}`;
}

export default function EmployeesPage() {
  const { isAdmin, isManager } = useRole();
  const canEdit = isAdmin || isManager;

  const [search, setSearch] = useState('');
  const [showEmpForm, setShowEmpForm] = useState(false);
  const [showCommForm, setShowCommForm] = useState(false);
  const [editEmp, setEditEmp] = useState<Employee | null>(null);
  const [editComm, setEditComm] = useState<CommissionRule | null>(null);
  const [deleteEmp, setDeleteEmp] = useState<Employee | null>(null);
  const [deleteComm, setDeleteComm] = useState<CommissionRule | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: employees,
    meta: empMeta,
    page: empPage,
    isLoading: empLoading,
    goToPage: empGoTo,
    refetch: empRefetch, limit: empLimit, changeLimit: empChangeLimit } = usePagination<Employee>('/employees', {}, { initialLimit: 15 });

  const { data: rules,
    meta: rulesM,
    page: rulesPage,
    isLoading: rulesLoading,
    goToPage: rulesGoTo,
    refetch: rulesRefetch, limit: rulesLimit, changeLimit: rulesChangeLimit } = usePagination<CommissionRule>('/commissions/rules', {}, { initialLimit: 10 });

  const filteredEmps = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.email.toLowerCase().includes(search.toLowerCase()),
  );

  const handleDeleteEmp = async () => {
    if (!deleteEmp) return;
    setIsDeleting(true);
    try {
      await api.delete(`/employees/${deleteEmp.id}`);
      toast.success('Personel başarıyla silindi');
      empRefetch();
      setDeleteEmp(null);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Silme işlemi başarısız');
    } finally { setIsDeleting(false); }
  };

  const handleDeleteComm = async () => {
    if (!deleteComm) return;
    setIsDeleting(true);
    try {
      await api.delete(`/commissions/rules/${deleteComm.id}`);
      toast.success('Komisyon kuralı başarıyla silindi');
      rulesRefetch();
      setDeleteComm(null);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'Silme işlemi başarısız');
    } finally { setIsDeleting(false); }
  };

  const empColumns: ColumnDef<Employee>[] = [
    {
      key: 'name',
      header: 'Çalışan',
      render: (row) => (
        <Link href={`/employees/${row.id}`} className="flex flex-col hover:text-primary transition-colors">
          <span className="font-semibold text-foreground">{row.name}</span>
          <span className="text-xs text-muted-foreground">{row.email}</span>
        </Link>
      ),
    },
    {
      key: 'role',
      header: 'Rol',
      render: (row) => <RoleBadge role={row.role} />,
    },
    {
      key: 'status',
      header: 'Durum',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'last_login_at',
      header: 'Son Giriş',
      render: (row) => row.last_login_at
        ? <span className="text-sm text-muted-foreground">{new Date(row.last_login_at).toLocaleDateString('tr-TR')}</span>
        : <span className="text-sm text-muted-foreground">—</span>,
    },
    {
      key: 'actions',
      header: '',
      headerClassName: 'w-28',
      render: (row) => canEdit ? (
        <div className="flex items-center gap-1 justify-end">
          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => { setEditEmp(row); setShowEmpForm(true); }}>
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          {isAdmin && (
            <Button size="sm" variant="ghost" className="h-7 w-7 p-0 hover:text-destructive" onClick={() => setDeleteEmp(row)}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
          <Link href={`/employees/${row.id}`}>
            <Button size="sm" variant="ghost" className="h-7 w-7 p-0"><ChevronRight className="h-3.5 w-3.5" /></Button>
          </Link>
        </div>
      ) : null,
    },
  ];

  const commColumns: ColumnDef<CommissionRule>[] = [
    {
      key: 'name',
      header: 'Kural Adı',
      render: (row) => <span className="font-semibold">{row.name}</span>,
    },
    {
      key: 'min_profit',
      header: 'Min. Kâr Eşiği',
      render: (row) => <span className="font-mono text-sm">{fmt(row.min_profit)}</span>,
    },
    {
      key: 'type',
      header: 'Tip',
      render: (row) => {
        if (row.type === 'PERCENTAGE') return <span className="badge-indigo">Yüzde</span>;
        if (row.type === 'STATIC') return <span className="badge-amber">Sabit</span>;
        return <span className="badge-violet">Kademeli</span>;
      },
    },
    {
      key: 'value',
      header: 'Değer / Artış',
      render: (row) => (
        <div className="flex flex-col">
          <span className="font-semibold text-primary">
            {row.type === 'PERCENTAGE' ? `%${row.value}` : fmt(row.value)}
          </span>
          {row.type === 'TIERED' && (
            <span className="text-[10px] text-muted-foreground">
              +{fmt(row.step_value || 0)} / her {fmt(row.step_amount || 0)}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'is_active',
      header: 'Durum',
      render: (row) => row.is_active ? <span className="badge-emerald">Aktif</span> : <span className="badge-slate">Pasif</span>,
    },
    {
      key: 'actions',
      header: '',
      headerClassName: 'w-20',
      render: (row) => canEdit ? (
        <div className="flex items-center gap-1 justify-end">
          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => { setEditComm(row); setShowCommForm(true); }}>
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          {isAdmin && (
            <Button size="sm" variant="ghost" className="h-7 w-7 p-0 hover:text-destructive" onClick={() => setDeleteComm(row)}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      ) : null,
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Çalışanlar & Komisyon</h1>
          <p className="page-description">Personel yönetimi ve komisyon kuralları</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Toplam Personel', value: empMeta.total, icon: Briefcase },
          { label: 'Aktif', value: employees.filter((e) => e.status === 'ACTIVE').length, icon: UserCheck },
          { label: 'Askıda', value: employees.filter((e) => e.status === 'SUSPENDED').length, icon: UserX },
          { label: 'Komisyon Kuralı', value: rulesM.total, icon: ShieldCheck },
        ].map((s) => (
          <Card key={s.label} className="border-border/60">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                <s.icon className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xl font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <Tabs defaultValue="employees">
        <TabsList>
          <TabsTrigger value="employees">Personel Listesi</TabsTrigger>
          <TabsTrigger value="commission">Komisyon Kuralları</TabsTrigger>
        </TabsList>

        {/* Employees Tab */}
        <TabsContent value="employees" className="flex flex-col gap-4 mt-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="İsim veya e-posta ara..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            {canEdit && (
              <Button className="gap-2" onClick={() => { setEditEmp(null); setShowEmpForm(true); }}>
                <Plus className="h-4 w-4" />Yeni Personel
              </Button>
            )}
          </div>
          <DataTable
            columns={empColumns}
            data={filteredEmps}
            isLoading={empLoading}
            emptyText="Personel bulunamadı"
            emptyIcon={<Briefcase className="h-8 w-8 text-muted-foreground/40" />}
            rowKey={(r) => r.id}
            tableId="employees"
          />
          <PaginationBar page={empPage} totalPages={empMeta.totalPages} onPageChange={empGoTo}  limit={empLimit} onLimitChange={empChangeLimit} />
        </TabsContent>

        {/* Commission Tab */}
        <TabsContent value="commission" className="flex flex-col gap-4 mt-4">
          <div className="flex justify-end">
            {canEdit && (
              <Button className="gap-2" onClick={() => { setEditComm(null); setShowCommForm(true); }}>
                <Plus className="h-4 w-4" />Yeni Kural
              </Button>
            )}
          </div>
          <DataTable
            columns={commColumns}
            data={rules}
            isLoading={rulesLoading}
            emptyText="Komisyon kuralı tanımlanmamış"
            emptyIcon={<Settings className="h-8 w-8 text-muted-foreground/40" />}
            rowKey={(r) => r.id}
            tableId="commission_rules"
          />
          <PaginationBar page={rulesPage} totalPages={rulesM.totalPages} onPageChange={rulesGoTo}  limit={rulesLimit} onLimitChange={rulesChangeLimit} />
        </TabsContent>
      </Tabs>

      {/* Employee Form */}
      {showEmpForm && (
        <EmployeeFormModal
          employee={editEmp}
          onClose={() => { setShowEmpForm(false); setEditEmp(null); }}
          onSuccess={() => { empRefetch(); setShowEmpForm(false); setEditEmp(null); }}
        />
      )}

      {/* Commission Form */}
      {showCommForm && (
        <CommissionFormModal
          rule={editComm}
          onClose={() => { setShowCommForm(false); setEditComm(null); }}
          onSuccess={() => { rulesRefetch(); setShowCommForm(false); setEditComm(null); }}
        />
      )}

      {/* Delete Employee */}
      <AlertDialog open={!!deleteEmp} onOpenChange={() => setDeleteEmp(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Personeli sil?</AlertDialogTitle>
            <AlertDialogDescription><strong>{deleteEmp?.name}</strong> adlı personel silinecek.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>İptal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteEmp} className="bg-destructive hover:bg-destructive/90" disabled={isDeleting}>
              {isDeleting && <Loader2 className="h-4 w-4 animate-spin mr-1" />}Sil
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Commission Rule */}
      <AlertDialog open={!!deleteComm} onOpenChange={() => setDeleteComm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Komisyon kuralını sil?</AlertDialogTitle>
            <AlertDialogDescription><strong>{deleteComm?.name}</strong> kuralı silinecek.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>İptal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteComm} className="bg-destructive hover:bg-destructive/90" disabled={isDeleting}>
              {isDeleting && <Loader2 className="h-4 w-4 animate-spin mr-1" />}Sil
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ─── Employee Form ────────────────────────────────────────────
function EmployeeFormModal({ employee, onClose, onSuccess }: { employee: Employee | null; onClose: () => void; onSuccess: () => void }) {
  const [name, setName] = useState(employee?.name ?? '');
  const [email, setEmail] = useState(employee?.email ?? '');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(employee?.role ?? 'STAFF');
  const [status, setStatus] = useState(employee?.status ?? 'ACTIVE');
  const [salary, setSalary] = useState(employee?.salary ? String(employee.salary) : '0');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!name || !email) { toast.error('İsim ve e-posta zorunlu'); return; }
    if (!employee && !password) { toast.error('Yeni personel için şifre zorunlu'); return; }
    setIsSubmitting(true);
    try {
      const body: any = { 
        name, 
        role, 
        status,
        salary: parseFloat(salary || '0')
      };
      if (password) body.password = password;

      if (employee) {
        await api.patch(`/employees/${employee.id}`, body);
      } else {
        body.email = email;
        await api.post('/employees', body);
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
          <DialogTitle>{employee ? 'Personeli Düzenle' : 'Yeni Personel'}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-2">
          <div className="form-field"><Label>Ad Soyad *</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
          {!employee && <div className="form-field"><Label>E-posta *</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>}
          <div className="form-field">
            <Label>{employee ? 'Yeni Şifre (Opsiyonel)' : 'Şifre *'}</Label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="form-field">
              <Label>Rol</Label>
              <Select value={role} onValueChange={(v) => setRole(v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="STAFF">Personel</SelectItem>
                  <SelectItem value="MANAGER">Müdür</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="form-field">
              <Label>Maaş (₺)</Label>
              <Input type="number" value={salary} onChange={(e) => setSalary(e.target.value)} />
            </div>
          </div>
          {employee && (
            <div className="form-field">
              <Label>Durum</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Aktif</SelectItem>
                  <SelectItem value="INACTIVE">Pasif</SelectItem>
                  <SelectItem value="SUSPENDED">Askıya Al</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          {error && <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-2 text-xs text-destructive"><AlertCircle className="h-3.5 w-3.5 shrink-0" />{error}</div>}
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>İptal</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="gap-2">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            {employee ? 'Güncelle' : 'Kaydet'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Commission Form ──────────────────────────────────────────
function CommissionFormModal({ rule, onClose, onSuccess }: { rule: CommissionRule | null; onClose: () => void; onSuccess: () => void }) {
  const [name, setName] = useState(rule?.name ?? '');
  const [minProfit, setMinProfit] = useState(rule?.min_profit ?? '0');
  const [type, setType] = useState<'PERCENTAGE' | 'STATIC' | 'TIERED'>(rule?.type ?? 'PERCENTAGE');
  const [value, setValue] = useState(rule?.value ?? '');
  const [stepAmount, setStepAmount] = useState(rule?.step_amount ?? '');
  const [stepValue, setStepValue] = useState(rule?.step_value ?? '');
  const [isActive, setIsActive] = useState(rule?.is_active ?? true);
  const [employeeId, setEmployeeId] = useState<string>(rule?.employee_id ? String(rule.employee_id) : '');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get('/employees?limit=100').then((res) => setEmployees(res.data.data || []));
  }, []);

  const handleSubmit = async () => {
    if (!name || !value) { toast.error('Kural adı ve değer zorunlu'); return; }
    setIsSubmitting(true);
    try {
      const body = {
        name,
        min_profit: parseFloat(String(minProfit)),
        type,
        value: parseFloat(String(value)),
        step_amount: type === 'TIERED' ? parseFloat(String(stepAmount || '0')) : null,
        step_value: type === 'TIERED' ? parseFloat(String(stepValue || '0')) : null,
        is_active: isActive,
        employee_id: employeeId === 'none' || !employeeId ? null : parseInt(employeeId),
      };

      if (rule) {
        await api.patch(`/commissions/rules/${rule.id}`, body);
      } else {
        await api.post('/commissions/rules', body);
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
          <DialogTitle>{rule ? 'Kuralı Düzenle' : 'Yeni Komisyon Kuralı'}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-2">
          <div className="form-field">
            <Label>Hedef Personel (Opsiyonel)</Label>
            <Select value={employeeId} onValueChange={setEmployeeId}>
              <SelectTrigger><SelectValue placeholder="Tüm Personel (Genel Kural)" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Tüm Personel (Genel Kural)</SelectItem>
                {employees.map(e => <SelectItem key={e.id} value={String(e.id)}>{e.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <p className="text-[10px] text-muted-foreground mt-1">Sadece bu personele geçerli olmasını istiyorsanız seçiniz.</p>
          </div>
          <div className="form-field"><Label>Kural Adı *</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Yüksek Performans Bonusu" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="form-field">
              <Label>Minimum Kâr Eşiği (₺)</Label>
              <Input type="number" value={minProfit} onChange={(e) => setMinProfit(e.target.value)} />
            </div>
            <div className="form-field">
              <Label>Tip</Label>
              <Select value={type} onValueChange={(v) => setType(v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="PERCENTAGE">Yüzde (%)</SelectItem>
                  <SelectItem value="STATIC">Sabit Tutar (₺)</SelectItem>
                  <SelectItem value="TIERED">Kademeli Artış</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="form-field">
            <Label>
              {type === 'PERCENTAGE' ? 'Yüzde Oranı (%)' : 
               type === 'STATIC' ? 'Sabit Tutar (₺)' : 
               'Başlangıç Komisyonu (₺)'} *
            </Label>
            <Input type="number" value={value} onChange={(e) => setValue(e.target.value)} placeholder={type === 'PERCENTAGE' ? '10' : '500'} />
          </div>

          {type === 'TIERED' && (
            <div className="grid grid-cols-2 gap-3 p-3 bg-muted/40 rounded-lg border border-border/50">
              <div className="form-field">
                <Label className="text-xs">Artış Adımı (₺)</Label>
                <Input type="number" value={stepAmount} onChange={(e) => setStepAmount(e.target.value)} placeholder="10000" className="h-8 text-sm" />
                <p className="text-[9px] text-muted-foreground mt-1">Her X₺ kâr artışında</p>
              </div>
              <div className="form-field">
                <Label className="text-xs">Ek Komisyon (₺)</Label>
                <Input type="number" value={stepValue} onChange={(e) => setStepValue(e.target.value)} placeholder="1000" className="h-8 text-sm" />
                <p className="text-[9px] text-muted-foreground mt-1">Y₺ ekle</p>
              </div>
              <div className="col-span-2 text-[10px] text-primary/80 italic">
                Örn: {minProfit}₺ kâr sonrası her {stepAmount || '...'}₺ için +{stepValue || '...'}₺ eklenir.
              </div>
            </div>
          )}
          {rule && (
            <div className="flex items-center gap-2">
              <input type="checkbox" id="is_active" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="rounded" />
              <Label htmlFor="is_active">Kural aktif</Label>
            </div>
          )}
          {error && <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-2 text-xs text-destructive"><AlertCircle className="h-3.5 w-3.5 shrink-0" />{error}</div>}
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>İptal</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="gap-2">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            {rule ? 'Güncelle' : 'Kaydet'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}