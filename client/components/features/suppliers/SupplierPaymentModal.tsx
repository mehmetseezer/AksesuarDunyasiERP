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
import { Money } from '@/components/ui/money';
import { Loader2, CheckCircle2, AlertCircle, CreditCard } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/axios';
import { Supplier } from '@/lib/types';
import { useUndo } from '@/contexts/UndoContext';

interface SupplierPaymentModalProps {
  supplier: Supplier;
  onClose: () => void;
  onSuccess: () => void;
  onUndo?: () => void;
}

export function SupplierPaymentModal({
  supplier,
  onClose,
  onSuccess,
  onUndo,
}: SupplierPaymentModalProps) {
  const { pushUndoAction } = useUndo();
  const maxAmount = Number(supplier.total_debt);
  const [amount, setAmount] = useState(String(maxAmount));
  const [description, setDescription] = useState('');
  const [currency, setCurrency] = useState<'TL' | 'USD'>('TL');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    const val = parseFloat(amount);
    if (amount === '' || isNaN(val) || val < 0) {
      setError('Geçerli bir tutar girin');
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      await api.post(`/suppliers/${supplier.id}/pay`, {
        amount: val,
        currency: currency,
        description: description || undefined,
      });
      pushUndoAction('Ödeme başarıyla kaydedildi!', onUndo);
      onSuccess();
    } catch (e: any) {
      setError(e?.response?.data?.message ?? 'Ödeme işlemi başarısız');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            Tedarikçi Ödemesi Yap
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-2">
          <div className="rounded-xl border border-warning/30 bg-warning/5 p-3 text-sm flex justify-between items-center">
            <span className="text-muted-foreground font-medium">Kalan Borç:</span>
            <div className="flex flex-col items-end gap-0.5">
              <span className="font-bold text-destructive">
                <Money amount={maxAmount} />
              </span>
              <span className="text-[10px] text-muted-foreground font-semibold">
                (<Money amount={supplier.total_debt_usd || 0} hideUsd={false} />)
              </span>
            </div>
          </div>

          <div className="form-field">
            <div className="flex items-center justify-between">
              <Label>Ödenecek Tutar ({currency}) *</Label>
              <div className="flex rounded-lg border border-border overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    setCurrency('TL');
                    setAmount(String(maxAmount));
                  }}
                  className={`px-3 py-1 text-xs font-medium transition-colors ${
                    currency === 'TL'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-card hover:bg-muted text-muted-foreground'
                  }`}
                >
                  TL
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCurrency('USD');
                    setAmount(String(supplier.total_debt_usd || 0));
                  }}
                  className={`px-3 py-1 text-xs font-medium transition-colors ${
                    currency === 'USD'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-card hover:bg-muted text-muted-foreground'
                  }`}
                >
                  USD
                </button>
              </div>
            </div>
            <Input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="text-right text-lg font-bold"
            />
          </div>

          <div className="form-field">
            <Label>Açıklama (Opsiyonel)</Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Nakit ödeme vb."
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-2 text-xs text-destructive">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {error}
            </div>
          )}
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            İptal
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="gap-2">
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            Ödemeyi Kaydet
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
