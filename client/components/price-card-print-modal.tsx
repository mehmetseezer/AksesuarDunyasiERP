'use client';

import React, { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Printer, Smartphone, Battery, Box, ShieldCheck, Palette } from 'lucide-react';
import { Money } from './ui/money';
import { SingleDevice } from '@/lib/types';
import { cn } from '@/lib/utils';

interface PriceCardPrintModalProps {
  open: boolean;
  onClose: () => void;
  device: SingleDevice | null;
}

export function PriceCardPrintModal({ open, onClose, device }: PriceCardPrintModalProps) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Fiyat_Karti_${device?.name}`,
  });

  if (!device) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Printer className="h-5 w-5" />
            Fiyat Kartı Yazdır
          </DialogTitle>
          <DialogDescription className="sr-only">Ürün fiyat kartını özelleştirin ve yazdırın.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-6 py-4">
          {/* Preview Area */}
          <div className="border rounded-xl p-8 bg-white shadow-lg overflow-hidden w-full max-w-[400px]">
            <div ref={printRef} className="price-card-print text-slate-900 bg-white font-sans p-6 border-4 border-slate-900 rounded-lg h-[550px] flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start border-b-2 border-slate-200 pb-4 mb-6">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">AKSESUAR DÜNYASI</span>
                    <h2 className="text-2xl font-black text-slate-900 leading-tight uppercase">{device.name}</h2>
                  </div>
                  {device.device_condition === 'NEW' && (
                    <span className="bg-slate-900 text-white text-[10px] font-bold px-2 py-1 rounded uppercase">SIFIR</span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                  {device.capacity && (
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                        <Smartphone className="h-4 w-4" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] font-bold text-slate-400 uppercase">Hafıza</span>
                        <span className="text-sm font-bold text-slate-700">{device.capacity}</span>
                      </div>
                    </div>
                  )}
                  {device.color && (
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                        <Palette className="h-4 w-4" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] font-bold text-slate-400 uppercase">Renk</span>
                        <span className="text-sm font-bold text-slate-700">{device.color}</span>
                      </div>
                    </div>
                  )}
                  {device.battery_health && (
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                        <Battery className="h-4 w-4" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] font-bold text-slate-400 uppercase">Pil Sağlığı</span>
                        <span className="text-base font-extrabold text-slate-900">%{device.battery_health}</span>
                      </div>
                    </div>
                  )}
                  {device.warranty && (
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                        <ShieldCheck className="h-4 w-4" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] font-bold text-slate-400 uppercase">Garanti</span>
                        <span className="text-sm font-bold text-slate-700">{device.warranty}</span>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
                      <Box className="h-4 w-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[9px] font-bold text-slate-400 uppercase">Kutu</span>
                      <span className="text-sm font-bold text-slate-700">{device.has_box ? 'Mevcut' : 'Yok'}</span>
                    </div>
                  </div>
                </div>

                {device.description && (
                    <div className="mt-8 pt-4 border-t border-slate-100">
                         <span className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Açıklama</span>
                         <p className="text-[11px] text-slate-600 leading-relaxed italic">{device.description}</p>
                    </div>
                )}
              </div>

              <div className="bg-slate-900 text-white rounded-xl p-6 mt-6 flex flex-col items-center">
                <span className="text-[10px] font-bold opacity-60 uppercase tracking-widest mb-1">PEŞİN FİYATI</span>
                <div className="text-4xl font-black tabular-nums">
                    <Money amount={device.selling_price || 0} />
                </div>
              </div>
            </div>
          </div>

          <p className="text-xs text-muted-foreground text-center px-8">
            Bu kart A5 veya A6 boyutunda bir kağıda yazdırılmak üzere tasarlanmıştır. 
            Yazdırma ayarlarından kağıt boyutunu seçebilirsiniz.
          </p>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            İptal
          </Button>
          <Button onClick={() => handlePrint()} className="gap-2">
            <Printer className="h-4 w-4" />
            Yazdır
          </Button>
        </DialogFooter>
      </DialogContent>

      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .price-card-print, .price-card-print * {
            visibility: visible;
          }
          .price-card-print {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            border: none;
            padding: 0;
          }
        }
      `}</style>
    </Dialog>
  );
}
