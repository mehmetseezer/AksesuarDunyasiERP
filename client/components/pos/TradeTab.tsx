'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { useUndo } from '@/contexts/UndoContext';
import { 
  ArrowRightLeft, 
  Search, 
  Camera, 
  Smartphone, 
  Package, 
  Plus, 
  X, 
  ChevronRight,
  ChevronLeft,
  BadgeCheck,
  Loader2,
  Trash2,
  ShoppingCart
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Money } from '@/components/ui/money';
import { PaginationBar } from '@/components/ui/pagination';
import { cn } from '@/lib/utils';
import api from '@/lib/axios';
import { usePagination } from '@/hooks/usePagination';
import { useDebounce } from '@/hooks/useDebounce';
import { BulkProduct, SingleDevice, Customer, Employee, DeviceCondition } from '@/lib/types';
import { BarcodeScanner } from '@/components/barcode-scanner';
import { ProductCatalog } from './ProductCatalog';
import { CustomerSearchInline } from '@/components/customer-search-inline';

interface TradeInItem {
  imei: string;
  name: string;
  unit_cost: number;
  device_condition: DeviceCondition;
  condition_note?: string;
  capacity?: string;
  warranty?: string;
  battery_health?: number;
}

interface TradeSaleItem {
  product: BulkProduct | SingleDevice;
  type: 'bulk' | 'single';
  quantity: number;
  unit_price: number;
}

export function TradeTab() {
  const { pushUndoAction } = useUndo();
  const [currentStep, setCurrentStep] = useState(1);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerId, setCustomerId] = useState('');
  const [description, setDescription] = useState('');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);

  const [tradeInImei, setTradeInImei] = useState('');
  const [tradeInName, setTradeInName] = useState('');
  const [tradeInCost, setTradeInCost] = useState('');
  const [tradeInCondition, setTradeInCondition] = useState<DeviceCondition>('USED');
  const [tradeInCapacity, setTradeInCapacity] = useState('');
  const [tradeInBatteryHealth, setTradeInBatteryHealth] = useState('');
  const [tradeInWarranty, setTradeInWarranty] = useState('');
  const [tradeInConditionNote, setTradeInConditionNote] = useState('');
  const [tradeInItems, setTradeInItems] = useState<TradeInItem[]>([]);

  const [saleTab, setSaleTab] = useState<'bulk' | 'single'>('bulk');
  const [saleItems, setSaleItems] = useState<TradeSaleItem[]>([]);
  const [paidAmount, setPaidAmount] = useState('');
  const [cashAmount, setCashAmount] = useState('');
  const [cardAmount, setCardAmount] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
  const [isScannerOpen, setIsScannerOpen] = useState(false);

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
    api.get<any>('/customers?limit=100').then((res) => setCustomers(res.data.data ?? []));
  }, []);

  useEffect(() => {
    api.get<any>('/employees?limit=100').then(res => setEmployees(res.data.data || []));
    api.get<any>('/employees/me').then(res => setSelectedEmployeeId(String(res.data.id)));
    reloadLists();
  }, [reloadLists]);

  const addTradeIn = () => {
    if (!tradeInImei || !tradeInName || !tradeInCost) {
      toast.error('Lütfen IMEI, İsim ve Alış Fiyatı alanlarını doldurun');
      return;
    }
    setTradeInItems(prev => [...prev, {
      imei: tradeInImei,
      name: tradeInName,
      unit_cost: parseFloat(tradeInCost),
      device_condition: tradeInCondition,
      capacity: tradeInCapacity || undefined,
      battery_health: tradeInBatteryHealth ? parseInt(tradeInBatteryHealth) : undefined,
      warranty: tradeInWarranty || undefined,
      condition_note: tradeInConditionNote || undefined,
    }]);
    setTradeInImei(''); setTradeInName(''); setTradeInCost('');
    setTradeInCapacity(''); setTradeInBatteryHealth(''); setTradeInWarranty(''); setTradeInConditionNote('');
    setTradeInCondition('USED');
  };

  const addSaleItem = (product: BulkProduct | SingleDevice, type: 'bulk' | 'single') => {
    if (saleItems.some(i => i.product.id === product.id && i.type === type)) return;
    const price = type === 'bulk' ? parseFloat((product as BulkProduct).selling_price) : 0;
    setSaleItems(prev => [...prev, { product, type, quantity: 1, unit_price: price }]);
  };

  const handleBarcodeScan = async (code: string) => {
    try {
      const bulkRes = await api.get<{ data: BulkProduct[] }>(`/bulk-products?search=${code}&limit=1`);
      if (bulkRes.data.data.length > 0) {
        const prod = bulkRes.data.data[0];
        addSaleItem(prod, 'bulk');
        toast.success(`${prod.brand} ${prod.model} eklendi`);
        return;
      }

      const singleRes = await api.get<{ data: SingleDevice[] }>(`/single-devices?search=${code}&limit=1&status=IN_STOCK`);
      if (singleRes.data.data.length > 0) {
        const device = singleRes.data.data[0];
        addSaleItem(device, 'single');
        toast.success(`${device.name} eklendi`);
        return;
      }

      toast.error('Barkod bulunamadı: ' + code);
    } catch (err) {
      toast.error('Barkod okuma hatası');
    }
  };

  const totalIn = tradeInItems.reduce((s, i) => s + i.unit_cost, 0);
  const totalOut = saleItems.reduce((s, i) => s + (i.unit_price * i.quantity), 0);
  const difference = totalOut - totalIn;

  const handleSubmit = async () => {
    if (!customerId) { toast.error('Lütfen bir müşteri seçin'); return; }
    if (tradeInItems.length === 0 && saleItems.length === 0) { toast.error('Takas listesi boş'); return; }
    
    const parsedCash = difference > 0 ? (parseFloat(cashAmount) || 0) : 0;
    const parsedCard = difference > 0 ? (parseFloat(cardAmount) || 0) : 0;
    const totalPaid = parsedCash + parsedCard;

    setIsSubmitting(true);
    try {
      await api.post('/trades', {
        customer_id: parseInt(customerId),
        employee_id: selectedEmployeeId ? parseInt(selectedEmployeeId) : undefined,
        trade_in_items: tradeInItems.map(i => ({
          single_device_imei: i.imei,
          name: i.name,
          unit_cost: i.unit_cost,
          device_condition: i.device_condition,
          condition_note: i.condition_note || undefined,
          capacity: i.capacity || undefined,
          warranty: i.warranty || undefined,
          battery_health: i.battery_health ? parseInt(String(i.battery_health)) : undefined,
          quantity: 1
        })),
        sale_items: saleItems.map(i => ({
          bulk_product_id: i.type === 'bulk' ? i.product.id : undefined,
          single_device_id: i.type === 'single' ? i.product.id : undefined,
          quantity: i.quantity,
          unit_price: i.unit_price
        })),
        paid_amount: totalPaid,
        cash_amount: parsedCash,
        card_amount: parsedCard,
        description: description || undefined
      });
      pushUndoAction('Takas işlemi başarıyla tamamlandı!', () => {
        reloadLists();
      });
      setTradeInItems([]); 
      setSaleItems([]); 
      setCustomerId(''); 
      setPaidAmount(''); 
      setCashAmount('');
      setCardAmount('');
      setDescription('');
      setSelectedCustomer(null);
      setCurrentStep(1);
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? 'Hata oluştu');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto font-sans">
      <div className="flex items-center justify-between p-1 bg-slate-100/80 rounded-2xl border border-slate-200/50 backdrop-blur-sm max-w-3xl mx-auto w-full mb-4">
        {[
          { step: 1, label: 'Alınan Cihaz', desc: 'Müşteriden Gelen', icon: ArrowRightLeft },
          { step: 2, label: 'Verilen Ürün', desc: 'Stoktan Giden', icon: ShoppingCart },
          { step: 3, label: 'Özet & Onay', desc: 'Son Durum ve Ödeme', icon: BadgeCheck }
        ].map((item) => {
          const Icon = item.icon;
          const isActive = currentStep === item.step;
          const isDone = currentStep > item.step;
          return (
            <button
              key={item.step}
              onClick={() => setCurrentStep(item.step)}
              className={cn(
                'flex-1 flex items-center justify-center gap-3 py-3 px-2 sm:px-4 rounded-xl transition-all duration-300',
                isActive 
                  ? 'bg-white text-primary shadow-sm border border-slate-200/50 font-bold scale-[1.02]' 
                  : isDone
                    ? 'text-emerald-600 hover:text-emerald-700 hover:bg-white/40 font-semibold'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-white/40 font-semibold'
              )}
            >
              <div className={cn(
                'h-8 w-8 rounded-lg flex items-center justify-center text-xs font-black transition-colors',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : isDone
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-200/60 text-slate-600'
              )}>
                {isDone ? '✓' : item.step}
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-black leading-none">{item.label}</span>
                <span className="text-[10px] opacity-60 leading-none mt-1 font-bold">{item.desc}</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="animate-fade-in-up">
        {currentStep === 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
            <Card className="border-border/60 shadow-sm overflow-hidden">
              <CardHeader className="pb-4 border-b border-border/60 bg-muted/5">
                <CardTitle className="flex items-center gap-2 text-base font-bold">
                  <ArrowRightLeft className="h-5 w-5 text-warning" />
                  Alınan Cihaz Bilgileri (Müşteriden Gelen)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 flex flex-col gap-5">
                <div className="grid grid-cols-1 gap-4">
                  <div className="form-field">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">IMEI / Seri No *</Label>
                    <Input placeholder="IMEI Girin" value={tradeInImei} onChange={(e) => setTradeInImei(e.target.value)} className="h-11 font-mono font-bold mt-1" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="form-field">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Cihaz Adı / Model *</Label>
                    <Input placeholder="iPhone 12 Pro..." value={tradeInName} onChange={(e) => setTradeInName(e.target.value)} className="h-11 font-bold mt-1" />
                  </div>
                  <div className="form-field">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Hafıza</Label>
                    <Select value={tradeInCapacity} onValueChange={setTradeInCapacity}>
                      <SelectTrigger className="h-11 font-bold bg-white mt-1"><SelectValue placeholder="Seç" /></SelectTrigger>
                      <SelectContent>
                        {['64GB', '128GB', '256GB', '512GB', '1TB'].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="form-field">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Batarya (%)</Label>
                    <Input type="number" placeholder="87" value={tradeInBatteryHealth} onChange={(e) => setTradeInBatteryHealth(e.target.value)} className="h-11 font-bold mt-1" />
                  </div>
                  <div className="form-field">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Garanti</Label>
                    <Input placeholder="12 Ay" value={tradeInWarranty} onChange={(e) => setTradeInWarranty(e.target.value)} className="h-11 font-bold mt-1" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="form-field">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Kozmetik Durum</Label>
                    <Select value={tradeInCondition} onValueChange={(val) => setTradeInCondition(val as DeviceCondition)}>
                      <SelectTrigger className="h-11 font-bold bg-white mt-1"><SelectValue placeholder="Seç" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NEW">Sıfır</SelectItem>
                        <SelectItem value="USED">İkinci El</SelectItem>
                        <SelectItem value="DISPLAY">Teşhir</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="form-field">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Durum Notu</Label>
                    <Input placeholder="Örn: Çizik yok, tamirsiz..." value={tradeInConditionNote} onChange={(e) => setTradeInConditionNote(e.target.value)} className="h-11 font-bold mt-1" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="form-field">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Müşteriye Ödenecek / Alış Fiyatı (₺) *</Label>
                    <Input type="number" placeholder="0.00" value={tradeInCost} onChange={(e) => setTradeInCost(e.target.value)} className="h-11 font-black mt-1" />
                  </div>
                  <div className="form-field flex items-end">
                    <Button onClick={addTradeIn} className="w-full h-11 font-black gap-2 shadow-sm rounded-xl" variant="secondary">
                      <Plus className="h-4 w-4" /> LİSTEYE EKLE
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/60 shadow-sm overflow-hidden bg-slate-50/40">
              <CardHeader className="py-4 border-b border-border/60 bg-white">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-slate-800 flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-warning" />
                  Alınan Cihazlar Listesi
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 flex flex-col gap-4">
                {tradeInItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
                    <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                      <Smartphone className="h-6 w-6" />
                    </div>
                    <p className="text-xs font-bold text-slate-800">Cihaz Eklenmedi</p>
                    <p className="text-[11px] text-slate-400 mt-1 max-w-[200px] leading-normal font-semibold">Takas için alınan cihaz bilgilerini sol taraftaki formdan doldurup ekleyin.</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                    {tradeInItems.map((item, i) => (
                      <div key={i} className="bg-white border border-slate-200/80 rounded-2xl p-4 flex justify-between items-start shadow-sm relative group">
                        <div className="min-w-0 pr-6">
                          <p className="text-xs font-bold text-slate-800 truncate">{item.name}</p>
                          <p className="text-[10px] font-mono text-slate-400 mt-0.5">IMEI: {item.imei}</p>
                          {(item.capacity || item.device_condition || item.battery_health) && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {item.capacity && <Badge variant="secondary" className="px-1.5 py-0 text-[8px] font-bold h-4 bg-slate-100 text-slate-600 border-none">{item.capacity}</Badge>}
                              {item.device_condition && <Badge variant="outline" className="px-1.5 py-0 text-[8px] font-bold h-4 border-slate-200 text-slate-500">{item.device_condition === 'NEW' ? 'Sıfır' : item.device_condition === 'USED' ? 'İkinci El' : 'Teşhir'}</Badge>}
                              {item.battery_health && <span className="text-[9px] font-bold text-emerald-600">🔋 %{item.battery_health}</span>}
                            </div>
                          )}
                          <div className="mt-2 text-xs font-bold text-warning"><Money amount={item.unit_cost} /></div>
                        </div>
                        <button onClick={() => setTradeInItems(prev => prev.filter((_, idx) => idx !== i))} className="text-slate-400 hover:text-destructive absolute top-4 right-4 transition-colors">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                
                <div className="border-t border-slate-200/60 pt-4 mt-auto">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] font-black uppercase text-slate-400">Toplam Gelen</span>
                    <span className="font-bold text-lg text-warning"><Money amount={totalIn} /></span>
                  </div>
                  <Button 
                    onClick={() => setCurrentStep(2)} 
                    className="w-full h-12 font-black rounded-xl gap-2 shadow-lg shadow-primary/20"
                  >
                    Verilen Ürün Seçimi <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {currentStep === 2 && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
            <Card className="border-border/60 shadow-sm overflow-hidden">
              <CardHeader className="pb-4 border-b border-border/60 bg-muted/5">
                <CardTitle className="flex items-center gap-2 text-base font-bold">
                  <ShoppingCart className="h-5 w-5 text-primary" />
                  Verilen Ürün (Stoktan Giden)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 flex flex-col gap-6">
                <ProductCatalog 
                  search={search}
                  setSearch={setSearch}
                  productView={saleTab}
                  setProductView={setSaleTab}
                  isLoading={isLoadingBulk || isLoadingSingle}
                  bulkProducts={bulkProducts}
                  bulkMeta={bulkMeta}
                  bulkPage={bulkPage}
                  goBulkToPage={goBulkToPage}
                  singleDevices={singleDevices}
                  singleMeta={singleMeta}
                  singlePage={singlePage}
                  goSingleToPage={goSingleToPage}
                  onAddBulk={(p) => addSaleItem(p, 'bulk')}
                  onAddSingle={(p) => addSaleItem(p, 'single')}
                  onSearchKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      if (saleTab === 'bulk' && bulkProducts.length === 1) {
                        addSaleItem(bulkProducts[0], 'bulk');
                        setSearch('');
                      } else if (saleTab === 'single' && singleDevices.length === 1) {
                        addSaleItem(singleDevices[0], 'single');
                        setSearch('');
                      }
                    }
                  }}
                  onOpenScanner={() => setIsScannerOpen(true)}
                  cartItems={saleItems}
                />
              </CardContent>
            </Card>

            <Card className="border-border/60 shadow-sm overflow-hidden bg-slate-50/40">
              <CardHeader className="py-4 border-b border-border/60 bg-white">
                <CardTitle className="text-xs font-black uppercase tracking-widest text-slate-800 flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4 text-primary" />
                  Giden Ürünler (Sepet)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 flex flex-col gap-4">
                {saleItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
                    <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                      <ShoppingCart className="h-6 w-6" />
                    </div>
                    <p className="text-xs font-bold text-slate-800">Ürün Seçilmedi</p>
                    <p className="text-[11px] text-slate-400 mt-1 max-w-[200px] leading-normal font-semibold">Müşteriye verilecek ürünleri sol taraftaki katalogdan seçerek ekleyin.</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                    {saleItems.map((item, i) => (
                      <div key={i} className="bg-white border border-slate-200/80 rounded-2xl p-4 flex justify-between items-start shadow-sm relative">
                        <div className="min-w-0 pr-6 flex-1">
                          <p className="text-xs font-bold text-slate-800 truncate">{item.type === 'bulk' ? `${(item.product as BulkProduct).brand} ${(item.product as BulkProduct).model}` : (item.product as SingleDevice).name}</p>
                          <div className="mt-3 flex items-center justify-between gap-2">
                            <span className="text-[10px] text-slate-400 font-black uppercase">Satış Fiyatı (₺):</span>
                            <Input 
                              type="number" 
                              value={item.unit_price} 
                              onChange={(e) => {
                                const val = parseFloat(e.target.value) || 0;
                                setSaleItems(prev => prev.map((it, idx) => idx === i ? { ...it, unit_price: val } : it));
                              }} 
                              className="h-8 w-24 text-xs font-bold text-right bg-slate-50 border-slate-200" 
                            />
                          </div>
                        </div>
                        <button onClick={() => setSaleItems(prev => prev.filter((_, idx) => idx !== i))} className="text-slate-400 hover:text-destructive absolute top-4 right-4 transition-colors">
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                
                <div className="border-t border-slate-200/60 pt-4 mt-auto">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[10px] font-black uppercase text-slate-400">Toplam Giden</span>
                    <span className="font-bold text-lg text-primary"><Money amount={totalOut} /></span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Button onClick={() => setCurrentStep(1)} variant="outline" className="h-12 font-bold rounded-xl gap-1">
                      <ChevronLeft className="h-4 w-4" /> Alınan Cihaz
                    </Button>
                    <Button 
                      onClick={() => setCurrentStep(3)} 
                      className="h-12 font-black rounded-xl gap-1 shadow-lg shadow-primary/20"
                    >
                      Özet & Onay <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {currentStep === 3 && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6">
            <div className="flex flex-col gap-6">
              <Card className="border-border/60 shadow-sm overflow-hidden bg-white">
                <CardHeader className="py-4 border-b border-border/60 bg-amber-50/10">
                  <CardTitle className="text-xs font-black uppercase tracking-widest text-amber-700 flex items-center gap-2">
                    <ArrowRightLeft className="h-4 w-4" /> Müşteriden Alınan Cihazlar
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  {tradeInItems.length === 0 ? (
                    <p className="text-xs font-semibold text-slate-400 italic py-2">Alınan cihaz bilgisi girilmedi.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {tradeInItems.map((item, i) => (
                        <div key={i} className="py-3 flex justify-between items-center text-xs">
                          <div>
                            <p className="font-bold text-slate-800">{item.name}</p>
                            <p className="text-[10px] font-mono text-slate-400 mt-0.5">IMEI: {item.imei}</p>
                          </div>
                          <span className="font-bold text-warning"><Money amount={item.unit_cost} /></span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="border-border/60 shadow-sm overflow-hidden bg-white">
                <CardHeader className="py-4 border-b border-border/60 bg-primary/5">
                  <CardTitle className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2">
                    <ShoppingCart className="h-4 w-4" /> Stoktan Verilen Ürünler
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  {saleItems.length === 0 ? (
                    <p className="text-xs font-semibold text-slate-400 italic py-2">Verilen ürün seçilmedi.</p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {saleItems.map((item, i) => (
                        <div key={i} className="py-3 flex justify-between items-center text-xs">
                          <div>
                            <p className="font-bold text-slate-800">{item.type === 'bulk' ? `${(item.product as BulkProduct).brand} ${(item.product as BulkProduct).model}` : (item.product as SingleDevice).name}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5 font-semibold">{item.type === 'bulk' ? 'Toptan Ürün' : 'Tekil Cihaz'}</p>
                          </div>
                          <span className="font-bold text-primary"><Money amount={item.unit_price} /></span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
              
              <Button onClick={() => setCurrentStep(2)} variant="outline" className="h-12 font-bold rounded-xl w-fit gap-1 mr-auto">
                <ChevronLeft className="h-4 w-4" /> Ürün Seçimini Düzenle
              </Button>
            </div>

            <Card className="border-border/60 shadow-sm bg-primary/5 border-primary/20">
              <CardContent className="p-6 flex flex-col gap-5">
                <div className="flex flex-col gap-2 border-b border-primary/10 pb-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-black uppercase text-slate-400">Verilenler (Giden)</span>
                    <span className="font-bold text-slate-700"><Money amount={totalOut} /></span>
                  </div>
                  <div className="flex justify-between items-center text-xs mt-1">
                    <span className="font-black uppercase text-slate-400">Alınanlar (Gelen)</span>
                    <span className="font-bold text-warning"><Money amount={totalIn} /></span>
                  </div>
                  
                  <div className="border-t border-primary/10 mt-3 pt-3 flex flex-col gap-1">
                    <span className="text-[10px] font-black uppercase text-primary">Hesaplanan Bakiye</span>
                    {difference > 0 ? (
                      <div className="flex flex-col">
                        <span className="font-black text-2xl text-primary tracking-tighter"><Money amount={difference} /></span>
                        <span className="text-[9px] font-bold text-primary uppercase mt-0.5">Müşteriden Alınacak Fark</span>
                      </div>
                    ) : difference < 0 ? (
                      <div className="flex flex-col">
                        <span className="font-black text-2xl text-emerald-600 tracking-tighter"><Money amount={Math.abs(difference)} /></span>
                        <span className="text-[9px] font-bold text-emerald-600 uppercase mt-0.5">Müşteriye Ödenecek Fark</span>
                      </div>
                    ) : (
                      <div className="flex flex-col">
                        <span className="font-black text-2xl text-slate-800 tracking-tighter">₺0,00</span>
                        <span className="text-[9px] font-bold text-slate-400 uppercase mt-0.5">Kafa Kafaya Takas (Fark Yok)</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="form-field">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1 block">Müşteri Seçin *</Label>
                    <CustomerSearchInline 
                      selectedCustomer={selectedCustomer} 
                      onSelect={(c) => {
                        setSelectedCustomer(c);
                        setCustomerId(c ? String(c.id) : '');
                      }} 
                    />
                  </div>
                  
                  {difference > 0 ? (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="form-field">
                        <div className="flex items-center justify-between">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Alınan Nakit (₺)</Label>
                          <Button 
                            variant="link" 
                            size="sm" 
                            className="h-auto text-[10px] font-bold p-0 text-primary hover:no-underline" 
                            onClick={() => {
                              setCashAmount(difference.toFixed(2));
                              setCardAmount('0');
                            }}
                          >
                            TAMAMI
                          </Button>
                        </div>
                        <Input 
                          type="number" 
                          value={cashAmount} 
                          onChange={(e) => setCashAmount(e.target.value)} 
                          className="h-11 text-right font-black text-lg bg-white rounded-xl mt-1" 
                          placeholder="0.00" 
                        />
                      </div>
                      <div className="form-field">
                        <div className="flex items-center justify-between">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Alınan Kart (₺)</Label>
                          <Button 
                            variant="link" 
                            size="sm" 
                            className="h-auto text-[10px] font-bold p-0 text-primary hover:no-underline" 
                            onClick={() => {
                              setCardAmount(difference.toFixed(2));
                              setCashAmount('0');
                            }}
                          >
                            TAMAMI
                          </Button>
                        </div>
                        <Input 
                          type="number" 
                          value={cardAmount} 
                          onChange={(e) => setCardAmount(e.target.value)} 
                          className="h-11 text-right font-black text-lg bg-white rounded-xl mt-1" 
                          placeholder="0.00" 
                        />
                      </div>
                    </div>
                  ) : difference < 0 ? (
                    <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl border border-emerald-200 text-xs font-semibold">
                      Müşteriye Nakit Geri Ödeme: ₺{Math.abs(difference).toLocaleString('tr-TR')} (Kasa bakiyesinden otomatik düşecektir)
                    </div>
                  ) : (
                    <div className="bg-slate-50 text-slate-600 p-4 rounded-xl border border-slate-200 text-xs font-semibold">
                      Kafa kafaya takas. Ödeme alınmayacak veya yapılmayacak.
                    </div>
                  )}
                  
                  <div className="form-field">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Personel</Label>
                    <Select value={selectedEmployeeId} onValueChange={setSelectedEmployeeId}>
                      <SelectTrigger className="h-10 font-bold rounded-xl bg-white mt-1"><SelectValue placeholder="Personel" /></SelectTrigger>
                      <SelectContent>
                        {employees.map(e => <SelectItem key={e.id} value={String(e.id)}>{e.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="form-field">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">İşlem Notu / Açıklama</Label>
                    <Input placeholder="İşlem detayları..." value={description} onChange={(e) => setDescription(e.target.value)} className="h-11 font-semibold rounded-xl bg-white mt-1" />
                  </div>

                  <Button className="w-full h-14 text-sm font-black shadow-lg shadow-primary/20 rounded-xl mt-4 gap-2" onClick={handleSubmit} disabled={isSubmitting}>
                    {isSubmitting ? (
                      <Loader2 className="h-6 w-6 animate-spin" />
                    ) : (
                      <>
                        <BadgeCheck className="h-6 w-6" /> TAKASI TAMAMLA
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <BarcodeScanner open={isScannerOpen} onClose={() => setIsScannerOpen(false)} onScan={handleBarcodeScan} />
    </div>
  );
}
