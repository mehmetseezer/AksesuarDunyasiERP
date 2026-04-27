'use client';

import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import api from '@/lib/axios';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

const companySchema = z.object({
  name: z.string().min(2, 'En az 2 karakter olmalıdır'),
  subdomain: z.string().min(2, 'En az 2 karakter olmalıdır'),
  package_id: z.string().optional().nullable(),
  subscription_ends_at: z.string().optional().nullable(),
  is_active: z.boolean(),
});

type CompanyFormValues = z.infer<typeof companySchema>;

interface EditCompanyDialogProps {
  company: any;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function EditCompanyDialog({ company, isOpen, onClose, onSuccess }: EditCompanyDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [packages, setPackages] = useState<any[]>([]);
  const isEdit = !!company;

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<CompanyFormValues>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: '',
      subdomain: '',
      package_id: null,
      subscription_ends_at: null,
      is_active: true,
    },
  });

  const isActive = watch('is_active');

  const hasBeenReset = useRef(false);

  // Formu sadece modal açıldığında veya şirket değiştiğinde BİR KEZ sıfırla
  useEffect(() => {
    if (isOpen && !hasBeenReset.current) {
      reset({
        name: company?.name || '',
        subdomain: company?.subdomain || '',
        package_id: company?.package_id?.toString() || 'unassigned',
        subscription_ends_at: company?.subscription_ends_at 
          ? new Date(company.subscription_ends_at).toISOString().split('T')[0] 
          : '',
        is_active: company?.is_active ?? true,
      });
      hasBeenReset.current = true;
    }

    if (!isOpen) {
      hasBeenReset.current = false;
    }
  }, [isOpen, company, reset]);

  useEffect(() => {
    api.get('/super-admin/packages').then(res => setPackages(res.data));
  }, []);

  const onSubmit = async (data: CompanyFormValues) => {
    setIsLoading(true);
    try {
      const payload = {
        ...data,
        package_id: data.package_id === 'unassigned' ? null : (data.package_id ? parseInt(data.package_id) : null),
        subscription_ends_at: data.subscription_ends_at || null,
      };

      if (isEdit) {
        await api.put(`/super-admin/companies/${company.id}`, payload);
        toast.success('Şirket bilgileri güncellendi');
      } else {
        await api.post('/super-admin/companies', payload);
        toast.success('Yeni şirket başarıyla oluşturuldu');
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
      <DialogContent className="sm:max-w-[500px] border-none shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold tracking-tight">
            {isEdit ? 'Şirketi Düzenle' : 'Yeni Firma Tanımla'}
          </DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            {isEdit ? `"${company?.name}" şirketinin parametrelerini güncelleyin.` : 'Sisteme yeni bir kiracı firma kaydedin.'}
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 py-4">
          <div className="grid gap-5">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-semibold">Şirket Adı</Label>
              <Input id="name" {...register('name')} className="rounded-xl" placeholder="Örn: Nexus Ltd. Şti." />
              {errors.name && <p className="text-xs text-rose-500 font-medium">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="subdomain" className="text-sm font-semibold">Şirket Kodu (Subdomain)</Label>
              <div className="relative">
                <Input id="subdomain" {...register('subdomain')} className="rounded-xl pr-24" placeholder="firma-adi" />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-primary bg-primary/5 px-2 py-1 rounded">.nexus.com</span>
              </div>
              <p className="text-[10px] text-muted-foreground italic">Giriş sırasında hatırlanması gereken benzersiz şirket kodudur.</p>
              {errors.subdomain && <p className="text-xs text-rose-500 font-medium">{errors.subdomain.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-semibold">Üyelik Paketi</Label>
                <Select 
                  onValueChange={(v) => setValue('package_id', v)} 
                  value={watch('package_id') || 'unassigned'}
                >
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Paket Seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unassigned">Paket Atanmamış</SelectItem>
                    {packages.map((pkg) => (
                      <SelectItem key={pkg.id} value={pkg.id.toString()}>
                        {pkg.name} - ₺{pkg.price}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="expires_at" className="text-sm font-semibold">Bitiş Tarihi</Label>
                <Input id="expires_at" type="date" {...register('subscription_ends_at')} className="rounded-xl" />
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl border border-border/50">
              <div className="space-y-0.5">
                <Label className="text-sm font-bold">Hesap Durumu</Label>
                <p className="text-xs text-muted-foreground">Şirketin sisteme erişimini yönetin.</p>
              </div>
              <Button 
                type="button"
                variant={isActive ? "outline" : "default"}
                size="sm"
                className="rounded-full px-6 h-9"
                onClick={() => setValue('is_active', !isActive)}
              >
                {isActive ? "Aktif" : "Pasif"}
              </Button>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="ghost" onClick={onClose} className="rounded-xl">İptal</Button>
            <Button type="submit" disabled={isLoading} className="rounded-xl px-8 bg-primary shadow-lg shadow-primary/20">
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEdit ? 'Değişiklikleri Kaydet' : 'Firmayı Oluştur'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
