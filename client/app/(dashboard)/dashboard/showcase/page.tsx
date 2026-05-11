'use client';

import { useState } from 'react';
import {
  MonitorPlay,
  Search,
  Plus,
  Loader2,
  Smartphone,
  CheckCircle2,
  Image as ImageIcon,
  Printer,
  Edit2,
  Eye,
  EyeOff,
  BatteryMedium,
  Box,
  X,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { PaginationBar } from '@/components/ui/pagination';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { usePagination } from '@/hooks/usePagination';
import api from '@/lib/axios';
import { SingleDevice } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Money } from '@/components/ui/money';
import { Switch } from '@/components/ui/switch';
import { PriceCardPrintModal } from '@/components/price-card-print-modal';
import Image from 'next/image';

export default function ShowcaseManagementPage() {
  const [search, setSearch] = useState('');
  const [editTarget, setEditTarget] = useState<SingleDevice | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [printTarget, setPrintTarget] = useState<SingleDevice | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);

  const { data, meta, page, isLoading, goToPage, refetch, limit, changeLimit } = 
    usePagination<SingleDevice>('/single-devices', { 
      search: search || undefined,
      status: 'IN_STOCK'
    }, { initialLimit: 15 });

  const toggleShowcase = async (device: SingleDevice, value: boolean) => {
    try {
      await api.patch(`/single-devices/${device.id}`, { is_showcase: value });
      toast.success(value ? 'Vitrinde yayına alındı' : 'Vitrinden kaldırıldı');
      refetch();
    } catch (error) {
      toast.error('İşlem başarısız');
    }
  };

  const columns: ColumnDef<SingleDevice>[] = [
    {
      key: 'device',
      header: 'Cihaz',
      render: (row) => (
        <div className="flex items-center gap-3">
          {row.image_urls && (row.image_urls as string[]).length > 0 && (row.image_urls as string[])[0] ? (
            <div className="relative h-10 w-10 overflow-hidden rounded-lg bg-muted">
              <Image 
                src={(row.image_urls as string[])[0].startsWith('http') ? (row.image_urls as string[])[0] : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${(row.image_urls as string[])[0]}`}
                alt={row.name}
                fill
                className="object-cover"
              />
            </div>
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-muted-foreground/40">
              <ImageIcon className="h-5 w-5" />
            </div>
          )}
          <div>
            <p className="font-semibold">{row.name}</p>
            <p className="text-xs font-mono text-muted-foreground">IMEI: {row.imei}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'showcase_status',
      header: 'Vitrin Durumu',
      render: (row) => (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <Switch 
              checked={!!row.is_showcase} 
              onCheckedChange={(val) => toggleShowcase(row, val)}
            />
            {row.is_showcase ? (
              <span className="flex items-center gap-1 text-xs text-success font-medium">
                <Eye className="h-3 w-3" /> Yayında
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs text-muted-foreground font-medium">
                <EyeOff className="h-3 w-3" /> Kapalı
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'stock_status',
      header: 'Stok Durumu',
      render: (row) => (
        <span className={cn(
          "badge",
          row.status === 'IN_STOCK' ? "badge-success" : "badge-rose"
        )}>
          {row.status === 'IN_STOCK' ? 'Stokta' : 
           row.status === 'SOLD' ? 'Satıldı' : 
           row.status === 'REPAIR' ? 'Serviste' : 'İade'}
        </span>
      ),
    },
    {
        key: 'showcase_price',
        header: 'Vitrin Fiyatı',
        render: (row) => row.selling_price ? (
          <span className="font-bold text-primary"><Money amount={row.selling_price} /></span>
        ) : (
          <span className="text-xs text-muted-foreground italic">Ayarlanmamış</span>
        ),
    },
    {
      key: 'details',
      header: 'Vitrin Bilgileri',
      render: (row) => (
        <div className="flex gap-2">
          {row.color && <span className="badge-slate text-[10px]">{row.color}</span>}
          {row.has_box && <span className="badge-amber text-[10px]">Kutulu</span>}
          {row.battery_health && (
            <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
              <BatteryMedium className="h-2.5 w-2.5" />%{row.battery_health}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'İşlemler',
      headerClassName: 'w-24',
      render: (row) => (
        <div className="flex items-center gap-1 justify-end">
          <Button 
            size="sm" 
            variant="ghost" 
            className="h-7 w-7 p-0 hover:text-primary" 
            onClick={() => { setEditTarget(row); setShowForm(true); }}
            title="Vitrin Bilgilerini Düzenle"
          >
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          <Button 
            size="sm" 
            variant="ghost" 
            className="h-7 w-7 p-0 hover:text-primary"
            onClick={() => { setPrintTarget(row); setShowPrintModal(true); }}
            title="Fiyat Kartı Yazdır"
          >
            <Printer className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <MonitorPlay className="h-6 w-6" />
          </div>
          <div>
            <h1 className="page-title">Vitrin Yönetimi</h1>
            <p className="page-description">Vitrindeki cihazları yönetin ve fiyat kartı yazdırın</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input 
              placeholder="Cihaz ara..." 
              className="pl-9" 
              value={search} 
              onChange={(e) => setSearch(e.target.value)} 
            />
          </div>
        </div>

        <DataTable
          columns={columns}
          data={data}
          isLoading={isLoading}
          emptyText="Cihaz bulunamadı"
          emptyIcon={<Smartphone className="h-8 w-8 text-muted-foreground/40" />}
          rowKey={(r) => r.id}
          tableId="showcase_management"
          page={page}
          limit={limit}
        />
        <PaginationBar 
          page={page} 
          totalPages={meta.totalPages} 
          onPageChange={goToPage} 
          limit={limit} 
          onLimitChange={changeLimit} 
        />
      </div>

      {showForm && editTarget && (
        <ShowcaseEditModal
          device={editTarget}
          onClose={() => { setShowForm(false); setEditTarget(null); }}
          onSuccess={() => { refetch(); setShowForm(false); setEditTarget(null); }}
        />
      )}

      <PriceCardPrintModal
        open={showPrintModal}
        onClose={() => { setShowPrintModal(false); setPrintTarget(null); }}
        device={printTarget}
      />
    </div>
  );
}

function ShowcaseEditModal({
  device,
  onClose,
  onSuccess,
}: {
  device: SingleDevice;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [sellingPrice, setSellingPrice] = useState(device.selling_price ? String(device.selling_price) : '');
  const [color, setColor] = useState(device.color ?? '');
  const [hasBox, setHasBox] = useState(!!device.has_box);
  const [isShowcase, setIsShowcase] = useState(!!device.is_showcase);
  const [description, setDescription] = useState(device.description ?? '');
  const [imageUrls, setImageUrls] = useState<string[]>((device.image_urls as string[]) || []);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    
    const formData = new FormData();
    Array.from(e.target.files).forEach(file => {
      formData.append('images', file);
    });

    setIsUploading(true);
    try {
      const { data } = await api.post(`/single-devices/${device.id}/upload-images`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setImageUrls(data.image_urls || []);
      toast.success('Resimler yüklendi');
    } catch (error) {
      toast.error('Resim yükleme başarısız');
    } finally {
      setIsUploading(false);
    }
  };

  const removeImage = (index: number) => {
    const newUrls = [...imageUrls];
    newUrls.splice(index, 1);
    setImageUrls(newUrls);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await api.patch(`/single-devices/${device.id}`, {
        selling_price: sellingPrice ? parseFloat(sellingPrice) : null,
        color: color || null,
        has_box: hasBox,
        is_showcase: isShowcase,
        description: description || null,
        image_urls: imageUrls,
      });
      toast.success('Vitrin Bilgileri güncellendi');
      onSuccess();
    } catch (e) {
      toast.error('Güncelleme başarısız');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Vitrin Bilgilerini Düzenle</DialogTitle>
          <DialogDescription className="sr-only">Ürün vitrin detaylarını bu form üzerinden güncelleyebilirsiniz.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-2">
          <div className="rounded-xl bg-muted/30 p-3 text-sm flex gap-3 items-center">
            {imageUrls.length > 0 && imageUrls[0] && (
               <div className="relative h-12 w-12 overflow-hidden rounded-lg">
                  <Image src={imageUrls[0].startsWith('http') ? imageUrls[0] : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${imageUrls[0]}`} alt="" fill className="object-cover" />
               </div>
            )}
            <div>
              <p className="font-semibold">{device.name}</p>
              <p className="text-xs text-muted-foreground">IMEI: {device.imei}</p>
            </div>
          </div>

          <div className="form-field">
            <Label>Satış Fiyatı (Vitrin) ₺</Label>
            <Input 
              type="number" 
              value={sellingPrice} 
              onChange={(e) => setSellingPrice(e.target.value)} 
              placeholder="Örn: 24500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-field">
              <Label>Renk</Label>
              <Input 
                value={color} 
                onChange={(e) => setColor(e.target.value)} 
                placeholder="Örn: Uzay Grisi"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Kutu Durumu</Label>
              <div className="flex items-center gap-2 mt-2">
                <Switch checked={hasBox} onCheckedChange={setHasBox} />
                <span className="text-sm">{hasBox ? 'Kutulu' : 'Kutusuz'}</span>
              </div>
            </div>
          </div>

          <div className="form-field">
            <Label>Vitrinde Yayınla</Label>
            <div className="flex items-center gap-2 mt-1">
              <Switch checked={isShowcase} onCheckedChange={setIsShowcase} />
              <span className="text-sm">{isShowcase ? 'Şu an yayında' : 'Yayına al'}</span>
            </div>
          </div>

          <div className="form-field">
            <Label>Vitrin Açıklaması</Label>
            <textarea 
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ürün hakkında kısa bilgi..."
            />
          </div>
          
          <div className="form-field">
            <Label>Ürün Resimleri</Label>
            
            <div className="grid grid-cols-4 gap-2 mb-2">
              {imageUrls.map((url, index) => url ? (
                <div key={index} className="relative aspect-square rounded-lg overflow-hidden border bg-muted group">
                  <Image 
                    src={url.startsWith('http') ? url : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${url}`} 
                    alt="" 
                    fill 
                    className="object-cover" 
                  />
                  <button 
                    onClick={() => removeImage(index)}
                    className="absolute top-1 right-1 h-5 w-5 bg-destructive text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ) : null)}
              
              <label className={cn(
                "relative aspect-square rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center gap-1 cursor-pointer hover:bg-muted/50 transition-colors",
                isUploading && "opacity-50 cursor-wait"
              )}>
                <input 
                  type="file" 
                  multiple 
                  accept="image/*" 
                  className="hidden" 
                  onChange={handleFileUpload} 
                  disabled={isUploading}
                />
                {isUploading ? (
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                ) : (
                  <>
                    <Upload className="h-5 w-5 text-muted-foreground" />
                    <span className="text-[10px] text-muted-foreground">Yükle</span>
                  </>
                )}
              </label>
            </div>
          </div>
        </div>
        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={onClose}>İptal</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="gap-2">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            Kaydet
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
