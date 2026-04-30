'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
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
  const containerRef = useRef<HTMLDivElement>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setIsInitializing(true);
      setError(null);

      const initScanner = async () => {
        // Wait for a few frames to ensure DOM is ready
        await new Promise(resolve => setTimeout(resolve, 400));

        if (!containerRef.current) {
          console.error('Scanner container not found');
          return;
        }

        try {
          const scanner = new Html5Qrcode('qr-reader');
          scannerRef.current = scanner;

          await scanner.start(
            { facingMode: 'environment' },
            {
              fps: 15,
              qrbox: { width: 250, height: 150 },
              aspectRatio: 1.0,
            },
            (decodedText) => {
              onScan(decodedText);
              stopScanner();
              onClose();
            },
            () => {} // silent feedback for scanning
          );
          setIsInitializing(false);
        } catch (err: any) {
          console.error('Camera start error:', err);
          let msg = 'Kamera başlatılamadı.';
          if (err?.message?.includes('Permission denied')) msg = 'Kamera izni reddedildi.';
          if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost') {
            msg = 'iPhone tarayıcıları HTTPS olmadan kameraya izin vermez.';
          }
          setError(msg);
          setIsInitializing(false);
        }
      };

      initScanner();
    }

    return () => {
      stopScanner();
    };
  }, [open]);

  const stopScanner = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.stop();
        scannerRef.current = null;
      } catch (err) {
        console.error('Camera stop error:', err);
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[450px] p-0 overflow-hidden border-none shadow-2xl">
        <DialogHeader className="p-4 bg-background border-b border-border absolute top-0 left-0 right-0 z-50">
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <Camera className="h-5 w-5 text-primary" />
            Barkod Tara
          </DialogTitle>
        </DialogHeader>

        <div className="relative aspect-square sm:aspect-video mt-14 flex items-center justify-center bg-muted/30 min-h-[300px]">
          {isInitializing && !error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-muted-foreground z-20 bg-background/80 backdrop-blur-sm">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-xs font-medium">Kamera hazırlanıyor...</p>
            </div>
          )}

          {error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center z-30 bg-background/95 backdrop-blur-md">
              <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center mb-2">
                <Camera className="h-6 w-6 text-destructive" />
              </div>
              <p className="text-sm text-foreground font-semibold leading-relaxed max-w-[280px] break-words">
                {error}
              </p>
              <Button variant="outline" size="sm" onClick={() => window.location.reload()} className="mt-2 border-primary/20 hover:bg-primary/5">
                Sayfayı Yenile
              </Button>
            </div>
          )}

          <div id="qr-reader" ref={containerRef} className="w-full h-full overflow-hidden" />
          
          {!isInitializing && !error && (
            <div className="absolute inset-0 pointer-events-none z-10">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[250px] h-[150px] border-2 border-primary/50 rounded-lg shadow-[0_0_0_1000px_rgba(255,255,255,0.4)] dark:shadow-[0_0_0_1000px_rgba(0,0,0,0.6)]">
                 <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-primary rounded-tl-sm" />
                 <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-primary rounded-tr-sm" />
                 <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-primary rounded-bl-sm" />
                 <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-primary rounded-br-sm" />
                 <div className="absolute left-0 right-0 h-0.5 bg-primary/80 animate-[scan_2s_infinite]" style={{ top: '0%' }} />
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-background border-t border-border flex justify-center">
          <Button variant="secondary" onClick={onClose} className="gap-2 px-8">
            <X className="h-4 w-4" />
            Kapat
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
          border-radius: 0px;
        }
        #qr-reader__dashboard {
          display: none !important;
        }
        #qr-reader {
          border: none !important;
          background: transparent !important;
        }
      `}</style>
    </Dialog>
  );
}
