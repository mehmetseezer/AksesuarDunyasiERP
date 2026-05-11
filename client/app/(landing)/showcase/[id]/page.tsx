'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  Smartphone, 
  ChevronLeft, 
  ShieldCheck, 
  Battery, 
  Box, 
  Palette, 
  CheckCircle2, 
  Loader2,
  Truck,
  CreditCard,
  MessageCircle,
  Phone,
  Lock,
  ChevronRight
} from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Money } from '@/components/ui/money';
import { Input } from '@/components/ui/input';
import api from '@/lib/axios';
import { SingleDevice } from '@/lib/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import Image from 'next/image';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function PublicShowcaseDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [device, setDevice] = useState<SingleDevice | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [subdomain, setSubdomain] = useState('kadikoy'); // Default
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
        const host = window.location.hostname;
        const parts = host.split('.');
        if (parts.length > 2) setSubdomain(parts[0]);
    }
  }, []);

  useEffect(() => {
    const fetchItem = async () => {
      setIsLoading(true);
      try {
        const { data } = await api.get(`/public/showcase/${subdomain}/${id}`);
        setDevice(data);
        if (data.image_urls && data.image_urls.length > 0) {
          setActiveImage(data.image_urls[0]);
        }
      } catch (error) {
        console.error('Ürün yüklenemedi:', error);
        toast.error('Ürün bulunamadı');
        router.push('/showcase');
      } finally {
        setIsLoading(false);
      }
    };
    if (id) fetchItem();
  }, [id, subdomain, router]);

  const getFullImageUrl = (url: string) => {
    if (!url) return '';
    return url.startsWith('http') ? url : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${url}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-10 w-10 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (!device) return null;

  const imageUrls = (device.image_urls as string[]) || [];

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-12 px-6">
      <div className="max-w-6xl mx-auto">
        <Link href="/showcase" className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors mb-8 group">
          <div className="h-8 w-8 rounded-full border border-slate-200 flex items-center justify-center group-hover:bg-slate-100">
            <ChevronLeft className="h-4 w-4" />
          </div>
          <span className="font-bold text-sm uppercase tracking-wider">VİTRİNE DÖN</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white rounded-[40px] p-8 md:p-12 shadow-xl shadow-slate-200/50 border border-slate-100">
          {/* Gallery Side */}
          <div className="flex flex-col gap-6">
            <div className="aspect-[4/5] bg-slate-50 rounded-[32px] flex items-center justify-center relative overflow-hidden group">
               {activeImage ? (
                 <Image 
                   src={getFullImageUrl(activeImage)}
                   alt={device.name}
                   fill
                   className="object-cover transition-transform duration-700 group-hover:scale-105"
                 />
               ) : (
                 <Smartphone className="h-48 w-48 text-slate-200" />
               )}
               <div className="absolute top-6 left-6">
                   {device.device_condition === 'NEW' ? (
                       <span className="bg-emerald-500 text-white text-[11px] font-bold px-3 py-1.5 rounded-xl uppercase tracking-widest shadow-xl">SIFIR ÜRÜN</span>
                   ) : (
                       <span className="bg-indigo-500 text-white text-[11px] font-bold px-3 py-1.5 rounded-xl uppercase tracking-widest shadow-xl">2. EL - TERTEMİZ</span>
                   )}
               </div>
            </div>
            
            {imageUrls.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                  {imageUrls.map((url, i) => (
                      <div 
                        key={i} 
                        onClick={() => setActiveImage(url)}
                        className={cn(
                          "aspect-square bg-slate-50 rounded-2xl flex items-center justify-center border transition-all cursor-pointer overflow-hidden relative",
                          activeImage === url ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-slate-100 hover:border-indigo-200"
                        )}
                      >
                          <Image src={getFullImageUrl(url)} alt="" fill className="object-cover" />
                      </div>
                  ))}
              </div>
            )}
          </div>

          {/* Info Side */}
          <div className="flex flex-col">
            <div className="mb-8">
              <h1 className="text-3xl md:text-4xl font-black text-slate-900 mb-2 leading-tight uppercase tracking-tight">{device.name}</h1>
              <div className="flex items-center gap-3">
                 <span className="text-slate-400 font-bold text-sm uppercase tracking-widest">AKSESUAR DÜNYASI KADIKÖY</span>
                 <span className="h-1 w-1 bg-slate-300 rounded-full" />
                 <span className="text-indigo-600 font-bold text-sm">STOKTA MEVCUT</span>
              </div>
            </div>

            <div className="flex items-baseline gap-3 mb-10 pb-10 border-b border-slate-100">
                <span className="text-4xl font-black text-slate-900 tracking-tighter">
                   <Money amount={device.selling_price || 0} hideUsd />
                </span>
                <span className="text-slate-400 font-bold text-sm uppercase">KDV DAHİL</span>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-12">
               {device.capacity && (
                   <div className="flex items-center gap-4">
                       <div className="h-12 w-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-600">
                           <Smartphone className="h-5 w-5" />
                       </div>
                       <div className="flex flex-col">
                           <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-none mb-1">HAFIZA</span>
                           <span className="text-sm font-black text-slate-900">{device.capacity}</span>
                       </div>
                   </div>
               )}
               {device.color && (
                   <div className="flex items-center gap-4">
                       <div className="h-12 w-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-600">
                           <Palette className="h-5 w-5" />
                       </div>
                       <div className="flex flex-col">
                           <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-none mb-1">RENK</span>
                           <span className="text-sm font-black text-slate-900">{device.color}</span>
                       </div>
                   </div>
               )}
               {device.battery_health && (
                   <div className="flex items-center gap-4">
                       <div className="h-12 w-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-600">
                           <Battery className="h-5 w-5" />
                       </div>
                       <div className="flex flex-col">
                           <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-none mb-1">PİL SAĞLIĞI</span>
                           <span className="text-sm font-black text-slate-900">%{device.battery_health}</span>
                       </div>
                   </div>
               )}
               <div className="flex items-center gap-4">
                   <div className="h-12 w-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-600">
                       <Box className="h-5 w-5" />
                   </div>
                   <div className="flex flex-col">
                       <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider leading-none mb-1">KUTU DURUMU</span>
                       <span className="text-sm font-black text-slate-900">{device.has_box ? 'MEVCUT' : 'YOK'}</span>
                   </div>
               </div>
            </div>

            {device.description && (
                <div className="mb-12">
                     <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-3">ÜRÜN AÇIKLAMASI</span>
                     <p className="text-slate-600 leading-relaxed font-medium">{device.description}</p>
                </div>
            )}

            <div className="flex flex-col gap-4 mt-auto">
                <Button 
                  onClick={() => setIsPaymentModalOpen(true)}
                  className="w-full h-16 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-lg gap-3 shadow-xl shadow-indigo-200 transition-all active:scale-95"
                >
                    <CreditCard className="h-6 w-6" /> HEMEN SATIN AL
                </Button>
                
                <div className="flex flex-col sm:flex-row gap-4">
                    <Button 
                      variant="outline" 
                      className="flex-1 h-16 rounded-2xl border-slate-200 text-slate-900 font-bold text-lg gap-3 hover:bg-slate-50 transition-all active:scale-95"
                      onClick={() => window.open(`https://wa.me/905374431233?text=${encodeURIComponent(`${device.name} ürünü hakkında bilgi almak istiyorum.`)}`, '_blank')}
                    >
                        <MessageCircle className="h-6 w-6 text-green-500" /> WHATSAPP
                    </Button>
                    <Button 
                      variant="outline" 
                      className="flex-1 h-16 rounded-2xl border-slate-200 text-slate-900 font-bold text-lg gap-3 hover:bg-slate-50 transition-all active:scale-95"
                      onClick={() => window.open('tel:905374431233')}
                    >
                        <Phone className="h-6 w-6 text-indigo-500" /> TELEFON İLE ARA
                    </Button>
                </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    <ShieldCheck className="h-4 w-4 text-emerald-500" /> 12 AY NEXUS GARANTİSİ
                </div>
                <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    <Truck className="h-4 w-4 text-blue-500" /> AYNI GÜN ÜCRETSİZ KARGO
                </div>
            </div>
          </div>
        </div>
      </div>

      {/* İş Bankası Payment Modal */}
      <Dialog open={isPaymentModalOpen} onOpenChange={setIsPaymentModalOpen}>
        <DialogContent className="max-w-md rounded-[32px] p-0 overflow-hidden border-none">
          <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-8 text-white">
            <div className="flex justify-between items-start mb-8">
              <div className="h-10 w-24 bg-white/20 backdrop-blur-md rounded-lg flex items-center justify-center font-bold text-xs">İŞ BANKASI</div>
              <Lock className="h-5 w-5 text-white/50" />
            </div>
            <div className="mb-2 text-white/70 text-xs font-bold uppercase tracking-widest">ÖDENECEK TUTAR</div>
            <div className="text-4xl font-black tracking-tighter">
              <Money amount={device.selling_price || 0} hideUsd />
            </div>
          </div>

          <div className="p-8 bg-white">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">KART ÜZERİNDEKİ İSİM</label>
                <Input placeholder="AD SOYAD" className="h-12 rounded-xl border-slate-100 bg-slate-50 focus:bg-white transition-all" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">KART NUMARASI</label>
                <Input placeholder="0000 0000 0000 0000" className="h-12 rounded-xl border-slate-100 bg-slate-50 focus:bg-white transition-all font-mono" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">S.K.T</label>
                  <Input placeholder="AA/YY" className="h-12 rounded-xl border-slate-100 bg-slate-50 focus:bg-white transition-all font-mono" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">CVV</label>
                  <Input placeholder="000" className="h-12 rounded-xl border-slate-100 bg-slate-50 focus:bg-white transition-all font-mono" />
                </div>
              </div>

              <div className="pt-4">
                <Button 
                  className="w-full h-14 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold gap-2"
                  onClick={() => {
                    toast.success('Ödeme işlemi başlatılıyor (İş Bankası Sanal POS)');
                    setTimeout(() => setIsPaymentModalOpen(false), 2000);
                  }}
                >
                  GÜVENLİ ÖDEME YAP <ChevronRight className="h-4 w-4" />
                </Button>
                <p className="text-center text-[10px] text-slate-400 mt-4 font-medium uppercase tracking-wider">
                  256-BIT SSL İLE GÜVENLİ ÖDEME ALTYAPISI
                </p>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
