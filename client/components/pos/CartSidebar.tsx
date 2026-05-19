import { ShoppingCart, Minus, Plus, X, User, UserPlus, CreditCard, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Money } from '@/components/ui/money';
import { cn } from '@/lib/utils';
import { CartItem, CartItemNew, CartItemUsed } from '@/hooks/useCart';
import { Customer, Employee } from '@/lib/types';
import { CustomerSearchInline } from '@/components/customer-search-inline';

interface CartSidebarProps {
  cart: CartItem[];
  total: number;
  cashAmount: string;
  setCashAmount: (val: string) => void;
  cardAmount: string;
  setCardAmount: (val: string) => void;
  customer: Customer | null;
  setCustomer: (val: Customer | null) => void;
  employees: Employee[];
  selectedEmployeeId: string;
  setSelectedEmployeeId: (val: string) => void;
  description: string;
  setDescription: (val: string) => void;
  isSubmitting: boolean;
  onSubmit: () => void;
  onRemoveItem: (idx: number) => void;
  onUpdateQty: (idx: number, delta: number) => void;
  onUpdatePrice: (idx: number, val: string) => void;
  shouldPrintReceipt: boolean;
  setShouldPrintReceipt: (val: boolean) => void;
}

export function CartSidebar({
  cart,
  total,
  cashAmount,
  setCashAmount,
  cardAmount,
  setCardAmount,
  customer,
  setCustomer,
  employees,
  selectedEmployeeId,
  setSelectedEmployeeId,
  description,
  setDescription,
  isSubmitting,
  onSubmit,
  onRemoveItem,
  onUpdateQty,
  onUpdatePrice,
  shouldPrintReceipt,
  setShouldPrintReceipt,
}: CartSidebarProps) {
  const parsedCash = parseFloat(cashAmount) || 0;
  const parsedCard = parseFloat(cardAmount) || 0;
  const paid = parsedCash + parsedCard;
  const remaining = total - paid;
  const isOverpaid = paid > total;

  return (
    <div className="flex flex-col gap-3">
      <Card className="border-border/60 shadow-sm overflow-hidden">
        <CardHeader className="pb-3 border-b border-border/60 bg-muted/5">
          <CardTitle className="flex items-center gap-2 text-base">
            <ShoppingCart className="h-4 w-4 text-primary" />
            Sepet
            {cart.length > 0 && (
              <Badge className="ml-auto bg-primary/10 text-primary border-primary/20">{cart.length}</Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {cart.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
               <ShoppingCart className="h-8 w-8 opacity-20" />
               <p>Henüz ürün eklenmedi</p>
            </div>
          ) : (
            <div className="divide-y divide-border/40 max-h-[400px] overflow-y-auto scrollbar-hide">
              {cart.map((item, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3 transition-colors hover:bg-muted/30">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate text-foreground">
                      {item.type === 'bulk'
                        ? `${item.product.brand} ${item.product.model}`
                        : item.product.name}
                    </p>
                    {item.type === 'single' && item.product.imei && (
                      <p className="text-[10px] text-muted-foreground font-mono bg-muted px-1.5 py-0.5 rounded w-fit mt-1">
                        {item.product.imei}
                      </p>
                    )}
                    <div className="flex items-center gap-4 mt-2.5">
                      {item.type === 'bulk' && (
                        <div className="flex flex-col gap-1">
                          <span className="text-[9px] font-black uppercase text-muted-foreground tracking-wider">Adet</span>
                          <div className="flex items-center gap-1 bg-white border rounded-lg p-0.5 shadow-sm h-8">
                            <button 
                              onClick={() => onUpdateQty(idx, -1)} 
                              className="h-6 w-6 rounded-md hover:bg-muted flex items-center justify-center transition-colors"
                              type="button"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="text-xs font-bold w-6 text-center">{item.quantity}</span>
                            <button 
                              onClick={() => onUpdateQty(idx, 1)} 
                              className="h-6 w-6 rounded-md hover:bg-muted flex items-center justify-center transition-colors"
                              type="button"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      )}
                      <div className="flex flex-col gap-1">
                        <span className="text-[9px] font-black uppercase text-muted-foreground tracking-wider">Birim Fiyatı</span>
                        <div className="relative w-[110px]">
                          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-bold">₺</span>
                          <Input
                            type="number"
                            value={item.unit_price}
                            onChange={(e) => onUpdatePrice(idx, e.target.value)}
                            className="h-8 pl-5 pr-2 text-xs font-black bg-white rounded-lg border-slate-200"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0 flex flex-col items-end gap-1">
                    <p className="text-sm font-semibold text-primary">
                      <Money amount={item.unit_price * item.quantity} />
                    </p>
                    <button 
                      onClick={() => onRemoveItem(idx)} 
                      className="p-1 rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-border/60 shadow-sm overflow-visible relative z-30">
        <CardContent className="p-3">
          <CustomerSearchInline 
            selectedCustomer={customer} 
            onSelect={setCustomer} 
          />
        </CardContent>
      </Card>

      <Card className="border-border/60 shadow-sm bg-white/50 ">
        <CardContent className="p-4 flex flex-col gap-4">
          <div className="flex justify-between items-baseline border-b border-border/40 pb-3">
            <span className="text-xs font-bold text-muted-foreground uppercase ">Genel Toplam</span>
            <span className="font-semibold text-2xl text-foreground er"><Money amount={total} /></span>
          </div>

          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Alınan Ödeme (TL)</Label>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label className="text-[10px] font-bold uppercase text-muted-foreground">Nakit Tutar</Label>
                    <Button variant="link" size="sm" className="h-auto text-[9px] font-bold p-0 text-primary" onClick={() => { setCashAmount(total.toFixed(2)); setCardAmount(''); }} type="button">TAMAMI</Button>
                  </div>
                  <div className="relative">
                    <Input
                      type="number"
                      value={cashAmount}
                      onChange={(e) => setCashAmount(e.target.value)}
                      className="h-10 text-right font-mono text-sm font-semibold border focus:border-primary/50 transition-all rounded-xl pr-8"
                      placeholder="0.00"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground font-bold text-xs">₺</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label className="text-[10px] font-bold uppercase text-muted-foreground">Kredi Kartı</Label>
                    <Button variant="link" size="sm" className="h-auto text-[9px] font-bold p-0 text-primary" onClick={() => { setCardAmount(total.toFixed(2)); setCashAmount(''); }} type="button">TAMAMI</Button>
                  </div>
                  <div className="relative">
                    <Input
                      type="number"
                      value={cardAmount}
                      onChange={(e) => setCardAmount(e.target.value)}
                      className="h-10 text-right font-mono text-sm font-semibold border focus:border-primary/50 transition-all rounded-xl pr-8"
                      placeholder="0.00"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground font-bold text-xs">₺</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Personel</Label>
                <Select value={selectedEmployeeId} onValueChange={setSelectedEmployeeId}>
                  <SelectTrigger className="h-9 text-xs font-bold rounded-lg"><SelectValue placeholder="Personel" /></SelectTrigger>
                  <SelectContent>
                    {employees.map(e => <SelectItem key={e.id} value={String(e.id)} className="text-xs font-medium">{e.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                 <Label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">İşlem Notu</Label>
                 <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Not..."
                    className="flex h-9 w-full rounded-lg border border-input bg-white px-3 py-1.5 text-xs font-medium ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all resize-none"
                  />
              </div>
            </div>
          </div>

          {isOverpaid && (
            <div className="flex flex-col gap-1 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-3">
              <span className="text-[10px] font-black uppercase tracking-wider">Hata: Fazla Ödeme Girişi</span>
              <span className="text-xs font-bold leading-normal">
                Alınan ödeme tutarı (<span className="font-mono">{paid.toFixed(2)} ₺</span>), genel toplam tutarından (<span className="font-mono">{total.toFixed(2)} ₺</span>) daha büyük olamaz. Lütfen ödeme tutarını düzeltin.
              </span>
            </div>
          )}

          {!isOverpaid && paid > 0 && (
            <div className={cn(
              'flex justify-between items-center text-sm font-semibold rounded-xl p-3 border ', 
              remaining > 0 ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-emerald-50 border-emerald-200 text-emerald-700'
            )}>
              <span className="text-[10px] uppercase ">{remaining > 0 ? 'Kalan Borç' : 'Tamamen Ödendi'}</span>
              <span className="text-lg tabular-nums "><Money amount={Math.abs(remaining)} /></span>
            </div>
          )}

          <div className="flex items-center gap-2 px-1">
            <input 
              type="checkbox" 
              id="print-receipt" 
              checked={shouldPrintReceipt}
              onChange={(e) => setShouldPrintReceipt(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer"
            />
            <label htmlFor="print-receipt" className="text-xs font-bold text-muted-foreground cursor-pointer select-none">
              İŞLEM SONRASI FİŞ BASTIR
            </label>
          </div>

          <Button
            className={cn(
              "w-full h-14 text-base font-semibold rounded-xl transition-all shadow-lg",
              isOverpaid 
                ? "bg-rose-600 hover:bg-rose-700 text-white shadow-rose-200" 
                : "shadow-primary/20"
            )}
            size="lg"
            onClick={onSubmit}
            disabled={isSubmitting || cart.length === 0 || isOverpaid}
          >
            {isSubmitting ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : isOverpaid ? (
              <div className="flex items-center gap-2">
                Hatalı Ödeme Tutarı
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <CreditCard className="h-6 w-6" /> 
                İŞLEMİ ONAYLA
              </div>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
