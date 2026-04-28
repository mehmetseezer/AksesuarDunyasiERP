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
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { validatePhone } from '@/lib/validation';
import api from '@/lib/axios';
import { Customer } from '@/lib/types';

interface CustomerFormModalProps {
  customer: Customer | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function CustomerFormModal({
  customer,
  onClose,
  onSuccess,
}: CustomerFormModalProps) {
  const [name, setName] = useState(customer?.name ?? '');
  const [phone, setPhone] = useState(customer?.phone ?? '');
  const [identityNo, setIdentityNo] = useState(customer?.identity_no ?? '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!name || !phone) {
      toast.error('İsim ve telefon zorunlu');
      return;
    }
    if (!validatePhone(phone)) {
      toast.error('Geçersiz telefon numarası formatı (Örn: 05xx xxx xx xx)');
      return;
    }
    setIsSubmitting(true);
    try {
      if (customer) {
        await api.patch(`/customers/${customer.id}`, {
          name,
          phone,
          identity_no: identityNo || null,
        });
        toast.success('Müşteri güncellendi');
      } else {
        await api.post('/customers', {
          name,
          phone,
          identity_no: identityNo || null,
        });
        toast.success('Müşteri kaydedildi');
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
            <Label>TC Kimlik No (11 Hane)</Label>
            <Input 
              value={identityNo} 
              onChange={(e) => setIdentityNo(e.target.value)} 
              placeholder="11 haneli TC no" 
              maxLength={11}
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
          <Button onClick={handleSubmit} disabled={isSubmitting} className="gap-2">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            {customer ? 'Güncelle' : 'Kaydet'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
