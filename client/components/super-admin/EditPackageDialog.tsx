'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import api from '@/lib/axios';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const packageSchema = z.object({
  name: z.string().min(2, 'En az 2 karakter olmalıdır'),
  price: z.coerce.number().min(0, 'Fiyat 0 veya daha büyük olmalıdır'),
  max_employees: z.coerce.number().min(1, 'En az 1 olmalıdır'),
  max_products: z.coerce.number().min(1, 'En az 1 olmalıdır'),
  is_active: z.boolean(),
});

interface PackageFormValues {
  name: string;
  price: number;
  max_employees: number;
  max_products: number;
  is_active: boolean;
}

interface EditPackageDialogProps {
  pkg: any;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function EditPackageDialog({ pkg, isOpen, onClose, onSuccess }: EditPackageDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const isEdit = !!pkg;

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<PackageFormValues>({
    resolver: zodResolver(packageSchema) as any,
    defaultValues: {
      name: pkg?.name || '',
      price: pkg?.price || 0,
      max_employees: pkg?.max_employees || 5,
      max_products: pkg?.max_products || 100,
      is_active: pkg?.is_active ?? true,
    },
  });

  const isActive = watch('is_active');

  const onSubmit = async (data: PackageFormValues) => {
    setIsLoading(true);
    try {
      if (isEdit) {
        await api.put(`/super-admin/packages/${pkg.id}`, data);
        toast.success('Paket güncellendi');
      } else {
        await api.post('/super-admin/packages', data);
        toast.success('Paket oluşturuldu');
      }
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'İşlem başarısız');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px] border-none shadow-xl rounded-[1.5rem] p-0 overflow-hidden bg-white">
        <DialogHeader className="p-8 pb-4 bg-slate-50/50 border-b border-slate-100">
          <DialogTitle className="text-xl font-bold text-slate-900">
            {isEdit ? 'Paketi Düzenle' : 'Yeni Hizmet Paketi'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-5">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-500 uppercase ml-0.5">Paket Adı</Label>
              <Input 
                {...register('name')} 
                className="bg-slate-50/50 border-slate-200 focus-visible:ring-indigo-500/10 focus-visible:border-indigo-500 h-11 rounded-xl" 
                placeholder="Örn: Profesyonel Paket" 
              />
              {errors.name && <p className="text-[10px] text-rose-500 font-bold ml-1">{errors.name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-slate-500 uppercase ml-0.5">Aylık Fiyat (₺)</Label>
              <Input 
                type="number"
                {...register('price')} 
                className="bg-slate-50/50 border-slate-200 focus-visible:ring-indigo-500/10 focus-visible:border-indigo-500 h-11 rounded-xl" 
                placeholder="0.00" 
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-500 uppercase ml-0.5">Maks. Personel</Label>
                <Input 
                  type="number"
                  {...register('max_employees')} 
                  className="bg-slate-50/50 border-slate-200 focus-visible:ring-indigo-500/10 focus-visible:border-indigo-500 h-11 rounded-xl" 
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-slate-500 uppercase ml-0.5">Maks. Ürün</Label>
                <Input 
                  type="number"
                  {...register('max_products')} 
                  className="bg-slate-50/50 border-slate-200 focus-visible:ring-indigo-500/10 focus-visible:border-indigo-500 h-11 rounded-xl" 
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-50/50 rounded-xl border border-slate-100">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-slate-700 uppercase">Satış Durumu</p>
                <p className="text-[10px] text-slate-500">Paketin yeni satışlara açık olması.</p>
              </div>
              <Button 
                type="button"
                variant="ghost"
                size="sm"
                className={cn(
                  "h-8 px-4 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                  isActive ? "bg-indigo-500 text-white hover:bg-indigo-600" : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                )}
                onClick={() => setValue('is_active', !isActive)}
              >
                {isActive ? "Aktif" : "Pasif"}
              </Button>
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button 
              type="submit" 
              disabled={isLoading} 
              className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-100 transition-all"
            >
              {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (isEdit ? 'Güncelle' : 'Oluştur')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
