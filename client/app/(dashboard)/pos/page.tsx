'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Money } from '@/components/ui/money';
import {
  ShoppingCart,
  ArrowDownCircle,
  ArrowRightLeft,
  Search,
  Plus,
  Minus,
  X,
  CheckCircle2,
  User,
  UserPlus,
  Package,
  Smartphone,
  ChevronRight,
  Loader2,
  AlertCircle,
  BadgeCheck,
  CreditCard,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { PaginationBar } from '@/components/ui/pagination';
import { useRole } from '@/hooks/useRole';
import { usePagination } from '@/hooks/usePagination';
import { useDebounce } from '@/hooks/useDebounce';
import api from '@/lib/axios';
import { useSettings } from '@/contexts/SettingsContext';
import { validatePhone } from '@/lib/validation';
import { BulkProduct, SingleDevice, Customer, Supplier, Employee, ReturnItem, DeviceCondition } from '@/lib/types';
import { BarcodePrintModal } from '@/components/barcode-print-modal';
import { BarcodeScanner } from '@/components/barcode-scanner';
import { Camera } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────
type Tab = 'sale' | 'purchase' | 'trade';

interface CartItemNew {
  type: 'bulk';
  product: BulkProduct;
  quantity: number;
  unit_price: number;
}
interface CartItemUsed {
  type: 'single';
  product: SingleDevice;
  quantity: 1;
  unit_price: number;
}
type CartItem = CartItemNew | CartItemUsed;

interface TradeInItem {
  imei: string;
  name: string;
  unit_cost: number;
  condition_note?: string;
}
interface TradeSaleItem {
  product: BulkProduct | SingleDevice;
  type: 'bulk' | 'single';
  quantity: number;
  unit_price: number;
}

// ─── Helpers ─────────────────────────────────────────────────


// ─── Page ────────────────────────────────────────────────────
export default function PosPage() {
  const [activeTab, setActiveTab] = useState<Tab>('sale');
  const [pModalOpen, setPModalOpen] = useState(false);
  const [pModalProduct, setPModalProduct] = useState<any>(null);

  // Expose state to tabs
  setPrintModalOpen = setPModalOpen;
  setPrintModalProduct = setPModalProduct;

  const printModalOpen = pModalOpen;
  const printModalProduct = pModalProduct;

  const tabs = [
    { id: 'sale' as Tab, label: 'Satış', icon: ShoppingCart },
    { id: 'purchase' as Tab, label: 'Alım', icon: ArrowDownCircle },
    { id: 'trade' as Tab, label: 'Takas', icon: ArrowRightLeft },
  ];

  return (
    <div className="flex flex-col gap-0 -mt-2">
      {/* Tab Bar */}
      <div className="flex items-center gap-1 border-b border-border/60 pb-0 mb-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all duration-200',
                isActive
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border',
              )}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'sale' && <SaleTab activeTab={activeTab} />}
      {activeTab === 'purchase' && <PurchaseTab />}
      {activeTab === 'trade' && <TradeTab />}

      {/* Global Barcode Print Modal */}
      <BarcodePrintModal
        open={printModalOpen}
        onClose={() => setPrintModalOpen(false)}
        product={printModalProduct}
      />
    </div>
  );
}

// Global state for barcode printing
let setPrintModalOpen: (open: boolean) => void;
let setPrintModalProduct: (p: any) => void;

// ══════════════════════════════════════════════════════════════
//  SALE TAB
// ══════════════════════════════════════════════════════════════
function SaleTab({ activeTab }: { activeTab: Tab }) {
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
  const [paymentCurrency, setPaymentCurrency] = useState<'TL' | 'USD'>('TL');
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [paidAmount, setPaidAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [productView, setProductView] = useState<'bulk' | 'single'>('bulk');
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [showRedirectModal, setShowRedirectModal] = useState(false);
  const [redirectSupplierId, setRedirectSupplierId] = useState<string>('');
  const [redirectAmount, setRedirectAmount] = useState('');
  const [description, setDescription] = useState('');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const barcodeBuffer = useRef<string>('');
  const lastKeyTime = useRef<number>(0);

  const debouncedSearch = useDebounce(search, 400);

  const {
    data: bulkProducts,
    meta: bulkMeta,
    page: bulkPage,
    isLoading: isLoadingBulk,
    goToPage: goBulkToPage,
    refetch: refetchBulk
  } = usePagination<BulkProduct>('/bulk-products', { search: productView === 'bulk' ? debouncedSearch : undefined }, { initialLimit: 12 });

  const {
    data: singleDevices,
    meta: singleMeta,
    page: singlePage,
    isLoading: isLoadingSingle,
    goToPage: goSingleToPage,
    refetch: refetchSingle
  } = usePagination<SingleDevice>('/single-devices', {
    search: productView === 'single' ? debouncedSearch : undefined,
    status: 'IN_STOCK'
  }, { initialLimit: 12 });

  const isLoadingProducts = isLoadingBulk || isLoadingSingle;

  // Toplam tutarı takip etmek için ref
  const prevTotalRef = useRef<number>(0);

  const loadSuppliers = useCallback(async () => {
    try {
      const { data } = await api.get<{ data: import('@/lib/types').Supplier[]; meta: any }>('/suppliers?limit=100');
      setSuppliers(data.data);
    } catch (e: unknown) {
      console.error('Suppliers load error:', e);
    }
  }, []);

  const loadEmployees = useCallback(async () => {
    try {
      const res = await api.get<{ data: import('@/lib/types').Employee[]; meta: any }>('/employees?limit=100');
      setEmployees(res.data.data || []);
      const meRes = await api.get<{ id: number }>('/employees/me');
      setSelectedEmployeeId(String(meRes.data.id));
    } catch (e: unknown) {
      console.error('Employees load error:', e);
    }
  }, []);

  useEffect(() => {
    loadSuppliers();
    loadEmployees();
  }, [loadSuppliers, loadEmployees]);

  // Global Barcode Listener
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      // Ignore if inside an input/textarea (optional, but professional scanners usually don't care)
      // Actually, if we are in an input, the scanner might fill it. 
      // But if we want it to be "God mode", we listen always but ignore if it's slow.

      const currentTime = Date.now();
      const timeDiff = currentTime - lastKeyTime.current;
      lastKeyTime.current = currentTime;

      if (e.key === 'Enter') {
        if (barcodeBuffer.current.length > 2) {
          handleBarcodeScan(barcodeBuffer.current);
          barcodeBuffer.current = '';
        }
      } else if (e.key.length === 1) {
        // If time between keys is > 50ms, it's likely human typing
        if (timeDiff > 50) {
          barcodeBuffer.current = e.key;
        } else {
          barcodeBuffer.current += e.key;
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [activeTab]);

  const handleBarcodeScan = async (code: string) => {
    try {
      // 1. Try to find in Bulk Products
      const bulkRes = await api.get<{ data: BulkProduct[] }>(`/bulk-products?search=${code}&limit=1`);
      if (bulkRes.data.data.length > 0) {
        const prod = bulkRes.data.data[0];
        // Exact match or ID match check?
        // Let's assume the search returns the best match
        addNewToCart(prod);
        toast.success(`${prod.brand} ${prod.model} sepete eklendi`);
        return;
      }

      // 2. Try to find in Single Devices
      const singleRes = await api.get<{ data: SingleDevice[] }>(`/single-devices?search=${code}&limit=1&status=IN_STOCK`);
      if (singleRes.data.data.length > 0) {
        const device = singleRes.data.data[0];
        addUsedToCart(device);
        toast.success(`${device.name} sepete eklendi`);
        return;
      }

      toast.error('Barkod bulunamadı: ' + code);
    } catch (err) {
      toast.error('Barkod okuma hatası');
    }
  };

  const filteredNew = bulkProducts;
  const filteredUsed = singleDevices;

  const addNewToCart = (product: BulkProduct) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.type === 'bulk' && i.product.id === product.id);
      if (existing && existing.type === 'bulk') {
        if (existing.quantity >= product.quantity) return prev;
        return prev.map((i) =>
          i.type === 'bulk' && i.product.id === product.id
            ? { ...i, quantity: i.quantity + 1 }
            : i,
        );
      }
      if (product.quantity === 0) return prev;
      return [...prev, { type: 'bulk', product, quantity: 1, unit_price: Number(product.selling_price) }];
    });
  };

  // Handle barcode/enter key in search
  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (productView === 'bulk' && bulkProducts.length === 1) {
        addNewToCart(bulkProducts[0]);
        setSearch('');
        toast.success('Ürün sepete eklendi');
      } else if (productView === 'single' && singleDevices.length === 1) {
        addUsedToCart(singleDevices[0]);
        setSearch('');
        toast.success('Cihaz sepete eklendi');
      }
    }
  };

  const addUsedToCart = (product: SingleDevice) => {
    if (cart.some((i) => i.type === 'single' && i.product.id === product.id)) return;
    setCart((prev) => [...prev, { type: 'single', product, quantity: 1, unit_price: 0 }]);
  };

  const removeItem = (idx: number) => setCart((prev) => prev.filter((_, i) => i !== idx));

  const updateQty = (idx: number, delta: number) => {
    setCart((prev) =>
      prev.map((item, i) => {
        if (i !== idx || item.type === 'single') return item;
        const newQty = item.quantity + delta;
        if (newQty < 1 || newQty > item.product.quantity) return item;
        return { ...item, quantity: newQty };
      }),
    );
  };

  const updatePrice = (idx: number, val: string) => {
    setCart((prev) =>
      prev.map((item, i) =>
        i === idx ? { ...item, unit_price: parseFloat(val) || 0 } : item,
      ),
    );
  };

  const total = cart.reduce((s, i) => s + i.unit_price * i.quantity, 0);
  const paid = parseFloat(paidAmount) || 0;
  const remaining = total - paid;

  // Otomatik ödeme tutarı güncellemesi
  useEffect(() => {
    // Sadece toplam değiştiğinde ve kullanıcı müdahale etmemişse
    if (parseFloat(paidAmount) === prevTotalRef.current) {
      setPaidAmount(total.toFixed(2));
    }
    prevTotalRef.current = total;
  }, [total]);

  const handleSubmitClick = () => {
    if (cart.length === 0) { toast.error('Sepet boş'); return; }
    if (paid > 0) {
      setRedirectAmount(paid.toFixed(2));
      setShowRedirectModal(true);
    } else {
      doSubmit();
    }
  };

  const doSubmit = async (sId?: number, sAmount?: number) => {
    try {
      const items = cart.map((i) => ({
        bulk_product_id: i.type === 'bulk' ? i.product.id : undefined,
        single_device_id: i.type === 'single' ? i.product.id : undefined,
        quantity: i.quantity,
        unit_price: i.unit_price,
      }));
      await api.post('/sales', {
        items,
        customer_id: customer?.id ?? null,
        employee_id: selectedEmployeeId ? parseInt(selectedEmployeeId) : undefined,
        paid_amount: paid,
        description: description,
        supplier_id: sId,
        supplier_amount: sAmount,
      });
      toast.success('Satış başarıyla tamamlandı!');
      setCart([]);
      setCustomer(null);
      setPaidAmount('');
      setDescription('');
      setRedirectSupplierId('');
      setRedirectAmount('');
      setShowRedirectModal(false);
      loadSuppliers();
      refetchBulk();
      refetchSingle();
    } catch (e: unknown) {
      const errorMsg = e as { response?: { data?: { message?: string } } };
      toast.error(errorMsg?.response?.data?.message ?? 'Satış oluşturulamadı');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_380px]">
      {/* Left — Catalog */}
      <div className="flex flex-col gap-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Ürün ara (marka, model, barkod, IMEI)..."
              className="pl-9 pr-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleSearchKeyDown}
            />
            <Button
              size="icon"
              variant="ghost"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground hover:text-primary"
              onClick={() => setIsScannerOpen(true)}
            >
              <Camera className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex rounded-xl border border-border overflow-hidden">
            <button
              onClick={() => setProductView('bulk')}
              className={cn('px-4 py-2 text-sm font-medium transition-colors', productView === 'bulk' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted')}
            >
              <Package className="h-4 w-4 inline mr-1.5" />Toptan
            </button>
            <button
              onClick={() => setProductView('single')}
              className={cn('px-4 py-2 text-sm font-medium transition-colors', productView === 'single' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted')}
            >
              <Smartphone className="h-4 w-4 inline mr-1.5" />Tekil
            </button>
          </div>
        </div>

        {isLoadingProducts ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : productView === 'bulk' ? (
          <div className="flex flex-col flex-1">
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {filteredNew.map((p) => (
                <button
                  key={p.id}
                  onClick={() => addNewToCart(p)}
                  disabled={p.quantity === 0}
                  className="flex flex-col gap-1.5 rounded-xl border border-border/60 bg-card p-4 text-left transition-all hover:border-primary/40 hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-start justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{p.category ?? 'Ürün'}</span>
                    <Badge variant="secondary" className="text-[10px]">Stok: {p.quantity}</Badge>
                  </div>
                  <p className="font-bold text-foreground">{p.brand} {p.model}</p>
                  <p className="text-lg font-bold text-primary">{<Money amount={p.selling_price} />}</p>
                  <p className="text-xs text-muted-foreground">Alış: {<Money amount={p.purchase_price} />}</p>
                </button>
              ))}
              {filteredNew.length === 0 && (
                <div className="col-span-full py-12 text-center text-sm text-muted-foreground">Ürün bulunamadı.</div>
              )}
            </div>
            <div className="mt-auto pt-4">
              <PaginationBar
                page={bulkPage}
                totalPages={bulkMeta.totalPages}
                onPageChange={goBulkToPage}
                compact
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-col flex-1">
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {filteredUsed.map((p) => (
                <button
                  key={p.id}
                  onClick={() => addUsedToCart(p)}
                  disabled={cart.some((i) => i.type === 'single' && i.product.id === p.id)}
                  className="flex flex-col gap-1.5 rounded-xl border border-border/60 bg-card p-4 text-left transition-all hover:border-warning/40 hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-start justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">TEKİL ÜRÜN</span>
                    {p.battery_health && <Badge variant="secondary" className="text-[10px]">🔋 {p.battery_health}%</Badge>}
                  </div>
                  <p className="font-bold text-foreground">{p.name}</p>
                  <p className="text-xs text-muted-foreground font-mono">IMEI: {p.imei || '—'}</p>
                  <p className="text-xs text-muted-foreground mt-1">Alış: {<Money amount={p.purchase_price} />}</p>
                </button>
              ))}
              {filteredUsed.length === 0 && (
                <div className="col-span-full py-12 text-center text-sm text-muted-foreground">Stokta tekil cihaz bulunamadı.</div>
              )}
            </div>
            <div className="mt-auto pt-4">
              <PaginationBar
                page={singlePage}
                totalPages={singleMeta.totalPages}
                onPageChange={goSingleToPage}
                compact
              />
            </div>
          </div>
        )}
      </div>

      {/* Right — Cart */}
      <div className="flex flex-col gap-3">
        <Card className="border-border/60 shadow-sm">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="flex items-center gap-2 text-base">
              <ShoppingCart className="h-4 w-4 text-primary" />
              Sepet
              {cart.length > 0 && (
                <Badge className="ml-auto">{cart.length} ürün</Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {cart.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">Ürün eklenmedi</div>
            ) : (
              <div className="divide-y divide-border/40 max-h-[320px] overflow-y-auto">
                {cart.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2 p-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">
                        {item.type === 'bulk'
                          ? `${item.product.brand} ${item.product.model}`
                          : item.product.name}
                      </p>
                      {item.type === 'single' && item.product.imei && (
                        <p className="text-xs text-muted-foreground font-mono">{(item.product as SingleDevice).imei}</p>
                      )}
                      <div className="flex items-center gap-2 mt-1">
                        {item.type === 'bulk' && (
                          <div className="flex items-center gap-1">
                            <button onClick={() => updateQty(idx, -1)} className="h-5 w-5 rounded border hover:bg-muted flex items-center justify-center"><Minus className="h-3 w-3" /></button>
                            <span className="text-xs font-semibold w-5 text-center">{item.quantity}</span>
                            <button onClick={() => updateQty(idx, 1)} className="h-5 w-5 rounded border hover:bg-muted flex items-center justify-center"><Plus className="h-3 w-3" /></button>
                          </div>
                        )}
                        <Input
                          type="number"
                          value={item.unit_price}
                          onChange={(e) => updatePrice(idx, e.target.value)}
                          className="h-6 w-24 text-xs px-2 py-0"
                        />
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-primary">{<Money amount={item.unit_price * item.quantity} />}</p>
                      <button onClick={() => removeItem(idx)} className="mt-1 text-muted-foreground hover:text-destructive transition-colors"><X className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Customer */}
        <Card className="border-border/60 shadow-sm">
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">
                  {customer ? customer.name : 'Müşteri seçilmedi'}
                </span>
              </div>
              <Button size="sm" variant="ghost" onClick={() => setShowCustomerModal(true)} className="h-7 text-xs gap-1">
                <UserPlus className="h-3.5 w-3.5" />
                {customer ? 'Değiştir' : 'Seç / Ekle'}
              </Button>
            </div>
            {customer && (
              <p className="text-xs text-muted-foreground mt-1 pl-6">{customer.phone} • Bakiye: {<Money amount={customer.balance} />}</p>
            )}
          </CardContent>
        </Card>

        {/* Payment */}
        <Card className="border-border/60 shadow-sm">
          <CardContent className="p-4 flex flex-col gap-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Toplam</span>
              <span className="font-bold text-lg">{<Money amount={total} />}</span>
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Alınan Ödeme (₺)</Label>
                <Button variant="link" size="sm" className="h-auto text-[10px] p-0" onClick={() => setPaidAmount(total.toFixed(2))}>Tamamını Öde</Button>
              </div>
              <Input
                type="number"
                value={paidAmount}
                onChange={(e) => setPaidAmount(e.target.value)}
                className="text-right font-mono"
              />
            </div>
            <div className="form-field mb-2">
              <Label className="text-xs">İşlemi Yapan Personel</Label>
              <Select value={selectedEmployeeId} onValueChange={setSelectedEmployeeId}>
                <SelectTrigger className="h-8"><SelectValue placeholder="Personel Seç" /></SelectTrigger>
                <SelectContent>
                  {employees.map(e => <SelectItem key={e.id} value={String(e.id)}>{e.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="form-field mb-2">
              <Label className="text-xs">Satış Notu / Açıklama</Label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Örn: 3 taksit yapıldı, hediye paketi..."
                className="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-xs ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            {paid > 0 && (
              <div className={cn('flex justify-between text-sm font-semibold rounded-lg p-2', remaining > 0 ? 'bg-warning/10 text-warning' : 'bg-success/10 text-success')}>
                <span>{remaining > 0 ? 'Kalan Borç' : 'Para Üstü'}</span>
                <span>{<Money amount={Math.abs(remaining)} />}</span>
              </div>
            )}
            <Button
              className="w-full h-12 text-base font-bold shadow-lg shadow-primary/20"
              size="lg"
              onClick={handleSubmitClick}
              disabled={isSubmitting || cart.length === 0}
            >
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <div className="flex items-center gap-2"><CreditCard className="h-5 w-5" /> Satışı Onayla</div>}
            </Button>
          </CardContent>
        </Card>
      </div>

      <BarcodeScanner
        open={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScan={handleBarcodeScan}
      />

      {/* Satışı Tedarikçiye Aktarma Modalı */}
      <Dialog open={showRedirectModal} onOpenChange={setShowRedirectModal}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-bold text-xl">
              <ArrowRightLeft className="h-6 w-6 text-warning" />
              Tedarikçiye Ödeme Aktar
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-6 py-6">
            <p className="text-sm text-muted-foreground leading-relaxed">
              Bu satıştan alınan <strong className="text-foreground">{<Money amount={paid} />}</strong> tutarındaki ödemeyi bir tedarikçinin hesabına mahsup etmek (borçtan düşmek) ister misiniz?
            </p>
            <div className="space-y-5 rounded-2xl bg-muted/40 p-5 border border-border/50">
              <div className="space-y-2.5">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Tedarikçi Seçin</label>
                <select
                  value={redirectSupplierId}
                  onChange={(e) => setRedirectSupplierId(e.target.value)}
                  className="w-full rounded-xl border border-input bg-background/50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer hover:border-border-hover shadow-sm"
                >
                  <option value="">Tedarikçi seçilmedi...</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} (Borç: ₺{Number(s.total_debt).toLocaleString('tr-TR', { minimumFractionDigits: 2 })})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2.5">
                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Aktarılacak Tutar (₺)</label>
                <div className="relative">
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={redirectAmount}
                    onChange={(e) => setRedirectAmount(e.target.value)}
                    max={paid}
                    className="pl-4 pr-10 py-6 text-lg font-mono font-semibold h-12 rounded-xl"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">₺</div>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => doSubmit()}
              disabled={isSubmitting}
              className="flex-1 h-12 rounded-xl border-border/60 font-semibold hover:bg-muted"
            >
              Hayır, Sadece Satış Yap
            </Button>
            <Button
              onClick={() => {
                if (!redirectSupplierId) { toast.error('Lütfen bir tedarikçi seçin'); return; }
                const amt = parseFloat(redirectAmount);
                if (isNaN(amt) || amt <= 0) { toast.error('Geçerli bir tutar girin'); return; }
                if (amt > paid) { toast.error('Aktarılan tutar ödenen tutardan fazla olamaz'); return; }
                doSubmit(parseInt(redirectSupplierId), amt);
              }}
              disabled={isSubmitting || !redirectSupplierId}
              className="flex-1 h-12 rounded-xl font-bold shadow-lg shadow-primary/20"
            >
              Evet, Aktar ve Bitir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Customer Modal */}
      <CustomerSelectModal
        open={showCustomerModal}
        onClose={() => setShowCustomerModal(false)}
        onSelect={(c) => { setCustomer(c); setShowCustomerModal(false); }}
      />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  PURCHASE TAB
// ══════════════════════════════════════════════════════════════
function PurchaseTab() {
  const { usdRate } = useSettings();
  const [purchaseType, setPurchaseType] = useState<'bulk' | 'single'>('single');
  const [sourceType, setSourceType] = useState<'supplier' | 'customer' | ''>('');
  const [supplierId, setSupplierId] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);

  const [showAddSupplier, setShowAddSupplier] = useState(false);
  const [showAddCustomer, setShowAddCustomer] = useState(false);

  const [imei, setImei] = useState('');
  const [deviceName, setDeviceName] = useState('');
  const [condition, setCondition] = useState('USED');
  const [condition_note, setCondition_note] = useState('');
  const [batteryHealth, setBatteryHealth] = useState('');
  const [unitCost, setUnitCost] = useState('');
  const [capacity, setCapacity] = useState('');
  const [warranty, setWarranty] = useState('');
  const [paidAmount, setPaidAmount] = useState('');

  const [selectedBulkProductId, setSelectedBulkProductId] = useState('');
  const [isNewBulk, setIsNewBulk] = useState(false);
  const [newBulkBrand, setNewBulkBrand] = useState('');
  const [newBulkModel, setNewBulkModel] = useState('');
  const [newBulkCategory, setNewBulkCategory] = useState('');
  const [newQty, setNewQty] = useState('1');
  const [newUnitCost, setNewUnitCost] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
  const [paymentCurrency, setPaymentCurrency] = useState<'TL' | 'USD'>('TL');
  const [costCurrency, setCostCurrency] = useState<'TL' | 'USD'>('TL');
  const [description, setDescription] = useState('');
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const handleBarcodeScan = async (code: string) => {
    try {
      // Find in Bulk Products
      const bulkRes = await api.get<{ data: BulkProduct[] }>(`/bulk-products?search=${code}&limit=1`);
      if (bulkRes.data.data.length > 0) {
        const prod = bulkRes.data.data[0];
        setSelectedBulkProductId(String(prod.id));
        setIsNewBulk(false);
        setPurchaseType('bulk');
        toast.success(`${prod.brand} ${prod.model} seçildi`);
        return;
      }

      // Find in Single Devices (even if sold, maybe we are buying it back)
      const singleRes = await api.get<{ data: SingleDevice[] }>(`/single-devices?search=${code}&limit=1`);
      if (singleRes.data.data.length > 0) {
        const device = singleRes.data.data[0];
        setImei(device.imei || '');
        setDeviceName(device.name);
        setPurchaseType('single');
        toast.success(`${device.name} bilgileri getirildi`);
        return;
      }

      toast.error('Barkod bulunamadı: ' + code);
    } catch (err) {
      toast.error('Barkod okuma hatası');
    }
  };

  const prevTotalRef = useRef<number>(0);

  const {
    data: bulkProducts,
    meta: bulkMeta,
    page: bulkPage,
    isLoading: isLoadingBulk,
    goToPage: goBulkToPage
  } = usePagination<BulkProduct>('/bulk-products', { search: purchaseType === 'bulk' ? debouncedSearch : undefined }, { initialLimit: 8 });

  const {
    data: singleDevices,
    meta: singleMeta,
    page: singlePage,
    isLoading: isLoadingSingle,
    goToPage: goSingleToPage
  } = usePagination<SingleDevice>('/single-devices', { search: purchaseType === 'single' ? debouncedSearch : undefined }, { initialLimit: 8 });

  const reloadLists = useCallback(() => {
    Promise.all([
      api.get<{ data: Supplier[]; meta: any }>('/suppliers?limit=100'),
      api.get<{ data: Customer[]; meta: any }>('/customers?limit=100'),
    ]).then(([s, c]) => {
      setSuppliers(s.data.data ?? []);
      setCustomers(c.data.data ?? []);
    });
  }, []);

  useEffect(() => { reloadLists(); }, [reloadLists]);

  useEffect(() => {
    api.get<{ data: Employee[]; meta: any }>('/employees?limit=100').then(res => setEmployees(res.data.data || []));
    api.get<{ id: number }>('/employees/me').then(res => setSelectedEmployeeId(String(res.data.id)));
  }, []);

  const handleSourceType = (t: 'supplier' | 'customer') => {
    setSourceType(t);
    if (t === 'supplier') setCustomerId('');
    else setSupplierId('');
  };

  const unitCostNum = parseFloat(unitCost) || 0;
  const totalNewCost = (parseFloat(newUnitCost) || 0) * (parseInt(newQty) || 1);
  const currentTotal = purchaseType === 'single' ? unitCostNum : totalNewCost;

  // Otomatik ödeme tutarı güncellemesi KALDIRILDI - Kullanıcı bir şey yazmazsa borç kalsın isteniyor.
  // useEffect(() => {
  //   if (parseFloat(paidAmount) === prevTotalRef.current) {
  //     setPaidAmount(currentTotal.toFixed(2));
  //   }
  //   prevTotalRef.current = currentTotal;
  // }, [currentTotal]);

  const handleSubmit = async () => {
    if (!sourceType || (sourceType === 'supplier' && !supplierId) || (sourceType === 'customer' && !customerId)) {
      toast.error('Lütfen bir kaynak (tedarikçi veya müşteri) seçin');
      return;
    }
    
    setIsSubmitting(true);
    try {
      const paid = parseFloat(paidAmount) || 0;
      const unitCostNum = parseFloat(unitCost) || 0;

      if (purchaseType === 'single') {
        if (!deviceName || !imei || !unitCost) {
          toast.error('Lütfen tüm zorunlu alanları (İsim, IMEI, Alış Fiyatı) doldurun');
          setIsSubmitting(false);
          return;
        }
        
        const body: any = {
          items: [{
            single_device_imei: imei,
            name: deviceName,
            device_condition: condition as any || 'USED',
            condition_note: condition_note || undefined,
            quantity: 1,
            unit_cost: unitCostNum,
            battery_health: batteryHealth ? parseInt(batteryHealth) : undefined,
            capacity: capacity || undefined,
            warranty: warranty || undefined,
            is_new_product: true,
            type: 'single'
          }],
          supplier_id: sourceType === 'supplier' ? parseInt(supplierId) : undefined,
          customer_id: sourceType === 'customer' ? parseInt(customerId) : undefined,
          employee_id: selectedEmployeeId ? parseInt(selectedEmployeeId) : undefined,
          paid_amount: paymentCurrency === 'TL' ? paid : 0,
          paid_amount_usd: paymentCurrency === 'USD' ? paid : 0,
          cost_currency: costCurrency,
          payment_currency: paymentCurrency,
          description: description || undefined,
        };
        
        const res = await api.post('/purchases', body);
        const createdPurchase = res.data;
        const firstItem = createdPurchase.items?.[0];
        const device = firstItem?.singleDevice;

        setPrintModalProduct({
          brand: device?.name || deviceName,
          model: '',
          barcode: device?.imei || imei || '',
          imei: device?.imei || imei,
          selling_price: 0,
          condition: condition === 'NEW' ? 'Sıfır' : condition === 'USED' ? '2. El' : 'Teşhir',
          batteryHealth: batteryHealth || undefined,
          capacity: capacity || undefined,
          warranty: warranty || undefined,
        });
        setPrintModalOpen(true);
      } else {
        if (!isNewBulk && !selectedBulkProductId) { toast.error('Lütfen bir ürün seçin'); setIsSubmitting(false); return; }
        if (isNewBulk && !newBulkBrand) { toast.error('Ürün markası zorunludur'); setIsSubmitting(false); return; }
        if (!newUnitCost) { toast.error('Alış fiyatı zorunludur'); setIsSubmitting(false); return; }

        const body: any = {
          items: [{
            bulk_product_id: isNewBulk ? undefined : parseInt(selectedBulkProductId),
            brand: isNewBulk ? newBulkBrand : undefined,
            model: isNewBulk ? newBulkModel : undefined,
            category: isNewBulk ? newBulkCategory : undefined,
            is_new_product: isNewBulk || undefined,
            type: 'bulk',
            quantity: parseInt(newQty),
            unit_cost: parseFloat(newUnitCost),
          }],
          supplier_id: sourceType === 'supplier' ? parseInt(supplierId) : undefined,
          customer_id: sourceType === 'customer' ? parseInt(customerId) : undefined,
          employee_id: selectedEmployeeId ? parseInt(selectedEmployeeId) : undefined,
          paid_amount: paymentCurrency === 'TL' ? paid : 0,
          paid_amount_usd: paymentCurrency === 'USD' ? paid : 0,
          payment_currency: paymentCurrency,
          cost_currency: costCurrency,
          description: description || undefined,
        };
        
        const res = await api.post('/purchases', body);
        const createdPurchase = res.data;
        const firstItem = createdPurchase.items?.[0];
        const product = firstItem?.bulkProduct || (isNewBulk ? { brand: newBulkBrand, model: newBulkModel, barcode: 'NEW-PROD' } : bulkProducts.find(p => p.id === parseInt(selectedBulkProductId)));
        
        setPrintModalProduct({
          brand: product?.brand || 'Ürün',
          model: product?.model || '',
          barcode: product?.barcode || (product?.id ? `${product.id}` : 'NO-BARCODE'),
          selling_price: (product as any)?.selling_price || 0,
        });
        setPrintModalOpen(true);
      }
      
      toast.success('Alım başarıyla kaydedildi!');
      setImei(''); setDeviceName(''); setCondition('USED'); setBatteryHealth(''); setUnitCost(''); setPaidAmount('');
      setCapacity(''); setWarranty('');
      setSelectedBulkProductId(''); setNewQty('1'); setNewUnitCost('');
      setNewBulkBrand(''); setNewBulkModel(''); setNewBulkCategory(''); setIsNewBulk(false);
      setDescription('');
      reloadLists();
    } catch (e: unknown) {
      const errorMsg = e as { response?: { data?: { message?: string } } };
      toast.error(errorMsg?.response?.data?.message ?? 'Alım oluşturulamadı');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="border-border/60 shadow-sm">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="flex items-center gap-2 text-base">
              <ArrowDownCircle className="h-4 w-4 text-primary" />
              Cihaz / Ürün Alımı
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 flex flex-col gap-4">
            {/* Type toggle */}
            <div className="flex rounded-xl border border-border overflow-hidden">
              <button onClick={() => setPurchaseType('single')} className={cn('flex-1 py-2 text-sm font-medium transition-colors', purchaseType === 'single' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted')}>
                <Smartphone className="h-4 w-4 inline mr-1.5" />Tekil Cihaz (IMEI Zorunlu)
              </button>
              <button onClick={() => { setPurchaseType('bulk'); setSourceType('supplier'); setCustomerId(''); }} className={cn('flex-1 py-2 text-sm font-medium transition-colors', purchaseType === 'bulk' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted')}>
                <Package className="h-4 w-4 inline mr-1.5" />Toptan Ürün
              </button>
            </div>

            {purchaseType === 'single' ? (
              <>
                <div className="form-field"><Label>IMEI / Seri No *</Label><Input placeholder="Örn: 356789012345678" value={imei} onChange={(e) => setImei(e.target.value)} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="form-field"><Label>Cihaz Adı / Model *</Label><Input placeholder="Örn: iPhone 13 Pro" value={deviceName} onChange={(e) => setDeviceName(e.target.value)} /></div>
                  <div className="form-field">
                    <Label>Hafıza (GB/TB)</Label>
                    <Select value={capacity} onValueChange={setCapacity}>
                      <SelectTrigger className="h-10"><SelectValue placeholder="Seçiniz" /></SelectTrigger>
                      <SelectContent>
                        {['16GB', '32GB', '64GB', '128GB', '256GB', '512GB', '1TB', '2TB'].map(v => (
                          <SelectItem key={v} value={v}>{v}</SelectItem>
                        ))}
                        <SelectItem value="Yok">Yok</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="form-field"><Label>Batarya (%)</Label><Input type="number" placeholder="Örn: 87" value={batteryHealth} onChange={(e) => setBatteryHealth(e.target.value)} /></div>
                  <div className="form-field"><Label>Garanti Durumu</Label><Input placeholder="Örn: 12 Ay" value={warranty} onChange={(e) => setWarranty(e.target.value)} /></div>
                </div>
                <div className="form-field">
                  <Label>Kozmetik Durum</Label>
                  <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background" value={condition} onChange={(e) => setCondition(e.target.value as any)}>
                    <option value="NEW">Sıfır</option>
                    <option value="USED">İkinci El</option>
                    <option value="DISPLAY">Teşhir</option>
                  </select>
                </div>
                <div className="form-field"><Label>Durum Notu</Label><Input placeholder="Örn: Çizik yok, tamirsiz..." value={condition_note} onChange={(e) => setCondition_note(e.target.value)} /></div>
                <div className="grid grid-cols-1 gap-3">
                  <div className="form-field">
                    <div className="flex items-center justify-between mb-1">
                      <Label>Alış Fiyatı ({costCurrency}) *</Label>
                      <div className="flex items-center gap-1">
                        <Button variant="outline" size="sm" className={cn("h-6 text-[10px] px-2", costCurrency === 'TL' && "bg-primary text-primary-foreground")} onClick={() => { setCostCurrency('TL'); setPaymentCurrency('TL'); }}>TL</Button>
                        <Button variant="outline" size="sm" className={cn("h-6 text-[10px] px-2", costCurrency === 'USD' && "bg-primary text-primary-foreground")} onClick={() => {
                          if (Number(usdRate) <= 1) {
                            toast.error('Dolar kuru ayarlanmamış! Lütfen ayarlardan kur giriniz.');
                            return;
                          }
                          setCostCurrency('USD');
                          setPaymentCurrency('USD');
                        }}>USD</Button>
                      </div>
                    </div>
                    <Input type="number" placeholder="0.00" value={unitCost} onChange={(e) => setUnitCost(e.target.value)} />
                  </div>
                </div>

                {/* Source — required, radio-style */}
                <div className="form-field">
                  <Label>Kaynak * <span className="text-destructive">Birini seçmek zorunlu</span></Label>
                  <div className="flex rounded-xl border border-border overflow-hidden mt-1">
                    <button onClick={() => handleSourceType('supplier')} className={cn('flex-1 py-2 text-xs font-medium transition-colors', sourceType === 'supplier' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted')}>
                      Tedarikçi
                    </button>
                    <button onClick={() => handleSourceType('customer')} className={cn('flex-1 py-2 text-xs font-medium transition-colors', sourceType === 'customer' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted')}>
                      Müşteri
                    </button>
                  </div>
                  {sourceType === 'supplier' && (
                    <div className="mt-2 flex gap-2">
                      <Select value={supplierId} onValueChange={setSupplierId}>
                        <SelectTrigger className="flex-1"><SelectValue placeholder="Tedarikçi seç" /></SelectTrigger>
                        <SelectContent>{suppliers.map((s) => <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>)}</SelectContent>
                      </Select>
                      <Button size="sm" variant="outline" className="shrink-0 gap-1" onClick={() => setShowAddSupplier(true)}>
                        <Plus className="h-3.5 w-3.5" />Yeni
                      </Button>
                    </div>
                  )}
                  {sourceType === 'customer' && (
                    <div className="mt-2 flex gap-2">
                      <Select value={customerId} onValueChange={setCustomerId}>
                        <SelectTrigger className="flex-1"><SelectValue placeholder="Müşteri seç" /></SelectTrigger>
                        <SelectContent>{customers.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}</SelectContent>
                      </Select>
                      <Button size="sm" variant="outline" className="shrink-0 gap-1" onClick={() => setShowAddCustomer(true)}>
                        <Plus className="h-3.5 w-3.5" />Yeni
                      </Button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="form-field">
                  <div className="flex items-center justify-between mb-1">
                    <Label>Ürün Seç *</Label>
                    <Button variant="ghost" size="sm" className="h-6 text-[10px] px-2" onClick={() => setIsNewBulk(!isNewBulk)}>
                      {isNewBulk ? 'Mevcut Ürünlerden Seç' : '+ Yeni Ürün Ekle'}
                    </Button>
                  </div>
                  {isNewBulk ? (
                    <div className="grid grid-cols-3 gap-2 border rounded-xl p-3 bg-muted/20">
                      <div className="form-field-sm"><Label className="text-[10px]">Marka *</Label><Input size={1} className="h-8 text-xs" value={newBulkBrand} onChange={(e) => setNewBulkBrand(e.target.value)} placeholder="Örn: Apple" /></div>
                      <div className="form-field-sm"><Label className="text-[10px]">Model</Label><Input size={1} className="h-8 text-xs" value={newBulkModel} onChange={(e) => setNewBulkModel(e.target.value)} placeholder="Örn: Şarj Kablosu" /></div>
                      <div className="form-field-sm"><Label className="text-[10px]">Kategori</Label><Input size={1} className="h-8 text-xs" value={newBulkCategory} onChange={(e) => setNewBulkCategory(e.target.value)} placeholder="Örn: Aksesuar" /></div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="relative">
                        <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          placeholder="Ürün ara..."
                          className="pl-8 pr-10 h-8 text-xs"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                        <Button
                          size="icon"
                          variant="ghost"
                          className="absolute right-1 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground hover:text-primary"
                          onClick={() => setIsScannerOpen(true)}
                        >
                          <Camera className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 max-h-[160px] overflow-y-auto p-1 border rounded-lg bg-muted/10">
                        {isLoadingBulk ? (
                          <div className="col-span-2 py-4 flex justify-center"><Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /></div>
                        ) : bulkProducts.map((p) => (
                          <button
                            key={p.id}
                            onClick={() => setSelectedBulkProductId(String(p.id))}
                            className={cn(
                              "text-left p-2 rounded-md border transition-all text-[11px]",
                              selectedBulkProductId === String(p.id) ? "border-primary bg-primary/10" : "border-border/60 hover:border-primary/40 bg-card"
                            )}
                          >
                            <p className="font-bold truncate">{p.brand} {p.model}</p>
                            <p className="text-muted-foreground">Stok: {p.quantity}</p>
                          </button>
                        ))}
                      </div>
                      <PaginationBar
                        page={bulkPage}
                        totalPages={bulkMeta.totalPages}
                        onPageChange={goBulkToPage}
                        compact
                      />
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="form-field"><Label>Adet *</Label><Input type="number" min="1" value={newQty} onChange={(e) => setNewQty(e.target.value)} /></div>
                  <div className="form-field">
                    <div className="flex items-center justify-between mb-1">
                      <Label>Birim Alış ({costCurrency}) *</Label>
                      <div className="flex items-center gap-1">
                        <Button variant="outline" size="sm" className={cn("h-6 text-[10px] px-2", costCurrency === 'TL' && "bg-primary text-primary-foreground")} onClick={() => { setCostCurrency('TL'); setPaymentCurrency('TL'); }}>TL</Button>
                        <Button variant="outline" size="sm" className={cn("h-6 text-[10px] px-2", costCurrency === 'USD' && "bg-primary text-primary-foreground")} onClick={() => {
                          if (Number(usdRate) <= 1) {
                            toast.error('Dolar kuru ayarlanmamış! Lütfen ayarlardan kur giriniz.');
                            return;
                          }
                          setCostCurrency('USD');
                          setPaymentCurrency('USD');
                        }}>USD</Button>
                      </div>
                    </div>
                    <Input type="number" placeholder="0.00" value={newUnitCost} onChange={(e) => setNewUnitCost(e.target.value)} />
                  </div>
                </div>
                <div className="form-field">
                  <Label>Tedarikçi *</Label>
                  <div className="flex gap-2">
                    <Select value={supplierId} onValueChange={setSupplierId}>
                      <SelectTrigger className="flex-1"><SelectValue placeholder="Tedarikçi seçin" /></SelectTrigger>
                      <SelectContent>{suppliers.map((s) => <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>)}</SelectContent>
                    </Select>
                    <Button size="sm" variant="outline" className="shrink-0 gap-1" onClick={() => setShowAddSupplier(true)}>
                      <Plus className="h-3.5 w-3.5" />Yeni
                    </Button>
                  </div>
                </div>
              </>
            )}

            <div className="form-field">
              <Label>İşlemi Yapan Personel</Label>
              <Select value={selectedEmployeeId} onValueChange={setSelectedEmployeeId}>
                <SelectTrigger><SelectValue placeholder="Seçilmedi" /></SelectTrigger>
                <SelectContent>
                  {employees.map(e => <SelectItem key={e.id} value={String(e.id)}>{e.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="form-field">
              <div className="flex items-center justify-between">
                <Label>Ödenen Tutar ({paymentCurrency})</Label>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" className={cn("h-6 text-[10px] px-2", paymentCurrency === 'TL' && "bg-primary text-primary-foreground")} onClick={() => setPaymentCurrency('TL')}>TL</Button>
                  <Button variant="outline" size="sm" className={cn("h-6 text-[10px] px-2", paymentCurrency === 'USD' && "bg-primary text-primary-foreground")} onClick={() => {
                    if (Number(usdRate) <= 1) {
                      toast.error('Dolar kuru ayarlanmamış! Lütfen ayarlardan kur giriniz.');
                      return;
                    }
                    setPaymentCurrency('USD');
                  }}>USD</Button>
                  {paymentCurrency === costCurrency && (
                    <Button variant="link" size="sm" className="h-auto text-[10px] p-0 ml-2" onClick={() => setPaidAmount(currentTotal.toFixed(2))}>Tamamını Öde</Button>
                  )}
                </div>
              </div>
              <Input
                type="number"
                value={paidAmount}
                onChange={(e) => setPaidAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>

            <div className="form-field">
              <Label>İşlem Notu (Opsiyonel)</Label>
              <Input
                placeholder="İşlem ile ilgili not düşün..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {currentTotal > 0 && (
              <div className={cn('flex justify-between items-center text-sm font-semibold rounded-lg p-2',
                (parseFloat(paidAmount) || 0) < currentTotal ? 'bg-warning/10 text-warning' : 'bg-success/10 text-success'
              )}>
                <span>Kalan Borç</span>
                <div className="text-right">
                  <p>
                    {costCurrency === 'USD' ? `$${(currentTotal - (parseFloat(paidAmount) || 0)).toFixed(2)}` : <Money amount={Math.max(0, currentTotal - (parseFloat(paidAmount) || 0))} />}
                  </p>
                  {costCurrency === 'USD' && (
                    <p className="text-[10px] text-muted-foreground font-normal">≈ {<Money amount={Math.max(0, currentTotal - (parseFloat(paidAmount) || 0)) * Number(usdRate)} />}</p>
                  )}
                </div>
              </div>
            )}
            <Button className="w-full gap-2" disabled={isSubmitting} onClick={handleSubmit}>
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <BadgeCheck className="h-4 w-4" />}
              Alımı Kaydet
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-muted/30 shadow-sm">
          <CardContent className="p-5 flex flex-col gap-4">
            <h3 className="font-semibold text-sm">Alım Kuralları</h3>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li className="flex items-start gap-2"><ChevronRight className="h-4 w-4 text-primary shrink-0 mt-0.5" />Tekil cihazlar hem tedarikçi hem müşteriden alınabilir; kaynak birini seçmek zorunludur.</li>
              <li className="flex items-start gap-2"><ChevronRight className="h-4 w-4 text-primary shrink-0 mt-0.5" />Toptan ürünler sadece tedarikçiden alınabilir.</li>
              <li className="flex items-start gap-2"><ChevronRight className="h-4 w-4 text-primary shrink-0 mt-0.5" />Her tekil cihaz IMEI ile (varsa) kaydedilir. IMEI yoksa da kaydedilebilir.</li>
              <li className="flex items-start gap-2"><ChevronRight className="h-4 w-4 text-primary shrink-0 mt-0.5" />Satış fiyatı kasada belirlenir.</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Quick-add modals */}
      {showAddSupplier && (
        <QuickAddSupplierModal
          onClose={() => setShowAddSupplier(false)}
          onSuccess={(s) => { setSuppliers((p) => [...p, s]); setSupplierId(String(s.id)); setSourceType('supplier'); setShowAddSupplier(false); }}
        />
      )}
      {showAddCustomer && (
        <QuickAddCustomerModal
          onClose={() => setShowAddCustomer(false)}
          onSuccess={(c) => { setCustomers((p) => [...p, c]); setCustomerId(String(c.id)); setSourceType('customer'); setShowAddCustomer(false); }}
        />
      )}
    </>
  );
}

// ══════════════════════════════════════════════════════════════
//  TRADE TAB
// ══════════════════════════════════════════════════════════════
function TradeTab() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerId, setCustomerId] = useState('');
  const [description, setDescription] = useState('');
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);

  const [tradeInImei, setTradeInImei] = useState('');
  const [tradeInName, setTradeInName] = useState('');
  const [tradeInCost, setTradeInCost] = useState('');
  const [tradeInCondition, setTradeInCondition] = useState<DeviceCondition>('USED');
  const [tradeInConditionNote, setTradeInConditionNote] = useState('');
  const [tradeInCapacity, setTradeInCapacity] = useState('');
  const [tradeInWarranty, setTradeInWarranty] = useState('');
  const [tradeInItems, setTradeInItems] = useState<TradeInItem[]>([]);

  const [saleTab, setSaleTab] = useState<'bulk' | 'single'>('bulk');
  const [saleItems, setSaleItems] = useState<TradeSaleItem[]>([]);
  const [paidAmount, setPaidAmount] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');

  const prevDiffRef = useRef<number>(0);

  const {
    data: bulkProducts,
    meta: bulkMeta,
    page: bulkPage,
    isLoading: isLoadingBulk,
    goToPage: goBulkToPage
  } = usePagination<BulkProduct>('/bulk-products', { search: saleTab === 'bulk' ? debouncedSearch : undefined }, { initialLimit: 8 });

  const {
    data: singleDevices,
    meta: singleMeta,
    page: singlePage,
    isLoading: isLoadingSingle,
    goToPage: goSingleToPage
  } = usePagination<SingleDevice>('/single-devices', {
    search: saleTab === 'single' ? debouncedSearch : undefined,
    status: 'IN_STOCK'
  }, { initialLimit: 8 });

  const reloadLists = useCallback(() => {
    api.get<any>('/customers?limit=100').then((res) => {
      setCustomers(res.data.data ?? []);
    });
  }, []);

  useEffect(() => {
    api.get<any>('/employees?limit=100').then(res => setEmployees(res.data.data || []));
    api.get<any>('/employees/me').then(res => setSelectedEmployeeId(String(res.data.id)));
  }, []);

  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const handleBarcodeScan = async (code: string) => {
    try {
      // Find in Bulk Products
      const bulkRes = await api.get<{ data: BulkProduct[] }>(`/bulk-products?search=${code}&limit=1`);
      if (bulkRes.data.data.length > 0) {
        const prod = bulkRes.data.data[0];
        const exists = saleItems.some((i) => i.product.id === prod.id && i.type === 'bulk');
        if (!exists) {
          setSaleItems((prev) => [...prev, { product: prod, type: 'bulk', quantity: 1, unit_price: Number(prod.selling_price) }]);
          toast.success(`${prod.brand} ${prod.model} takas listesine eklendi`);
        }
        setSaleTab('bulk');
        return;
      }

      // Find in Single Devices
      const singleRes = await api.get<{ data: SingleDevice[] }>(`/single-devices?search=${code}&limit=1&status=IN_STOCK`);
      if (singleRes.data.data.length > 0) {
        const device = singleRes.data.data[0];
        const exists = saleItems.some((i) => i.product.id === device.id && i.type === 'single');
        if (!exists) {
          setSaleItems((prev) => [...prev, { product: device, type: 'single', quantity: 1, unit_price: 0 }]);
          toast.success(`${device.name} takas listesine eklendi`);
        }
        setSaleTab('single');
        return;
      }

      toast.error('Barkod bulunamadı: ' + code);
    } catch (err) {
      toast.error('Barkod okuma hatası');
    }
  };

  useEffect(() => { reloadLists(); }, [reloadLists]);

  const addTradeIn = () => {
    if (!tradeInImei || !tradeInName || !tradeInCost) {
      toast.error('Lütfen tüm zorunlu alanları (IMEI, İsim, Alış Fiyatı) doldurun');
      return;
    }
    setTradeInItems((prev) => [...prev, {
      imei: tradeInImei,
      name: tradeInName || 'Takas Cihazı',
      unit_cost: parseFloat(tradeInCost),
      device_condition: tradeInCondition,
      condition_note: tradeInConditionNote,
      capacity: tradeInCapacity || undefined,
      warranty: tradeInWarranty || undefined
    } as any]);
    setTradeInImei(''); setTradeInName(''); setTradeInCost(''); setTradeInCondition('USED'); setTradeInConditionNote('');
    setTradeInCapacity(''); setTradeInWarranty('');
  };

  const addSaleItem = (product: BulkProduct | SingleDevice, type: 'bulk' | 'single') => {
    const exists = saleItems.some((i) => i.product.id === product.id && i.type === type);
    if (exists) return;
    const price = type === 'bulk' ? parseFloat((product as BulkProduct).selling_price) : 0;
    setSaleItems((prev) => [...prev, { product, type, quantity: 1, unit_price: price }]);
  };

  const tradeInTotal = tradeInItems.reduce((s, i) => s + i.unit_cost, 0);
  const saleTotal = saleItems.reduce((s, i) => s + i.unit_price * i.quantity, 0);
  const diff = saleTotal - tradeInTotal;
  const paid = parseFloat(paidAmount) || 0;

  // Otomatik ödeme tutarı güncellemesi
  useEffect(() => {
    if (diff > 0) {
      if (parseFloat(paidAmount) === prevDiffRef.current) {
        setPaidAmount(Math.abs(diff).toFixed(2));
      }
      prevDiffRef.current = Math.abs(diff);
    } else {
      setPaidAmount('');
      prevDiffRef.current = 0;
    }
  }, [diff]);

  const handleSubmit = async () => {
    if (!customerId) { toast.error('Müşteri seçin'); return; }
    if (tradeInItems.length === 0) { toast.error('En az bir ürün takas-in olarak ekleyin'); return; }
    if (saleItems.length === 0) { toast.error('En az bir ürün satış olarak ekleyin'); return; }
    setIsSubmitting(true);
    try {
      const body = {
        customer_id: parseInt(customerId),
        employee_id: selectedEmployeeId ? parseInt(selectedEmployeeId) : undefined,
        trade_in_items: tradeInItems.map((i: any) => ({
          single_device_imei: i.imei,
          name: i.name,
          quantity: 1,
          unit_cost: i.unit_cost,
          device_condition: i.device_condition,
          condition_note: i.condition_note,
          capacity: (i as any).capacity,
          warranty: (i as any).warranty,
        })),
        sale_items: saleItems.map((i) => ({
          bulk_product_id: i.type === 'bulk' ? i.product.id : undefined,
          single_device_id: i.type === 'single' ? i.product.id : undefined,
          quantity: i.quantity,
          unit_price: i.unit_price,
        })),
        paid_amount: paid,
        description,
      };
      const res = await api.post('/trades', body);
      toast.success('Takas başarıyla tamamlandı!');
      
      // Prompt for barcode print for the first trade-in item if applicable
      const createdTrade = res.data;
      const firstPurchaseItem = createdTrade.purchase?.items?.[0];
      const device = firstPurchaseItem?.singleDevice;
      
      if (device) {
        setPrintModalProduct({
          brand: device.name,
          model: '',
          barcode: device.imei || `C${device.id}`,
          imei: device.imei || undefined,
          capacity: device.capacity || undefined,
          warranty: device.warranty || undefined,
          selling_price: 0,
          condition: device.device_condition === 'NEW' ? 'Sıfır' : device.device_condition === 'USED' ? '2. El' : 'Teşhir',
          batteryHealth: device.battery_health || undefined,
          specs: device.specs || undefined
        });
        setPrintModalOpen(true);
      }

      setTradeInItems([]); setSaleItems([]); setCustomerId(''); setPaidAmount(''); setDescription('');
    } catch (e: unknown) {
      const errorMsg = e as { response?: { data?: { message?: string } } };
      toast.error(errorMsg?.response?.data?.message ?? 'Takas oluşturulamadı');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_1fr_340px]">
        {/* Trade-in column */}
        <Card className="border-border/60 shadow-sm">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="flex items-center gap-2 text-sm">
              <ArrowDownCircle className="h-4 w-4 text-warning" />
              Müşteriden Alınan (Trade-In)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 flex flex-col gap-3">
            <div className="form-field">
              <Label>IMEI / Seri No *</Label>
              <Input placeholder="3567..." value={tradeInImei} onChange={(e) => setTradeInImei(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="form-field">
                <Label>Cihaz Adı / Model *</Label>
                <Input placeholder="iPhone 11" value={tradeInName} onChange={(e) => setTradeInName(e.target.value)} />
              </div>
              <div className="form-field">
                <Label>Hafıza (GB/TB)</Label>
                <Select value={tradeInCapacity} onValueChange={setTradeInCapacity}>
                  <SelectTrigger className="h-10"><SelectValue placeholder="Seçiniz" /></SelectTrigger>
                  <SelectContent>
                    {['16GB', '32GB', '64GB', '128GB', '256GB', '512GB', '1TB', '2TB'].map(v => (
                      <SelectItem key={v} value={v}>{v}</SelectItem>
                    ))}
                    <SelectItem value="Yok">Yok</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="form-field">
              <Label>Takas Değeri (₺) *</Label>
              <Input type="number" placeholder="0.00" value={tradeInCost} onChange={(e) => setTradeInCost(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="form-field">
                <Label>Kozmetik Durum</Label>
                <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background" value={tradeInCondition} onChange={(e) => setTradeInCondition(e.target.value as any)}>
                  <option value="NEW">Sıfır</option>
                  <option value="USED">İkinci El</option>
                  <option value="DISPLAY">Teşhir</option>
                </select>
              </div>
              <div className="form-field">
                <Label>Garanti Durumu</Label>
                <Input placeholder="Örn: 12 Ay" value={tradeInWarranty} onChange={(e) => setTradeInWarranty(e.target.value)} />
              </div>
            </div>
            <div className="form-field">
              <Label>Durum Notu</Label>
              <Input placeholder="Ekranında çizik var vs." value={tradeInConditionNote} onChange={(e) => setTradeInConditionNote(e.target.value)} />
            </div>
            <Button size="sm" variant="outline" onClick={addTradeIn} className="gap-1.5">
              <Plus className="h-3.5 w-3.5" /> Ekle
            </Button>
            {tradeInItems.length > 0 && (
              <div className="mt-2 rounded-xl border border-border/60 divide-y divide-border/40">
                {tradeInItems.map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-3 text-sm">
                    <div>
                      <p className="font-medium">
                        {item.name || 'Bilinmiyor'}
                        {(item as any).capacity && <span className="ml-1 text-primary">({(item as any).capacity})</span>}
                      </p>
                      {item.imei && <p className="text-xs font-mono text-muted-foreground">{item.imei}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-warning">{<Money amount={item.unit_cost} />}</span>
                      <button onClick={() => setTradeInItems((p) => p.filter((_, j) => j !== i))}>
                        <X className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                      </button>
                    </div>
                  </div>
                ))}
                <div className="p-3 flex justify-between text-sm font-bold">
                  <span>Toplam Trade-In</span>
                  <span className="text-warning">{<Money amount={tradeInTotal} />}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sale column */}
        <Card className="border-border/60 shadow-sm">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="flex items-center gap-2 text-sm">
              <ShoppingCart className="h-4 w-4 text-success" />
              Müşteriye Satılan
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 flex flex-col gap-3">
            <div className="flex rounded-xl border border-border overflow-hidden">
              <button onClick={() => setSaleTab('bulk')} className={cn('flex-1 py-1.5 text-xs font-medium transition-colors', saleTab === 'bulk' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted')}>
                <Package className="h-3.5 w-3.5 inline mr-1" />Toptan Ürün
              </button>
              <button onClick={() => setSaleTab('single')} className={cn('flex-1 py-1.5 text-xs font-medium transition-colors', saleTab === 'single' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted')}>
                <Smartphone className="h-3.5 w-3.5 inline mr-1" />Tekil Cihaz
              </button>
            </div>

            <div className="relative mb-2">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Ürün ara..."
                className="pl-8 pr-10 h-8 text-xs"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <Button
                size="icon"
                variant="ghost"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground hover:text-primary"
                onClick={() => setIsScannerOpen(true)}
              >
                <Camera className="h-4 w-4" />
              </Button>
            </div>

            {saleTab === 'bulk' ? (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2 max-h-52 overflow-y-auto p-1 border rounded-lg bg-muted/5">
                  {isLoadingBulk ? (
                    <div className="col-span-2 py-8 flex justify-center"><Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /></div>
                  ) : bulkProducts.map((p) => (
                    <button key={p.id} onClick={() => addSaleItem(p, 'bulk')} disabled={saleItems.some((i) => i.product.id === p.id && i.type === 'bulk')}
                      className="rounded-lg border border-border/60 p-2 text-left text-xs hover:border-primary/40 hover:bg-accent/30 disabled:opacity-40 transition-all bg-card shadow-sm">
                      <p className="font-semibold leading-tight truncate">{p.brand} {p.model}</p>
                      <p className="text-primary font-bold mt-0.5">{<Money amount={p.selling_price} />}</p>
                      <p className="text-[10px] text-muted-foreground">{p.quantity} adet</p>
                    </button>
                  ))}
                </div>
                <PaginationBar page={bulkPage} totalPages={bulkMeta.totalPages} onPageChange={goBulkToPage} compact />
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex flex-col gap-1 max-h-52 overflow-y-auto p-1 border rounded-lg bg-muted/5">
                  {isLoadingSingle ? (
                    <div className="py-8 flex justify-center"><Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /></div>
                  ) : singleDevices.map((p) => (
                    <button key={p.id} onClick={() => addSaleItem(p, 'single')} disabled={saleItems.some((i) => i.product.id === p.id && i.type === 'single')}
                      className="flex items-center justify-between rounded-lg border border-border/60 p-2 text-xs hover:border-primary/40 hover:bg-accent/30 disabled:opacity-40 transition-all bg-card shadow-sm">
                      <div className="text-left min-w-0">
                        <p className="font-semibold truncate">{p.name}</p>
                        {p.imei && <p className="text-[10px] text-muted-foreground font-mono truncate">{p.imei}</p>}
                      </div>
                    </button>
                  ))}
                  {singleDevices.length === 0 && !isLoadingSingle && <p className="py-4 text-center text-xs text-muted-foreground">Stokta cihaz yok</p>}
                </div>
                <PaginationBar page={singlePage} totalPages={singleMeta.totalPages} onPageChange={goSingleToPage} compact />
              </div>
            )}

            {saleItems.length > 0 && (
              <div className="mt-1 rounded-xl border border-border/60 divide-y divide-border/40">
                {saleItems.map((item, i) => (
                  <div key={i} className="flex items-center gap-2 p-2.5 text-xs">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{item.type === 'bulk' ? `${(item.product as BulkProduct).brand} ${(item.product as BulkProduct).model}` : (item.product as SingleDevice).name}</p>
                    </div>
                    <input
                      type="number"
                      value={item.unit_price}
                      onChange={(e) => setSaleItems((p) => p.map((si, j) => j === i ? { ...si, unit_price: parseFloat(e.target.value) || 0 } : si))}
                      className="w-20 rounded border border-border px-1.5 py-1 text-right text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-ring"
                    />
                    <button onClick={() => setSaleItems((p) => p.filter((_, j) => j !== i))}>
                      <X className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                    </button>
                  </div>
                ))}
                <div className="p-3 flex justify-between text-sm font-bold">
                  <span>Toplam Satış</span>
                  <span className="text-success">{<Money amount={saleTotal} />}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Summary column */}
        <Card className="border-border/60 shadow-sm">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="text-sm">Takas Özeti</CardTitle>
          </CardHeader>
          <CardContent className="p-4 flex flex-col gap-3">
            <div className="form-field">
              <Label>Müşteri *</Label>
              <div className="flex gap-2">
                <Select value={customerId} onValueChange={setCustomerId}>
                  <SelectTrigger className="flex-1"><SelectValue placeholder="Müşteri seç" /></SelectTrigger>
                  <SelectContent>{customers.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
                <Button size="sm" variant="outline" className="shrink-0 gap-1" onClick={() => setShowAddCustomer(true)}>
                  <Plus className="h-3.5 w-3.5" />Yeni
                </Button>
              </div>
            </div>
            <div className="form-field">
              <Label>Açıklama</Label>
              <Input placeholder="Opsiyonel not..." value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="form-field">
              <Label>İşlemi Yapan Personel</Label>
              <Select value={selectedEmployeeId} onValueChange={setSelectedEmployeeId}>
                <SelectTrigger className="h-8"><SelectValue placeholder="Seçilmedi" /></SelectTrigger>
                <SelectContent>
                  {employees.map(e => <SelectItem key={e.id} value={String(e.id)}>{e.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <Separator />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Trade-In Değeri</span><span className="font-semibold text-warning">{<Money amount={tradeInTotal} />}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Satış Tutarı</span><span className="font-semibold text-success">{<Money amount={saleTotal} />}</span></div>
              <Separator />
              <div className={cn('flex justify-between font-bold rounded-lg p-2', diff > 0 ? 'bg-warning/10' : diff < 0 ? 'bg-success/10' : 'bg-muted/30')}>
                <span>{diff > 0 ? 'Müşteri Öder' : diff < 0 ? 'Müşteriye İade' : 'Eşit'}</span>
                <span>{<Money amount={Math.abs(diff)} />}</span>
              </div>
            </div>

            {diff > 0 && (
              <div className="form-field">
                <div className="flex items-center justify-between">
                  <Label>Alınan Ödeme (₺)</Label>
                  <Button variant="link" size="sm" className="h-auto text-[10px] p-0" onClick={() => setPaidAmount(Math.abs(diff).toFixed(2))}>Tamamını Öde</Button>
                </div>
                <Input
                  type="number"
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                />
              </div>
            )}
            <Button className="w-full gap-2" disabled={isSubmitting} onClick={handleSubmit}>
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRightLeft className="h-4 w-4" />}
              Takası Tamamla
            </Button>
          </CardContent>
        </Card>

        <BarcodeScanner
          open={isScannerOpen}
          onClose={() => setIsScannerOpen(false)}
          onScan={handleBarcodeScan}
        />
      </div>

      {showAddCustomer && (
        <QuickAddCustomerModal
          onClose={() => setShowAddCustomer(false)}
          onSuccess={(c) => { setCustomers((p) => [...p, c]); setCustomerId(String(c.id)); setShowAddCustomer(false); }}
        />
      )}
    </>
  );
}

// ══════════════════════════════════════════════════════════════
//  QUICK ADD SUPPLIER MODAL
// ══════════════════════════════════════════════════════════════
function QuickAddSupplierModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: (s: Supplier) => void }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!name) { toast.error('Tedarikçi adı zorunludur'); return; }
    if (phone && !validatePhone(phone)) { toast.error('Geçersiz telefon numarası formatı'); return; }
    setIsSubmitting(true);
    try {
      const { data } = await api.post<import('@/lib/types').Supplier>('/suppliers', {
        name, phone: phone || undefined,
      });
      onSuccess(data);
    } catch (e: unknown) {
      const errorMsg = e as { response?: { data?: { message?: string } } };
      toast.error(errorMsg?.response?.data?.message ?? 'Oluşturulamadı');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader><DialogTitle>Hızlı Tedarikçi Ekle</DialogTitle></DialogHeader>
        <div className="flex flex-col gap-3 py-2">
          <div className="form-field"><Label>Tedarikçi Adı *</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Örn: ABC Elektronik" /></div>
          <div className="form-field"><Label>Telefon</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0532 000 0000" /></div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>İptal</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="gap-2">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}Ekle
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ══════════════════════════════════════════════════════════════
//  QUICK ADD CUSTOMER MODAL
// ══════════════════════════════════════════════════════════════
function QuickAddCustomerModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: (c: Customer) => void }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [identityNo, setIdentityNo] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!name || !phone) { toast.error('Ad ve telefon zorunludur'); return; }
    if (!validatePhone(phone)) { toast.error('Geçersiz telefon numarası formatı'); return; }
    setIsSubmitting(true);
    try {
      const { data } = await api.post<import('@/lib/types').Customer>('/customers', {
        name, phone, identity_no: identityNo || undefined,
      });
      onSuccess(data);
    } catch (e: unknown) {
      const errorMsg = e as { response?: { data?: { message?: string } } };
      toast.error(errorMsg?.response?.data?.message ?? 'Oluşturulamadı');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader><DialogTitle>Hızlı Müşteri Ekle</DialogTitle></DialogHeader>
        <div className="flex flex-col gap-3 py-2">
          <div className="form-field"><Label>Ad Soyad *</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ahmet Yılmaz" /></div>
          <div className="form-field"><Label>Telefon *</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0532 000 0000" /></div>
          <div className="form-field"><Label>TC Kimlik (Opsiyonel)</Label><Input value={identityNo} onChange={(e) => setIdentityNo(e.target.value)} placeholder="12345678901" /></div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>İptal</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="gap-2">
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}Ekle
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ══════════════════════════════════════════════════════════════
//  CUSTOMER SELECT MODAL (Satış Tab)
// ══════════════════════════════════════════════════════════════
function CustomerSelectModal({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (c: Customer) => void;
}) {
  const [tab, setTab] = useState<'search' | 'create'>('search');
  const [search, setSearch] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [identityNo, setIdentityNo] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (!open) return;
    setIsLoading(true);
    api.get<{ data: import('@/lib/types').Customer[]; meta: any }>(`/customers?limit=20${search ? `&search=${search}` : ''}`)
      .then((r) => setCustomers(r.data.data ?? []))
      .finally(() => setIsLoading(false));
  }, [open, search]);

  const handleCreate = async () => {
    if (!name || !phone) { toast.error('İsim ve telefon zorunlu'); return; }
    if (!validatePhone(phone)) { toast.error('Geçersiz telefon numarası formatı'); return; }
    setIsCreating(true);
    try {
      const { data } = await api.post<import('@/lib/types').Customer>('/customers', { name, phone, identity_no: identityNo || undefined });
      onSelect(data);
    } catch (e: unknown) {
      const errorMsg = e as { response?: { data?: { message?: string } } };
      toast.error(errorMsg?.response?.data?.message ?? 'Müşteri oluşturulamadı');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Müşteri Seç veya Ekle</DialogTitle>
        </DialogHeader>
        <div className="flex gap-1 rounded-xl border border-border overflow-hidden mb-4">
          <button onClick={() => setTab('search')} className={cn('flex-1 py-2 text-sm font-medium transition-colors', tab === 'search' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted')}>Ara</button>
          <button onClick={() => setTab('create')} className={cn('flex-1 py-2 text-sm font-medium transition-colors', tab === 'create' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted')}>Yeni Kayıt</button>
        </div>

        {tab === 'search' ? (
          <div className="flex flex-col gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="İsim veya telefon..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1 max-h-64 overflow-y-auto">
              {isLoading ? (
                <div className="py-8 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-muted-foreground" /></div>
              ) : customers.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">Müşteri bulunamadı</p>
              ) : customers.map((c) => (
                <button key={c.id} onClick={() => onSelect(c)} className="flex items-center justify-between rounded-xl p-3 text-left hover:bg-accent/40 transition-colors">
                  <div>
                    <p className="font-medium text-sm">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.phone}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Bakiye</p>
                    <p className={cn('text-xs font-semibold', Number(c.balance) > 0 ? 'text-destructive' : 'text-foreground')}>{<Money amount={c.balance} />}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="form-field"><Label>Ad Soyad *</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div className="form-field"><Label>Telefon *</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
            <div className="form-field"><Label>TC Kimlik No (Opsiyonel)</Label><Input value={identityNo} onChange={(e) => setIdentityNo(e.target.value)} /></div>
            <Button onClick={handleCreate} disabled={isCreating} className="gap-2">
              {isCreating ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
              Müşteri Kaydet
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}