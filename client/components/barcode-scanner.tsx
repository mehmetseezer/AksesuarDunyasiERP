'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner, Html5Qrcode } from 'html5-qrcode';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Camera, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface BarcodeScannerProps {
  open: boolean;
  onClose: () => void;
  onScan: (barcode: string) => void;
}

export function BarcodeScanner({ open, onClose, onScan }: BarcodeScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    if (open) {
      setIsInitializing(true);
      
      // Delay to ensure Dialog content is mounted in DOM
      const timer = setTimeout(async () => {
        const element = document.getElementById('qr-reader');
        if (!element) {
          console.error('qr-reader element not found even after delay');
          return;
        }

        const scanner = new Html5Qrcode('qr-reader');
        scannerRef.current = scanner;

        try {
          await scanner.start(
            { facingMode: 'environment' },
            {
              fps: 10,
              qrbox: { width: 250, height: 150 },
            },
            (decodedText) => {
              onScan(decodedText);
              stopScanner();
              onClose();
            },
            undefined
          );
          setIsInitializing(false);
        } catch (err) {
          console.error('Camera start error:', err);
          toast.error('Kamera başlatılamadı. Lütfen izinleri kontrol edin.');
          onClose();
        }
      }, 300); // 300ms delay for dialog animation

      return () => clearTimeout(timer);
    }

    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        stopScanner();
      }
    };
  }, [open]);

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
      } catch (err) {
        console.error('Camera stop error:', err);
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[450px] p-0 overflow-hidden bg-black border-none">
        <DialogHeader className="p-4 bg-background border-b border-border absolute top-0 left-0 right-0 z-50">
          <DialogTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-primary" />
            Barkod Tara
          </DialogTitle>
        </DialogHeader>

        <div className="relative aspect-square sm:aspect-video mt-14 flex items-center justify-center bg-black">
          {isInitializing && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white/50 z-10">
              <Loader2 className="h-8 w-8 animate-spin" />
              <p className="text-xs">Kamera hazırlanıyor...</p>
            </div>
          )}
          <div id="qr-reader" className="w-full h-full" />
          
          {/* Scanning Overlay */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[250px] h-[150px] border-2 border-primary/50 rounded-lg shadow-[0_0_0_1000px_rgba(0,0,0,0.5)]">
               <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-primary rounded-tl-sm" />
               <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-primary rounded-tr-sm" />
               <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-primary rounded-bl-sm" />
               <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-primary rounded-br-sm" />
               
               {/* Scanning Line Animation */}
               <div className="absolute left-0 right-0 h-0.5 bg-primary/80 animate-[scan_2s_infinite]" style={{ top: '0%' }} />
            </div>
          </div>
        </div>

        <div className="p-4 bg-background border-t border-border flex justify-center">
          <Button variant="outline" onClick={onClose} className="gap-2">
            <X className="h-4 w-4" />
            İptal
          </Button>
        </div>
      </DialogContent>
      <style jsx global>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        #qr-reader video {
          width: 100% !important;
          height: 100% !important;
          object-fit: cover !important;
        }
        #qr-reader__dashboard {
          display: none !important;
        }
        #qr-reader {
          border: none !important;
        }
      `}</style>
    </Dialog>
  );
}
