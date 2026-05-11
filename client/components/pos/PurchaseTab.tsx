'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { 
  ArrowDownCircle, 
  Smartphone, 
  Package, 
  Plus, 
  Search, 
  Camera, 
  ChevronRight,
  BadgeCheck,
  Loader2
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
import { useSettings } from '@/contexts/SettingsContext';
import { BulkProduct, SingleDevice, Customer, Supplier, Employee } from '@/lib/types';
import { BarcodeScanner } from '@/components/barcode-scanner';
import { SupplierFormModal } from '@/components/supplier-form-modal';
import { CustomerFormModal } from '@/components/customer-form-modal';

export function PurchaseTab() {
  const { usdRate } = useSettings();
  const [purchaseType, setPurchaseType] = useState<'bulk' | 'single'>('single');
  const [sourceType, setSourceType] = useState<'supplier' | 'customer' | ''>('');
  const [supplierId, setSupplierId] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);

  const [imei, setImei] = useState('');
  const [deviceName, setDeviceName] = useState('');
  const [condition, setCondition] = useState('USED');
  const [conditionNote, setConditionNote] = useState('');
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
  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [showCustomerModal, setShowCustomerModal] = useState(false);

  const {
    data: bulkProducts,
    meta: bulkMeta,
    page: bulkPage,
    isLoading: isLoadingBulk,
    goToPage: goBulkToPage
  } = usePagination<BulkProduct>('/bulk-products', { search: purchaseType === 'bulk' ? debouncedSearch : undefined }, { initialLimit: 8 });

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

  const currentTotal = purchaseType === 'single' ? (parseFloat(unitCost) || 0) : (parseFloat(newUnitCost) || 0) * (parseInt(newQty) || 1);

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
        
        await api.post('/purchases', {
          items: [{
            single_device_imei: imei,
            name: deviceName,
            device_condition: condition,
            condition_note: conditionNote || undefined,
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
          paid_amount_usd: paymentCurrency === 'USD' ? paid : undefined,
          cost_currency: costCurrency,
          payment_currency: paymentCurrency,
          description: description || undefined,
        });
      } else {
        if (!isNewBulk && !selectedBulkProductId) { toast.error('Lütfen bir ürün seçin'); setIsSubmitting(false); return; }
        
        await api.post('/purchases', {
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
          paid_amount_usd: paymentCurrency === 'USD' ? paid : undefined,
          payment_currency: paymentCurrency,
          cost_currency: costCurrency,
          description: description || undefined,
        });
      }
      
      toast.success('Alım başarıyla kaydedildi!');
      setImei(''); setDeviceName(''); setCondition('USED'); setBatteryHealth(''); setUnitCost(''); setPaidAmount('');
      setCapacity(''); setWarranty('');
      setSelectedBulkProductId(''); setNewQty('1'); setNewUnitCost('');
      setNewBulkBrand(''); setNewBulkModel(''); setNewBulkCategory(''); setIsNewBulk(false);
      setDescription('');
      reloadLists();
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? 'Alım oluşturulamadı');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card className="group/card flex flex-col gap-6 overflow-hidden rounded-xl bg-card py-6 text-sm text-card-foreground ring-1 ring-foreground/10 has-[>img:first-child]:pt-0 data-[size=sm]:gap-4 data-[size=sm]:py-4 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl border-border/60 shadow-sm">
        <CardHeader className="pb-0 border-none px-6">
          <CardTitle className="flex items-center gap-2 text-lg font-bold">
            <ArrowDownCircle className="h-5 w-5 text-primary" />
            Cihaz / Ürün Alımı
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 flex flex-col gap-5">
          <div className="flex rounded-xl border border-border overflow-hidden">
            <button onClick={() => setPurchaseType('single')} className={cn('flex-1 py-2 text-sm font-medium transition-colors', purchaseType === 'single' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted')}>
              <Smartphone className="h-4 w-4 inline mr-1.5" />Tekil Cihaz
            </button>
            <button onClick={() => { setPurchaseType('bulk'); setSourceType('supplier'); setCustomerId(''); }} className={cn('flex-1 py-2 text-sm font-medium transition-colors', purchaseType === 'bulk' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted')}>
              <Package className="h-4 w-4 inline mr-1.5" />Toptan Ürün
            </button>
          </div>

          <div className="grid gap-4">
            {purchaseType === 'single' ? (
              <>
                <div className="form-field"><Label className="text-xs font-semibold">IMEI / Seri No *</Label><Input placeholder="35678..." value={imei} onChange={(e) => setImei(e.target.value)} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="form-field"><Label className="text-xs font-semibold">Cihaz Adı *</Label><Input placeholder="iPhone 13 Pro" value={deviceName} onChange={(e) => setDeviceName(e.target.value)} /></div>
                  <div className="form-field"><Label className="text-xs font-semibold">Hafıza</Label>
                    <Select value={capacity} onValueChange={setCapacity}>
                      <SelectTrigger className="h-10"><SelectValue placeholder="Seç" /></SelectTrigger>
                      <SelectContent>
                        {['64GB', '128GB', '256GB', '512GB', '1TB'].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="form-field"><Label className="text-xs font-semibold">Batarya (%)</Label><Input type="number" placeholder="87" value={batteryHealth} onChange={(e) => setBatteryHealth(e.target.value)} /></div>
                  <div className="form-field"><Label className="text-xs font-semibold">Garanti</Label><Input placeholder="12 Ay" value={warranty} onChange={(e) => setWarranty(e.target.value)} /></div>
                </div>
                <div className="form-field">
                  <Label className="text-xs font-semibold">Kozmetik Durum</Label>
                  <Select value={condition} onValueChange={setCondition}>
                    <SelectTrigger className="h-10"><SelectValue placeholder="Seç" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NEW">Sıfır</SelectItem>
                      <SelectItem value="USED">İkinci El</SelectItem>
                      <SelectItem value="DISPLAY">Teşhir</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="form-field"><Label className="text-xs font-semibold">Durum Notu</Label><Input placeholder="Örn: Çizik yok, tamirsiz..." value={conditionNote} onChange={(e) => setConditionNote(e.target.value)} /></div>
                
                <div className="form-field">
                  <div className="flex items-center justify-between mb-1">
                    <Label className="text-xs font-semibold">Alış Fiyatı ({costCurrency}) *</Label>
                    <div className="flex items-center gap-1">
                      <Button variant="outline" size="sm" className={cn("h-6 text-[10px] px-2", costCurrency === 'TL' && "bg-primary text-primary-foreground")} onClick={() => { setCostCurrency('TL'); setPaymentCurrency('TL'); }}>TL</Button>
                      <Button variant="outline" size="sm" className={cn("h-6 text-[10px] px-2", costCurrency === 'USD' && "bg-primary text-primary-foreground")} onClick={() => {
                        if (Number(usdRate) <= 1) { toast.error('Dolar kuru ayarlanmamış!'); return; }
                        setCostCurrency('USD'); setPaymentCurrency('USD');
                      }}>USD</Button>
                    </div>
                  </div>
                  <Input type="number" placeholder="0.00" value={unitCost} onChange={(e) => setUnitCost(e.target.value)} />
                </div>
              </>
            ) : (
              <>
                <div className="form-field">
                  <div className="flex items-center justify-between mb-1">
                    <Label className="text-xs font-semibold">Ürün Seç *</Label>
                    <Button variant="ghost" size="sm" className="h-6 text-[10px] px-2" onClick={() => setIsNewBulk(!isNewBulk)}>
                      {isNewBulk ? 'Mevcut Ürünlerden Seç' : '+ Yeni Ürün Ekle'}
                    </Button>
                  </div>
                  {isNewBulk ? (
                    <div className="grid grid-cols-3 gap-2 border rounded-xl p-3 bg-muted/20">
                      <div className="form-field"><Label className="text-[10px]">Marka *</Label><Input className="h-8 text-xs" value={newBulkBrand} onChange={(e) => setNewBulkBrand(e.target.value)} /></div>
                      <div className="form-field"><Label className="text-[10px]">Model</Label><Input className="h-8 text-xs" value={newBulkModel} onChange={(e) => setNewBulkModel(e.target.value)} /></div>
                      <div className="form-field"><Label className="text-[10px]">Kategori</Label><Input className="h-8 text-xs" value={newBulkCategory} onChange={(e) => setNewBulkCategory(e.target.value)} /></div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="relative">
                        <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                        <Input placeholder="Ürün ara..." className="pl-8 h-8 text-xs" value={search} onChange={(e) => setSearch(e.target.value)} />
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 max-h-[160px] overflow-y-auto p-1 border rounded-lg bg-muted/10">
                        {bulkProducts.map((p) => (
                          <button key={p.id} onClick={() => setSelectedBulkProductId(String(p.id))} className={cn("text-left p-2 rounded-md border transition-all text-[11px]", selectedBulkProductId === String(p.id) ? "border-primary bg-primary/10" : "border-border/60 bg-card")}>
                            <p className="font-bold truncate">{p.brand} {p.model}</p>
                            <p className="text-muted-foreground">Stok: {p.quantity}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="form-field"><Label className="text-xs font-semibold">Adet *</Label><Input type="number" value={newQty} onChange={(e) => setNewQty(e.target.value)} /></div>
                  <div className="form-field">
                    <div className="flex items-center justify-between mb-1">
                      <Label className="text-xs font-semibold">Birim Alış ({costCurrency}) *</Label>
                      <div className="flex items-center gap-1">
                        <Button variant="outline" size="sm" className={cn("h-6 text-[10px] px-2", costCurrency === 'TL' && "bg-primary text-primary-foreground")} onClick={() => { setCostCurrency('TL'); setPaymentCurrency('TL'); }}>TL</Button>
                        <Button variant="outline" size="sm" className={cn("h-6 text-[10px] px-2", costCurrency === 'USD' && "bg-primary text-primary-foreground")} onClick={() => {
                          if (Number(usdRate) <= 1) { toast.error('Dolar kuru ayarlanmamış!'); return; }
                          setCostCurrency('USD'); setPaymentCurrency('USD');
                        }}>USD</Button>
                      </div>
                    </div>
                    <Input type="number" placeholder="0.00" value={newUnitCost} onChange={(e) => setNewUnitCost(e.target.value)} />
                  </div>
                </div>
              </>
            )}

            <div className="form-field">
              <Label className="text-xs font-semibold">Kaynak *</Label>
              <div className="flex rounded-xl border border-border overflow-hidden mt-1">
                <button onClick={() => handleSourceType('supplier')} className={cn('flex-1 py-2 text-xs font-medium transition-colors', sourceType === 'supplier' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted')}>Tedarikçi</button>
                <button onClick={() => handleSourceType('customer')} className={cn('flex-1 py-2 text-xs font-medium transition-colors', sourceType === 'customer' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-muted')}>Müşteri</button>
              </div>
              <div className="mt-2 flex items-center gap-2">
                {sourceType === 'supplier' ? (
                  <>
                    <Select value={supplierId} onValueChange={setSupplierId}>
                      <SelectTrigger className="flex-1"><SelectValue placeholder="Tedarikçi Seç" /></SelectTrigger>
                      <SelectContent>{suppliers.map((s) => <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>)}</SelectContent>
                    </Select>
                    <Button variant="outline" size="sm" className="h-10 px-3 border-dashed" onClick={() => setShowSupplierModal(true)}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </>
                ) : sourceType === 'customer' ? (
                  <>
                    <Select value={customerId} onValueChange={setCustomerId}>
                      <SelectTrigger className="flex-1"><SelectValue placeholder="Müşteri Seç" /></SelectTrigger>
                      <SelectContent>{customers.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}</SelectContent>
                    </Select>
                    <Button variant="outline" size="sm" className="h-10 px-3 border-dashed" onClick={() => setShowCustomerModal(true)}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </>
                ) : null}
            </div>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t-2 border-border/40 space-y-4">
            <div className="flex justify-between items-baseline border-b border-primary/10 pb-3">
              <span className="text-sm font-bold text-primary uppercase tracking-wider">Alım Toplamı</span>
              <span className="font-bold text-3xl text-primary"><Money amount={currentTotal} currency={costCurrency} /></span>
            </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="form-field">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold">Ödenen Tutar ({paymentCurrency})</Label>
                    <Button variant="link" size="sm" className="h-auto text-[10px] p-0" onClick={() => setPaidAmount(currentTotal.toFixed(2))}>Tamamını Öde</Button>
                  </div>
                  <Input type="number" value={paidAmount} onChange={(e) => setPaidAmount(e.target.value)} className="h-11 text-right font-bold text-lg bg-muted/20" />
                </div>
                <div className="form-field">
                  <Label className="text-xs font-semibold">Personel</Label>
                  <Select value={selectedEmployeeId} onValueChange={setSelectedEmployeeId}>
                    <SelectTrigger className="h-11 bg-muted/20 font-medium"><SelectValue placeholder="Personel" /></SelectTrigger>
                    <SelectContent>{employees.map(e => <SelectItem key={e.id} value={String(e.id)}>{e.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="form-field">
                <Label className="text-xs font-semibold">İşlem Notu</Label>
                <Input placeholder="Not..." value={description} onChange={(e) => setDescription(e.target.value)} className="h-11 bg-muted/20" />
              </div>
                {currentTotal > 0 && (
                  <div className={cn('flex justify-between items-center text-sm font-semibold rounded-xl p-3 border ', 
                    (Number(paidAmount) || 0) < currentTotal ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  )}>
                    <span className="text-[10px] uppercase ">{(Number(paidAmount) || 0) < currentTotal ? 'Kalan Borç' : 'Para Üstü'}</span>
                    <span className="text-lg tabular-nums "><Money amount={Math.abs(currentTotal - (Number(paidAmount) || 0))} currency={costCurrency} /></span>
                  </div>
                )}
                <Button className="w-full h-12 text-base font-bold shadow-lg shadow-primary/20 rounded-xl" onClick={handleSubmit} disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <div className="flex items-center gap-2"><BadgeCheck className="h-5 w-5" /> ALIMI KAYDET</div>}
              </Button>
            </div>
          </CardContent>
        </Card>

      <div className="flex flex-col gap-6">

        <Card className="group/card flex flex-col gap-4 overflow-hidden rounded-xl bg-muted/30 border-border/60 shadow-sm py-4">
          <CardHeader className="pb-2 border-b border-border/60 px-6">
            <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Alım Bilgileri</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li className="flex items-start gap-2"><ChevronRight className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />Tekil cihazlar için IMEI zorunludur.</li>
              <li className="flex items-start gap-2"><ChevronRight className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />Toptan alımlar sadece tedarikçiden yapılabilir.</li>
              <li className="flex items-start gap-2"><ChevronRight className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />Alınan ürünler anında stoğa girer.</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      <BarcodeScanner open={isScannerOpen} onClose={() => setIsScannerOpen(false)} onScan={async (code) => {
        try {
          const bulkRes = await api.get<{ data: BulkProduct[] }>(`/bulk-products?search=${code}&limit=1`);
          if (bulkRes.data.data.length > 0) {
            const prod = bulkRes.data.data[0];
            setSelectedBulkProductId(String(prod.id)); setIsNewBulk(false); setPurchaseType('bulk'); toast.success(`${prod.brand} ${prod.model} seçildi`);
            return;
          }
          const singleRes = await api.get<{ data: SingleDevice[] }>(`/single-devices?search=${code}&limit=1`);
          if (singleRes.data.data.length > 0) {
            const device = singleRes.data.data[0];
            setImei(device.imei || ''); setDeviceName(device.name); setPurchaseType('single'); toast.success(`${device.name} bilgileri getirildi`);
            return;
          }
          toast.error('Barkod bulunamadı');
        } catch (e) { toast.error('Hata oluştu'); }
      }} />

      {showSupplierModal && (
        <SupplierFormModal
          supplier={null}
          onClose={() => setShowSupplierModal(false)}
          onSuccess={() => {
            setShowSupplierModal(false);
            reloadLists();
          }}
        />
      )}

      {showCustomerModal && (
        <CustomerFormModal
          customer={null}
          onClose={() => setShowCustomerModal(false)}
          onSuccess={() => {
            setShowCustomerModal(false);
            reloadLists();
          }}
        />
      )}
    </div>
  );
}
