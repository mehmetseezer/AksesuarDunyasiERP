'use client';

import React, { useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { BarcodeLabel } from './barcode-label';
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
import { Printer, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface BarcodePrintModalProps {
  open: boolean;
  onClose: () => void;
  product: {
    brand: string;
    model: string;
    barcode: string;
    selling_price?: number | string;
    quantity?: number;
    specs?: string;
    condition?: string;
    batteryHealth?: number | string;
    imei?: string;
    capacity?: string;
    warranty?: string;
  } | null;
}

export function BarcodePrintModal({ open, onClose, product }: BarcodePrintModalProps) {
  const { user } = useAuth();
  const printRef = useRef<HTMLDivElement>(null);
  const [printQuantity, setPrintQuantity] = useState(1);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Barcode_${product?.barcode}`,
  });

  if (!product) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Printer className="h-5 w-5" />
            Barkod Yazdır
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center gap-6 py-4">
          {/* Preview Area */}
          <div className="border rounded-lg p-4 bg-muted/30 shadow-inner overflow-hidden">
            <div className="bg-white">
              <BarcodeLabel
                ref={printRef}
                companyName={user?.company_name || 'Nexus POS'}
                brand={product.brand}
                model={product.model}
                barcode={product.barcode}
                price={product.selling_price}
                specs={product.specs}
                condition={product.condition}
                batteryHealth={product.batteryHealth}
                imei={product.imei}
                capacity={product.capacity}
                warranty={product.warranty}
              />
            </div>
          </div>

          <div className="grid w-full gap-2 px-4">
            <Label htmlFor="qty">Yazdırılacak Adet</Label>
            <Input
              id="qty"
              type="number"
              min={1}
              value={printQuantity}
              onChange={(e) => setPrintQuantity(parseInt(e.target.value) || 1)}
              className="w-full"
            />
          </div>

          {/* Hidden containers for multiple prints if quantity > 1 */}
          <div className="hidden">
            <div ref={printRef} className="print-only">
              {Array.from({ length: printQuantity }).map((_, i) => (
                <div key={i} className={i > 0 ? "page-break-before: always" : ""}>
                  <BarcodeLabel
                    companyName={user?.company_name || 'Nexus POS'}
                    brand={product.brand}
                    model={product.model}
                    barcode={product.barcode}
                    price={product.selling_price}
                    specs={product.specs}
                    condition={product.condition}
                    batteryHealth={product.batteryHealth}
                    imei={product.imei}
                    capacity={product.capacity}
                    warranty={product.warranty}
                  />
                </div>
              ))}
            </div>
          </div>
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
    </Dialog>
  );
}
