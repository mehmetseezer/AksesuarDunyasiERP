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
import { Loader2, CheckCircle2, TrendingUp, TrendingDown, CreditCard } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/axios';
import { Money } from '@/components/ui/money';
import { useUndo } from '@/contexts/UndoContext';

interface CustomerPaymentModalProps {
  customerId: number;
  customerName: string;
  onClose: () => void;
  onSuccess: () => void;
  onUndo?: () => void;
  initialMode?: 'PAY' | 'RECEIVE';
}

export function CustomerPaymentModal({
  customerId,
  customerName,
  onClose,
  onSuccess,
  onUndo,
  initialMode = 'RECEIVE',
}: CustomerPaymentModalProps) {
  const { pushUndoAction } = useUndo();
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [mode, setMode] = useState<'PAY' | 'RECEIVE'>(initialMode);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    const val = parseFloat(amount);
    if (!val || val <= 0) {
      toast.error('Geçerli bir tutar giriniz');
      return;
    }

    setIsSubmitting(true);
    try {
      const endpoint = mode === 'RECEIVE' 
        ? `/customers/${customerId}/receive-payment`
        : `/customers/${customerId}/pay-customer`;

      await api.post(endpoint, {
        amount: val,
        description: description || (mode === 'RECEIVE' ? 'Tahsilat' : 'Geri Ödeme'),
      });

      pushUndoAction(mode === 'RECEIVE' ? 'Tahsilat başarıyla kaydedildi!' : 'Ödeme başarıyla kaydedildi!', onUndo);
      onSuccess();
    } catch (e: any) {
      toast.error(e?.response?.data?.message || 'İşlem başarısız');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            {mode === 'RECEIVE' ? 'Tahsilat (Para Girişi)' : 'Ödeme (Para Çıkışı)'}
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-5 py-4">
          <div className="bg-muted/30 p-3 rounded-xl border border-border/40 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Müşteri</span>
              <span className="text-sm font-black">{customerName}</span>
            </div>
            <div className="h-8 w-px bg-border/60" />
            <div className="flex flex-col items-end">
               <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">İşlem Tipi</span>
               <div className="flex items-center gap-1.5 mt-0.5">
                  {mode === 'RECEIVE' ? <TrendingUp className="h-3.5 w-3.5 text-success" /> : <TrendingDown className="h-3.5 w-3.5 text-destructive" />}
                  <span className={`text-xs font-bold uppercase ${mode === 'RECEIVE' ? 'text-success' : 'text-destructive'}`}>
                    {mode === 'RECEIVE' ? 'Tahsilat' : 'Ödeme'}
                  </span>
               </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>İşlem Türü</Label>
              <Select value={mode} onValueChange={(v: any) => setMode(v)}>
                <SelectTrigger className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="RECEIVE">Müşteriden Tahsilat (Alacak Azalır)</SelectItem>
                  <SelectItem value="PAY">Müşteriye Ödeme (Borç Azalır / Alacak Artar)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Tutar (₺)</Label>
              <Input 
                type="number" 
                value={amount} 
                onChange={(e) => setAmount(e.target.value)} 
                placeholder="0.00"
                className="h-11 text-lg font-bold"
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label>Açıklama</Label>
              <Input 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                placeholder="Örn: Nakit tahsilat, Banka transferi vb." 
                className="h-11"
              />
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>İptal</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || !amount} className="flex-1 sm:flex-none h-11 px-8 gap-2">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            {mode === 'RECEIVE' ? 'Tahsilatı Kaydet' : 'Ödemeyi Kaydet'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
