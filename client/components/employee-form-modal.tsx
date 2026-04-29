'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/axios';
import { Employee } from '@/lib/types';

interface EmployeeFormModalProps {
  employee: Employee | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function EmployeeFormModal({ employee, onClose, onSuccess }: EmployeeFormModalProps) {
  const [name, setName] = useState(employee?.name ?? '');
  const [email, setEmail] = useState(employee?.email ?? '');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(employee?.role ?? 'STAFF');
  const [status, setStatus] = useState(employee?.status ?? 'ACTIVE');
  const [salary, setSalary] = useState(employee?.salary ? String(employee.salary) : '0');
  const [employmentDate, setEmploymentDate] = useState(employee?.employment_date ? employee.employment_date.split('T')[0] : new Date().toISOString().split('T')[0]);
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
        salary: parseFloat(salary || '0'),
        employment_date: employmentDate
      };
      if (password) body.password = password;

      if (employee) {
        await api.patch(`/employees/${employee.id}`, body);
        toast.success('Personel güncellendi');
      } else {
        body.email = email;
        await api.post('/employees', body);
        toast.success('Personel kaydedildi');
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
              <Label>Sabit Maaş</Label>
              <Input type="number" value={salary} onChange={(e) => setSalary(e.target.value)} />
            </div>
            <div className="form-field">
              <Label>İşe Başlama Tarihi</Label>
              <Input type="date" value={employmentDate} onChange={(e) => setEmploymentDate(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="form-field">
              <Label>Rol</Label>
              <Select value={role} onValueChange={(v) => setRole(v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                  <SelectItem value="MANAGER">Müdür</SelectItem>
                  <SelectItem value="STAFF">Personel</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="form-field">
              <Label>Durum</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Aktif</SelectItem>
                  <SelectItem value="INACTIVE">Pasif</SelectItem>
                  <SelectItem value="SUSPENDED">Askıda</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-2 text-xs text-destructive">
              <Loader2 className="h-3.5 w-3.5 shrink-0" />{error}
            </div>
          )}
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
