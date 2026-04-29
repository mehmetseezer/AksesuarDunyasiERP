'use client';

import { useState, useEffect } from 'react';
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
import { cn } from '@/lib/utils';

const companySchema = z.object({
  name: z.string().min(2, 'En az 2 karakter olmalıdır'),
  subdomain: z.string().min(2, 'En az 2 karakter olmalıdır'),
  package_id: z.string().optional().nullable(),
  subscription_ends_at: z.string().optional().nullable(),
  is_active: z.boolean(),
  admin_email: z.string().email('Geçersiz email').optional().or(z.literal('')),
  admin_password: z.string().min(6, 'En az 6 karakter olmalıdır').optional().or(z.literal('')),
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

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<CompanyFormValues>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: company?.name || '',
      subdomain: company?.subdomain || '',
      package_id: company?.package_id?.toString() || 'unassigned',
      subscription_ends_at: company?.subscription_ends_at 
        ? new Date(company.subscription_ends_at).toISOString().split('T')[0] 
        : '',
      is_active: company?.is_active ?? true,
      admin_email: '',
      admin_password: '',
    },
  });

  const isActive = watch('is_active');
  const packageId = watch('package_id');

  useEffect(() => {
    api.get('/super-admin/packages').then(res => {
      // API returns paginated data: { data: [...], meta: {...} }
      const packagesData = Array.isArray(res.data) ? res.data : (res.data.data || []);
      setPackages(packagesData);
    }).catch(err => {
      console.error('Packages fetch error:', err);
      setPackages([]);
    });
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
        toast.success('Şirket güncellendi');
      } else {
        await api.post('/super-admin/companies', payload);
        toast.success('Şirket oluşturuldu');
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
      <DialogContent className="sm:max-w-[440px] border-none shadow-xl rounded-[1.5rem] p-0 overflow-hidden bg-background">
        <DialogHeader className="p-8 pb-4 bg-muted/30 border-b border-border/50">
          <DialogTitle className="text-xl font-bold">
            {isEdit ? 'Şirketi Düzenle' : 'Yeni Firma'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-5">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-muted-foreground uppercase ml-0.5">Şirket Adı</Label>
              <Input 
                {...register('name')} 
                className="bg-muted/30 border-border/50 focus-visible:ring-primary/10 focus-visible:border-primary h-11 rounded-xl" 
                placeholder="Örn: Nexus Tech" 
              />
              {errors.name && <p className="text-[10px] text-destructive font-bold ml-1">{errors.name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-muted-foreground uppercase ml-0.5">Şirket Kodu</Label>
              <div className="relative">
                <Input 
                  {...register('subdomain')} 
                  className="bg-muted/30 border-border/50 focus-visible:ring-primary/10 focus-visible:border-primary h-11 rounded-xl pr-20" 
                  placeholder="firma-kodu" 
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-muted-foreground/50">.nexus</div>
              </div>
              {errors.subdomain && <p className="text-[10px] text-destructive font-bold ml-1">{errors.subdomain.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-muted-foreground uppercase ml-0.5">Abonelik Paketi</Label>
                <Select 
                  value={packageId || 'unassigned'}
                  onValueChange={(v) => setValue('package_id', v)}
                >
                  <SelectTrigger className="bg-muted/30 border-border/50 h-11 rounded-xl focus:ring-primary/10 focus:border-primary">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-border/50">
                    <SelectItem value="unassigned">Seçilmedi</SelectItem>
                    {Array.isArray(packages) && packages.map((pkg) => (
                      <SelectItem key={pkg.id} value={pkg.id.toString()}>{pkg.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-muted-foreground uppercase ml-0.5">Bitiş Tarihi</Label>
                <Input 
                  type="date" 
                  {...register('subscription_ends_at')} 
                  className="bg-muted/30 border-border/50 focus-visible:ring-primary/10 focus-visible:border-primary h-11 rounded-xl" 
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-muted/30 rounded-xl border border-border/50">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-foreground uppercase">Erişim Durumu</p>
                <p className="text-[10px] text-muted-foreground">Hesabın aktifliğini yönetin.</p>
              </div>
              <Button 
                type="button"
                variant="ghost"
                size="sm"
                className={cn(
                  "h-8 px-4 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                  isActive ? "bg-emerald-500 text-white hover:bg-emerald-600" : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
                onClick={() => setValue('is_active', !isActive)}
              >
                {isActive ? "Aktif" : "Pasif"}
              </Button>
            </div>

            {!isEdit && (
              <div className="space-y-4 pt-2 border-t border-border/50">
                <p className="text-[10px] font-black text-primary uppercase tracking-widest ml-1">Admin Hesabı Oluştur</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-muted-foreground uppercase ml-0.5">Admin E-posta</Label>
                    <Input 
                      {...register('admin_email')} 
                      className="bg-muted/30 border-border/50 focus-visible:ring-primary/10 focus-visible:border-primary h-11 rounded-xl text-xs" 
                      placeholder="admin@firma.com" 
                    />
                    {errors.admin_email && <p className="text-[10px] text-destructive font-bold ml-1">{errors.admin_email.message}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-muted-foreground uppercase ml-0.5">Admin Şifre</Label>
                    <Input 
                      type="password"
                      {...register('admin_password')} 
                      className="bg-muted/30 border-border/50 focus-visible:ring-primary/10 focus-visible:border-primary h-11 rounded-xl text-xs" 
                      placeholder="******" 
                    />
                    {errors.admin_password && <p className="text-[10px] text-destructive font-bold ml-1">{errors.admin_password.message}</p>}
                  </div>
                </div>
                <p className="text-[9px] text-muted-foreground italic ml-1">* Boş bırakılırsa otomatik (admin@subdomain.com / 123456) oluşturulur.</p>
              </div>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button 
              type="submit" 
              disabled={isLoading} 
              className="w-full h-12 font-bold rounded-xl shadow-lg shadow-primary/10 transition-all"
            >
              {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (isEdit ? 'Güncelle' : 'Oluştur')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
