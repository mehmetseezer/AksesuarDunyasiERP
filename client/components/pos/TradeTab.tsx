'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { 
  ArrowRightLeft, 
  Search, 
  Camera, 
  Smartphone, 
  Package, 
  Plus, 
  X, 
  ChevronRight,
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
  const [customers, setCustomers] = useState<Customer[]>([]);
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
        paid_amount: parseFloat(paidAmount) || 0,
        description: description || undefined
      });
      toast.success('Takas işlemi başarıyla tamamlandı!');
      setTradeInItems([]); setSaleItems([]); setCustomerId(''); setPaidAmount(''); setDescription('');
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? 'Hata oluştu');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_400px] animate-fade-in-up">
      <div className="flex flex-col gap-6">
        {/* Trade In - Customer Device */}
        <Card className="border-border/60 shadow-sm overflow-hidden">
          <CardHeader className="pb-4 border-b border-border/60 bg-muted/5">
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              <ArrowRightLeft className="h-5 w-5 text-warning" />
              Alınan Cihaz (Müşteriden Gelen)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-4">
              <div className="form-field">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">IMEI / Seri No *</Label>
                <Input placeholder="IMEI Girin" value={tradeInImei} onChange={(e) => setTradeInImei(e.target.value)} className="h-11 font-mono font-bold" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="form-field">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Cihaz Adı *</Label>
                <Input placeholder="iPhone 12 Pro..." value={tradeInName} onChange={(e) => setTradeInName(e.target.value)} className="h-11 font-bold" />
              </div>
              <div className="form-field">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Hafıza</Label>
                <Select value={tradeInCapacity} onValueChange={setTradeInCapacity}>
                  <SelectTrigger className="h-11 font-bold bg-white"><SelectValue placeholder="Seç" /></SelectTrigger>
                  <SelectContent>
                    {['64GB', '128GB', '256GB', '512GB', '1TB'].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="form-field">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Batarya (%)</Label>
                <Input type="number" placeholder="87" value={tradeInBatteryHealth} onChange={(e) => setTradeInBatteryHealth(e.target.value)} className="h-11 font-bold" />
              </div>
              <div className="form-field">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Garanti</Label>
                <Input placeholder="12 Ay" value={tradeInWarranty} onChange={(e) => setTradeInWarranty(e.target.value)} className="h-11 font-bold" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="form-field">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Kozmetik Durum</Label>
                <Select value={tradeInCondition} onValueChange={(val) => setTradeInCondition(val as DeviceCondition)}>
                  <SelectTrigger className="h-11 font-bold bg-white"><SelectValue placeholder="Seç" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NEW">Sıfır</SelectItem>
                    <SelectItem value="USED">İkinci El</SelectItem>
                    <SelectItem value="DISPLAY">Teşhir</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="form-field">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Durum Notu</Label>
                <Input placeholder="Örn: Çizik yok, tamirsiz..." value={tradeInConditionNote} onChange={(e) => setTradeInConditionNote(e.target.value)} className="h-11 font-bold" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <div className="form-field">
                 <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Alış Fiyatı (₺) *</Label>
                 <Input type="number" placeholder="0.00" value={tradeInCost} onChange={(e) => setTradeInCost(e.target.value)} className="h-11 font-bold" />
               </div>
               <div className="form-field flex items-end">
                 <Button onClick={addTradeIn} className="w-full h-11 font-bold gap-2" variant="secondary"><Plus className="h-4 w-4" /> LİSTEYE EKLE</Button>
               </div>
            </div>

            {tradeInItems.length > 0 && (
              <div className="mt-4 border rounded-2xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-muted/50 border-b">
                    <tr>
                      <th className="px-4 py-3 font-bold text-[10px] uppercase tracking-widest">Cihaz</th>
                      <th className="px-4 py-3 font-bold text-[10px] uppercase tracking-widest">IMEI</th>
                      <th className="px-4 py-3 font-bold text-[10px] uppercase tracking-widest">Tutar</th>
                      <th className="px-4 py-3 w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {tradeInItems.map((item, i) => (
                      <tr key={i} className="hover:bg-muted/20 transition-colors">
                        <td className="px-4 py-3 font-bold">
                          <div>{item.name}</div>
                          {(item.capacity || item.device_condition || item.battery_health) ? (
                            <div className="text-[10px] text-muted-foreground flex items-center gap-1.5 mt-1 font-medium">
                              {item.capacity && <Badge variant="secondary" className="px-1 py-0 text-[9px] font-bold h-4 bg-slate-100 text-slate-800 border-none">{item.capacity}</Badge>}
                              {item.device_condition && <Badge variant="outline" className="px-1 py-0 text-[9px] font-bold h-4 border-slate-200 text-slate-700">{item.device_condition === 'NEW' ? 'Sıfır' : item.device_condition === 'USED' ? 'İkinci El' : 'Teşhir'}</Badge>}
                              {item.battery_health && <span className="opacity-75">Pil: %{item.battery_health}</span>}
                            </div>
                          ) : null}
                        </td>
                        <td className="px-4 py-3 font-mono opacity-60">{item.imei}</td>
                        <td className="px-4 py-3 font-bold"><Money amount={item.unit_cost} /></td>
                        <td className="px-4 py-3"><button onClick={() => setTradeInItems(prev => prev.filter((_, idx) => idx !== i))} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Trade Out - Shop Inventory */}
        <Card className="border-border/60 shadow-sm overflow-hidden">
          <CardHeader className="pb-4 border-b border-border/60 bg-muted/5">
            <CardTitle className="flex items-center gap-2 text-base font-bold">
              <ShoppingCart className="h-5 w-5 text-primary" />
              Verilen Ürün (Stoktan Giden)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 flex flex-col gap-5">
             <div className="flex p-1 bg-muted/30 rounded-2xl border border-border/40 backdrop-blur-sm">
                <button onClick={() => setSaleTab('bulk')} className={cn('flex-1 py-2.5 text-[11px] font-bold uppercase tracking-widest transition-all rounded-xl', saleTab === 'bulk' ? 'bg-white text-primary shadow-sm border border-border/50' : 'text-muted-foreground hover:text-foreground')}>TOPTAN ÜRÜN</button>
                <button onClick={() => setSaleTab('single')} className={cn('flex-1 py-2.5 text-[11px] font-bold uppercase tracking-widest transition-all rounded-xl', saleTab === 'single' ? 'bg-white text-primary shadow-sm border border-border/50' : 'text-muted-foreground hover:text-foreground')}>TEKİL CİHAZ</button>
             </div>

             <div className="space-y-4">
                <div className="relative group">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Ürün ara..." className="pl-9 h-11 font-bold rounded-xl" value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[240px] overflow-y-auto p-2 border rounded-2xl bg-muted/10">
                  {saleTab === 'bulk' ? (
                    bulkProducts.map(p => (
                      <button key={p.id} onClick={() => addSaleItem(p, 'bulk')} className="text-left p-3 rounded-xl border bg-white hover:border-primary/40 transition-all">
                        <p className="font-black text-xs truncate">{p.brand} {p.model}</p>
                        <Money amount={p.selling_price} valueClassName="text-xs font-bold text-primary" />
                      </button>
                    ))
                  ) : (
                    singleDevices.map(p => (
                      <button key={p.id} onClick={() => addSaleItem(p, 'single')} className="text-left p-3 rounded-xl border bg-white hover:border-primary/40 transition-all">
                        <p className="font-black text-xs truncate">{p.name}</p>
                        <p className="text-[10px] font-mono opacity-60">{p.imei}</p>
                      </button>
                    ))
                  )}
                </div>
             </div>

             {saleItems.length > 0 && (
               <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Gidecek Ürünler</Label>
                  <div className="divide-y border rounded-2xl overflow-hidden bg-white">
                    {saleItems.map((item, i) => (
                      <div key={i} className="flex items-center justify-between p-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold truncate">{item.type === 'bulk' ? `${(item.product as BulkProduct).brand} ${(item.product as BulkProduct).model}` : (item.product as SingleDevice).name}</p>
                          <Money amount={item.unit_price} valueClassName="text-[10px] font-bold text-primary" />
                        </div>
                        <div className="flex items-center gap-3">
                          <Input 
                            type="number" 
                            value={item.unit_price} 
                            onChange={(e) => {
                              const val = parseFloat(e.target.value) || 0;
                              setSaleItems(prev => prev.map((it, idx) => idx === i ? { ...it, unit_price: val } : it));
                            }} 
                            className="h-8 w-24 text-xs font-bold text-right" 
                          />
                          <button onClick={() => setSaleItems(prev => prev.filter((_, idx) => idx !== i))} className="text-muted-foreground hover:text-destructive"><X className="h-4 w-4" /></button>
                        </div>
                      </div>
                    ))}
                  </div>
               </div>
             )}
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-4">
        <Card className="border-border/60 shadow-sm bg-primary/5 border-primary/20">
          <CardContent className="p-5 flex flex-col gap-4">
             <div className="flex flex-col gap-1 border-b border-primary/10 pb-3">
                <div className="flex justify-between items-baseline">
                  <span className="text-[10px] font-black text-muted-foreground uppercase">Verilenler</span>
                  <Money amount={totalOut} valueClassName="text-sm font-bold" />
                </div>
                <div className="flex justify-between items-baseline">
                  <span className="text-[10px] font-black text-muted-foreground uppercase">Alınanlar</span>
                  <Money amount={totalIn} valueClassName="text-sm font-bold text-warning" />
                </div>
                <div className="flex justify-between items-baseline mt-2 pt-2 border-t border-primary/10">
                  <span className="text-[10px] font-bold text-primary uppercase">Fark (Müşteriden Alınacak)</span>
                  <span className="font-bold text-2xl text-primary tracking-tighter"><Money amount={difference} /></span>
                </div>
             </div>

             <div className="space-y-4">
                <div className="form-field"><Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Müşteri Seçin *</Label>
                  <Select value={customerId} onValueChange={setCustomerId}>
                    <SelectTrigger className="h-11 font-bold rounded-xl bg-white"><SelectValue placeholder="Müşteri Seçin" /></SelectTrigger>
                    <SelectContent>{customers.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.name} ({c.phone})</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="form-field">
                  <div className="flex items-center justify-between">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Alınan Nakit (₺)</Label>
                    <Button variant="link" size="sm" className="h-auto text-[10px] font-bold p-0 text-primary" onClick={() => setPaidAmount(Math.max(0, difference).toFixed(2))}>TAMAMINI ÖDE</Button>
                  </div>
                  <Input type="number" value={paidAmount} onChange={(e) => setPaidAmount(e.target.value)} className="h-11 text-right font-bold text-lg bg-white rounded-xl" placeholder="0.00" />
                </div>
                <div className="form-field"><Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Personel</Label>
                  <Select value={selectedEmployeeId} onValueChange={setSelectedEmployeeId}>
                    <SelectTrigger className="h-10 font-bold rounded-xl bg-white"><SelectValue placeholder="Personel" /></SelectTrigger>
                    <SelectContent>{employees.map(e => <SelectItem key={e.id} value={String(e.id)}>{e.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <Button className="w-full h-14 text-sm font-bold shadow-lg shadow-primary/20 rounded-xl" onClick={handleSubmit} disabled={isSubmitting}>
                   {isSubmitting ? <Loader2 className="h-6 w-6 animate-spin" /> : <div className="flex items-center gap-2"><BadgeCheck className="h-6 w-6" /> TAKASI TAMAMLA</div>}
                </Button>
             </div>
          </CardContent>
        </Card>
      </div>

      <BarcodeScanner open={isScannerOpen} onClose={() => setIsScannerOpen(false)} onScan={handleBarcodeScan} />
    </div>
  );
}
