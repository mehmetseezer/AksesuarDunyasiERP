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
  paidAmount: string;
  setPaidAmount: (val: string) => void;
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
  paymentCurrency: 'TL' | 'USD';
  setPaymentCurrency: (val: 'TL' | 'USD') => void;
}

export function CartSidebar({
  cart,
  total,
  paidAmount,
  setPaidAmount,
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
  paymentCurrency,
  setPaymentCurrency,
}: CartSidebarProps) {
  const paid = parseFloat(paidAmount) || 0;
  const remaining = total - paid;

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
                    <div className="flex items-center gap-2 mt-2">
                      {item.type === 'bulk' && (
                        <div className="flex items-center gap-1 bg-white border rounded-lg p-0.5 shadow-sm">
                          <button 
                            onClick={() => onUpdateQty(idx, -1)} 
                            className="h-6 w-6 rounded-md hover:bg-muted flex items-center justify-center transition-colors"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-xs font-bold w-6 text-center">{item.quantity}</span>
                          <button 
                            onClick={() => onUpdateQty(idx, 1)} 
                            className="h-6 w-6 rounded-md hover:bg-muted flex items-center justify-center transition-colors"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                      <div className="relative flex-1 max-w-[100px]">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground font-bold">₺</span>
                        <Input
                          type="number"
                          value={item.unit_price}
                          onChange={(e) => onUpdatePrice(idx, e.target.value)}
                          className="h-7 pl-5 pr-1 text-xs font-bold bg-white"
                        />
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
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Alınan Ödeme ({paymentCurrency})</Label>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 bg-muted p-0.5 rounded-lg mr-2">
                    <Button variant="ghost" size="sm" className={cn("h-5 text-[9px] px-1.5 font-bold", paymentCurrency === 'TL' ? "bg-white shadow-sm" : "text-muted-foreground")} onClick={() => setPaymentCurrency('TL')}>TL</Button>
                    <Button variant="ghost" size="sm" className={cn("h-5 text-[9px] px-1.5 font-bold", paymentCurrency === 'USD' ? "bg-white shadow-sm" : "text-muted-foreground")} onClick={() => setPaymentCurrency('USD')}>USD</Button>
                  </div>
                  <Button variant="link" size="sm" className="h-auto text-[10px] font-bold p-0 text-primary" onClick={() => setPaidAmount(total.toFixed(2))}>TAMAMINI ÖDE</Button>
                </div>
              </div>
              <div className="relative">
                <Input
                  type="number"
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                  className="h-12 text-right font-mono text-lg font-semibold border-2 focus:border-primary/50 transition-all rounded-xl pr-10"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">{paymentCurrency === 'TL' ? '₺' : '$'}</span>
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

          {paid > 0 && (
            <div className={cn(
              'flex justify-between items-center text-sm font-semibold rounded-xl p-3 border ', 
              remaining > 0 ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-emerald-50 border-emerald-200 text-emerald-700'
            )}>
              <span className="text-[10px] uppercase ">{remaining > 0 ? 'Kalan Borç' : 'Para Üstü'}</span>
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
            className="w-full h-14 text-base font-semibold shadow-primary/20 rounded-xl transition-all"
            size="lg"
            onClick={onSubmit}
            disabled={isSubmitting || cart.length === 0}
          >
            {isSubmitting ? (
              <Loader2 className="h-6 w-6 animate-spin" />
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
