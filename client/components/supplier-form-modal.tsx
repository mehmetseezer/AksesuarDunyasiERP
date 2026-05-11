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
import { Supplier } from '@/lib/types';

interface SupplierFormModalProps {
  supplier: Supplier | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function SupplierFormModal({
  supplier,
  onClose,
  onSuccess,
}: SupplierFormModalProps) {
  const [name, setName] = useState(supplier?.name ?? '');
  const [phone, setPhone] = useState(supplier?.phone ?? '');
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
      if (supplier) {
        await api.patch(`/suppliers/${supplier.id}`, { name, phone: phone || undefined });
      } else {
        await api.post('/suppliers', { name, phone: phone || undefined });
      }
      toast.success(supplier ? 'Tedarikçi güncellendi' : 'Yeni tedarikçi kaydedildi');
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
            <Label>Telefon *</Label>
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
