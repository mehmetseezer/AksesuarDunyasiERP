import { Search, Camera, Package, Smartphone, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Money } from '@/components/ui/money';
import { PaginationBar } from '@/components/ui/pagination';
import { cn } from '@/lib/utils';
import { BulkProduct, SingleDevice } from '@/lib/types';
import React from 'react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface ProductCatalogProps {
  search: string;
  setSearch: (val: string) => void;
  productView: 'bulk' | 'single';
  setProductView: (val: 'bulk' | 'single') => void;
  isLoading: boolean;
  bulkProducts: BulkProduct[];
  bulkMeta: any;
  bulkPage: number;
  goBulkToPage: (page: number) => void;
  singleDevices: SingleDevice[];
  singleMeta: any;
  singlePage: number;
  goSingleToPage: (page: number) => void;
  onAddBulk: (p: BulkProduct) => void;
  onAddSingle: (p: SingleDevice) => void;
  onSearchKeyDown: (e: React.KeyboardEvent) => void;
  onOpenScanner: () => void;
  cartItems: any[];
}

const CatalogItem = React.memo(({ 
  type, 
  product, 
  onAdd, 
  disabled 
}: { 
  type: 'bulk' | 'single', 
  product: any, 
  onAdd: (p: any) => void,
  disabled?: boolean
}) => {
  if (type === 'bulk') {
    const p = product as BulkProduct;
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={() => onAdd(p)}
              disabled={disabled || p.quantity === 0}
              className="group relative flex flex-col gap-2 rounded-xl border border-border/60 bg-white p-4 text-left transition-all hover:border-primary/40 disabled:opacity-50 disabled:cursor-not-allowed w-full font-sans"
            >
              <div className="flex items-start justify-between w-full">
                <span className="text-[10px] font-semibold uppercase  text-muted-foreground/60">{p.category ?? 'Ürün'}</span>
                <Badge variant="secondary" className={cn("text-[10px] font-bold", p.quantity < 5 ? "bg-amber-100 text-amber-700 border-amber-200" : "bg-muted text-muted-foreground")}>
                  Stok: {p.quantity}
                </Badge>
              </div>
              <p className="font-semibold text-foreground text-sm leading-tight group-hover:text-primary transition-colors truncate w-full">{p.brand} {p.model}</p>
              <div className="mt-auto pt-2 border-t border-border/30 flex items-baseline justify-between w-full">
                 <Money amount={p.selling_price} valueClassName="text-lg font-semibold text-primary" />
                 <p className="text-[10px] font-bold text-muted-foreground">Mly: <Money amount={p.purchase_price} /></p>
              </div>
            </button>
          </TooltipTrigger>
          <TooltipContent side="top" className="p-4 bg-white border border-slate-200/80 text-slate-800 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] w-64 space-y-2.5 z-50 [&>svg]:fill-white [&>svg]:bg-white ring-1 ring-black/5">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-primary uppercase tracking-wider">{p.category || 'Toptan Ürün'}</span>
              <h4 className="font-bold text-sm leading-tight text-slate-900">{p.brand} {p.model}</h4>
            </div>
            <div className="border-t border-slate-100 pt-2.5 space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between"><span>Barkod / SKU:</span><span className="font-mono font-bold text-slate-700">{p.barcode || 'Yok'}</span></div>
              <div className="flex justify-between"><span>Maliyet Fiyatı:</span><span className="font-bold text-emerald-600"><Money amount={p.purchase_price} /></span></div>
              <div className="flex justify-between"><span>Satış Fiyatı:</span><span className="font-bold text-primary"><Money amount={p.selling_price} /></span></div>
              <div className="flex justify-between"><span>Mevcut Stok:</span><span className="font-bold text-slate-900">{p.quantity} Adet</span></div>
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  } else {
    const p = product as SingleDevice;
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={() => onAdd(p)}
              disabled={disabled}
              className="group relative flex flex-col gap-2 rounded-xl border border-border/60 bg-white p-4 text-left transition-all hover:border-warning/40 disabled:opacity-50 disabled:cursor-not-allowed w-full font-sans"
            >
              <div className="flex items-start justify-between w-full">
                <span className="text-[10px] font-semibold uppercase  text-muted-foreground/60">Tekil Cihaz</span>
                {p.battery_health && (
                  <Badge variant="secondary" className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border-emerald-100">
                    🔋 {p.battery_health}%
                  </Badge>
                )}
              </div>
              <p className="font-semibold text-foreground text-sm leading-tight group-hover:text-warning transition-colors truncate w-full">{p.name}</p>
              <p className="text-[10px] font-mono text-muted-foreground bg-muted/50 px-1.5 py-0.5 rounded w-fit">IMEI: {p.imei || '—'}</p>
              <div className="mt-auto pt-2 border-t border-border/30 flex items-baseline justify-between w-full">
                 <Money amount={p.purchase_price} valueClassName="text-sm font-semibold text-muted-foreground" />
                 <span className="text-[10px] font-bold text-warning uppercase">Seç</span>
              </div>
            </button>
          </TooltipTrigger>
          <TooltipContent side="top" className="p-4 bg-white border border-slate-200/80 text-slate-800 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] w-64 space-y-2.5 z-50 [&>svg]:fill-white [&>svg]:bg-white ring-1 ring-black/5">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-warning uppercase tracking-wider">Tekil Cihaz</span>
              <h4 className="font-bold text-sm leading-tight text-slate-900">{p.name}</h4>
            </div>
            <div className="border-t border-slate-100 pt-2.5 space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between"><span>IMEI / Seri No:</span><span className="font-mono font-bold text-slate-700">{p.imei || 'Yok'}</span></div>
              <div className="flex justify-between"><span>Hafıza:</span><span className="font-bold text-slate-900">{p.capacity || 'Belirtilmemiş'}</span></div>
              <div className="flex justify-between"><span>Pil Sağlığı:</span><span className="font-bold text-emerald-600">{p.battery_health ? `%${p.battery_health}` : 'Belirtilmemiş'}</span></div>
              <div className="flex justify-between"><span>Garanti:</span><span className="font-bold text-slate-900">{p.warranty || 'Yok'}</span></div>
              <div className="flex justify-between"><span>Kozmetik:</span><span className="font-bold text-warning">{p.device_condition === 'NEW' ? 'Sıfır' : p.device_condition === 'USED' ? 'İkinci El' : p.device_condition === 'DISPLAY' ? 'Teşhir' : 'Bilinmiyor'}</span></div>
              {p.condition_note && (
                <div className="bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-slate-600 italic mt-2.5 leading-normal">
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider not-italic">Durum Notu:</p>
                  <p className="text-[11px] text-slate-700 mt-0.5">{p.condition_note}</p>
                </div>
              )}
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }
});

CatalogItem.displayName = 'CatalogItem';

export function ProductCatalog({
  search,
  setSearch,
  productView,
  setProductView,
  isLoading,
  bulkProducts,
  bulkMeta,
  bulkPage,
  goBulkToPage,
  singleDevices,
  singleMeta,
  singlePage,
  goSingleToPage,
  onAddBulk,
  onAddSingle,
  onSearchKeyDown,
  onOpenScanner,
  cartItems
}: ProductCatalogProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 group">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input
            placeholder="Ürün ara (marka, model, barkod, IMEI)..."
            className="pl-11 pr-12 h-12 rounded-xl border-border/60 bg-white shadow-sm focus:ring-primary/20 transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={onSearchKeyDown}
          />
          <Button
            size="icon"
            variant="ghost"
            className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all"
            onClick={onOpenScanner}
          >
            <Camera className="h-5 w-5" />
          </Button>
        </div>
        <div className="flex p-1 bg-muted/30 rounded-xl border border-border/40 h-12 w-full sm:w-auto shrink-0">
          <button
            onClick={() => setProductView('bulk')}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 px-6 py-2 text-[11px] font-semibold uppercase  transition-all rounded-xl', 
              productView === 'bulk' ? 'bg-white text-primary shadow-sm border border-border/50' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Package className="h-4 w-4" />Toptan
          </button>
          <button
            onClick={() => setProductView('single')}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 px-6 py-2 text-[11px] font-semibold uppercase  transition-all rounded-xl', 
              productView === 'single' ? 'bg-white text-warning shadow-sm border border-border/50' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Smartphone className="h-4 w-4" />Tekil
          </button>
        </div>
      </div>

      <div className="min-h-[500px] flex flex-col">
        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 gap-4 opacity-40">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-xs font-bold uppercase ">Katalog Yükleniyor...</p>
          </div>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {productView === 'bulk' ? (
                bulkProducts.map((p) => (
                  <CatalogItem 
                    key={p.id} 
                    type="bulk" 
                    product={p} 
                    onAdd={onAddBulk} 
                    disabled={cartItems.some(i => i.type === 'bulk' && i.product.id === p.id && i.quantity >= p.quantity)}
                  />
                ))
              ) : (
                singleDevices.map((p) => (
                  <CatalogItem 
                    key={p.id} 
                    type="single" 
                    product={p} 
                    onAdd={onAddSingle} 
                    disabled={cartItems.some(i => i.type === 'single' && i.product.id === p.id)}
                  />
                ))
              )}
              
              {((productView === 'bulk' && bulkProducts.length === 0) || (productView === 'single' && singleDevices.length === 0)) && (
                <div className="col-span-full py-24 text-center">
                   <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-muted/30 mb-4">
                      <Search className="h-8 w-8 text-muted-foreground/30" />
                   </div>
                   <p className="text-sm font-bold text-muted-foreground uppercase ">Aramanızla eşleşen ürün bulunamadı</p>
                </div>
              )}
            </div>
            
            <div className="mt-auto pt-6 border-t border-border/40">
              <PaginationBar
                page={productView === 'bulk' ? bulkPage : singlePage}
                totalPages={productView === 'bulk' ? bulkMeta.totalPages : singleMeta.totalPages}
                onPageChange={productView === 'bulk' ? goBulkToPage : goSingleToPage}
                compact
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
