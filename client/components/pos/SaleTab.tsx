'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { useUndo } from '@/contexts/UndoContext';
import { 
  ArrowRightLeft,
  Loader2
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Money } from '@/components/ui/money';
import api from '@/lib/axios';
import { usePagination } from '@/hooks/usePagination';
import { useDebounce } from '@/hooks/useDebounce';
import { useCart } from '@/hooks/useCart';
import { BulkProduct, SingleDevice, Customer, Supplier, Employee } from '@/lib/types';
import { ProductCatalog } from './ProductCatalog';
import { CartSidebar } from './CartSidebar';
import { BarcodeScanner } from '@/components/barcode-scanner';
import CustomerSelectModal from '@/components/customer-select-modal';

export function SaleTab({ activeTab }: { activeTab: string }) {
  const { pushUndoAction } = useUndo();
  const [search, setSearch] = useState('');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [cashAmount, setCashAmount] = useState('');
  const [cardAmount, setCardAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [productView, setProductView] = useState<'bulk' | 'single'>('bulk');
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [showRedirectModal, setShowRedirectModal] = useState(false);
  const [redirectSupplierId, setRedirectSupplierId] = useState<string>('');
  const [redirectAmount, setRedirectAmount] = useState('');
  const [description, setDescription] = useState('');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [shouldPrintReceipt, setShouldPrintReceipt] = useState(false);

  const paidAmount = ((parseFloat(cashAmount) || 0) + (parseFloat(cardAmount) || 0)).toFixed(2);
  
  const barcodeBuffer = useRef<string>('');
  const lastKeyTime = useRef<number>(0);
  const debouncedSearch = useDebounce(search, 400);

  const {
    cart,
    addNewToCart,
    addUsedToCart,
    removeItem,
    updateQty,
    updatePrice,
    clearCart,
    total,
    prevTotalRef,
  } = useCart();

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

  const loadSuppliers = useCallback(async () => {
    try {
      const { data } = await api.get<{ data: Supplier[]; meta: any }>('/suppliers?limit=100');
      setSuppliers(data.data);
    } catch (e) {
      console.error('Suppliers load error:', e);
    }
  }, []);

  const loadEmployees = useCallback(async () => {
    try {
      const res = await api.get<{ data: Employee[]; meta: any }>('/employees?limit=100');
      setEmployees(res.data.data || []);
      const meRes = await api.get<{ id: number }>('/employees/me');
      setSelectedEmployeeId(String(meRes.data.id));
    } catch (e) {
      console.error('Employees load error:', e);
    }
  }, []);

  useEffect(() => {
    loadSuppliers();
    loadEmployees();
  }, [loadSuppliers, loadEmployees]);

  // Otomatik ödeme tutarı güncellemesi
  useEffect(() => {
    setCashAmount(total.toFixed(2));
    setCardAmount('');
  }, [total]);

  const handleBarcodeScan = async (code: string) => {
    try {
      const bulkRes = await api.get<{ data: BulkProduct[] }>(`/bulk-products?search=${code}&limit=1`);
      if (bulkRes.data.data.length > 0) {
        const prod = bulkRes.data.data[0];
        addNewToCart(prod);
        toast.success(`${prod.brand} ${prod.model} sepete eklendi`);
        return;
      }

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

  const handleSubmitClick = () => {
    if (cart.length === 0) { toast.error('Sepet boş'); return; }
    const paid = parseFloat(paidAmount) || 0;
    
    // Fiş bastırma seçeneği seçiliyse ve müşteri yoksa uyarabiliriz ama zorunlu değil
    if (paid > 0) {
      setRedirectAmount(paid.toFixed(2));
      setShowRedirectModal(true);
    } else {
      doSubmit();
    }
  };

  const printSaleReceipt = (saleData: any) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const receiptContent = `
      <html>
        <head>
          <title>Fiş - Aksesuar Dünyası</title>
          <style>
            body { font-family: 'Courier New', Courier, monospace; width: 80mm; padding: 5mm; margin: 0; }
            .header { text-align: center; margin-bottom: 5mm; }
            .header h1 { font-size: 18px; margin: 0; }
            .header p { font-size: 12px; margin: 2px 0; }
            .divider { border-top: 1px dashed #000; margin: 3mm 0; }
            .item { font-size: 12px; margin-bottom: 2mm; display: flex; justify-content: space-between; }
            .item-name { flex: 1; padding-right: 2mm; }
            .totals { font-size: 14px; font-weight: bold; text-align: right; margin-top: 5mm; }
            .footer { text-align: center; font-size: 10px; margin-top: 10mm; }
            @media print {
              body { width: 80mm; }
              @page { margin: 0; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>AKSESUAR DÜNYASI</h1>
            <p>Osmanağa Mah. Söğütlüçeşme Cad.</p>
            <p>Şeyda Apt. No:160/A Kadıköy/İST</p>
            <p>0537 443 12 33</p>
          </div>
          <div class="divider"></div>
          <p style="font-size: 12px;">Tarih: ${new Date().toLocaleString('tr-TR')}</p>
          <p style="font-size: 12px;">Müşteri: ${customer ? customer.name : 'Perakende Müşteri'}</p>
          <div class="divider"></div>
          ${cart.map(item => `
            <div class="item" style="flex-direction: column; align-items: flex-start; margin-bottom: 3mm;">
              <div style="display: flex; justify-content: space-between; width: 100%;">
                <span class="item-name">${item.type === 'bulk' ? `${item.product.brand} ${item.product.model}` : item.product.name} x${item.quantity}</span>
                <span>₺${(item.unit_price * item.quantity).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</span>
              </div>
              ${item.type === 'single' && item.product.imei ? `<div style="font-size: 10px; margin-top: 2px;">IMEI: ${item.product.imei}</div>` : ''}
            </div>
          `).join('')}
          <div class="divider"></div>
          <div class="totals">
            <p>TOPLAM: ₺${total.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</p>
            <p>ÖDENEN: ₺${(parseFloat(paidAmount) || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</p>
            ${total - (parseFloat(paidAmount) || 0) > 0 ? `<p>KALAN: ₺${(total - (parseFloat(paidAmount) || 0)).toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</p>` : ''}
          </div>
          <div class="footer">
            <p>Bizi tercih ettiğiniz için teşekkür ederiz!</p>
            <p>www.aksesuardunyasitr.com</p>
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(() => window.close(), 500);
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(receiptContent);
    printWindow.document.close();
  };

  const doSubmit = async (sId?: number, sAmount?: number) => {
    setIsSubmitting(true);
    try {
      const items = cart.map((i) => ({
        bulk_product_id: i.type === 'bulk' ? i.product.id : undefined,
        single_device_id: i.type === 'single' ? i.product.id : undefined,
        quantity: i.quantity,
        unit_price: i.unit_price,
      }));

      const parsedCash = parseFloat(cashAmount) || 0;
      const parsedCard = parseFloat(cardAmount) || 0;

      await api.post('/sales', {
        items,
        customer_id: customer?.id ?? null,
        employee_id: selectedEmployeeId ? parseInt(selectedEmployeeId) : undefined,
        paid_amount: parsedCash + parsedCard,
        cash_amount: parsedCash,
        card_amount: parsedCard,
        payment_currency: 'TL',
        description: description,
        supplier_id: sId,
        supplier_amount: sAmount,
      });

      if (shouldPrintReceipt) {
        printSaleReceipt(null);
      }

      pushUndoAction('Satış başarıyla tamamlandı!', () => {
        refetchBulk();
        refetchSingle();
        loadSuppliers();
      });
      clearCart();
      setCustomer(null);
      setCashAmount('');
      setCardAmount('');
      setDescription('');
      setRedirectSupplierId('');
      setRedirectAmount('');
      setShowRedirectModal(false);
      loadSuppliers();
      refetchBulk();
      refetchSingle();
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? 'Satış oluşturulamadı');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_380px]">
      <ProductCatalog 
        search={search}
        setSearch={setSearch}
        productView={productView}
        setProductView={setProductView}
        isLoading={isLoadingProducts}
        bulkProducts={bulkProducts}
        bulkMeta={bulkMeta}
        bulkPage={bulkPage}
        goBulkToPage={goBulkToPage}
        singleDevices={singleDevices}
        singleMeta={singleMeta}
        singlePage={singlePage}
        goSingleToPage={goSingleToPage}
        onAddBulk={addNewToCart}
        onAddSingle={addUsedToCart}
        onSearchKeyDown={handleSearchKeyDown}
        onOpenScanner={() => setIsScannerOpen(true)}
        cartItems={cart}
      />

      <CartSidebar 
        cart={cart}
        total={total}
        cashAmount={cashAmount}
        setCashAmount={setCashAmount}
        cardAmount={cardAmount}
        setCardAmount={setCardAmount}
        customer={customer}
        setCustomer={setCustomer}
        employees={employees}
        selectedEmployeeId={selectedEmployeeId}
        setSelectedEmployeeId={setSelectedEmployeeId}
        description={description}
        setDescription={setDescription}
        isSubmitting={isSubmitting}
        onSubmit={handleSubmitClick}
        onRemoveItem={removeItem}
        onUpdateQty={updateQty}
        onUpdatePrice={updatePrice}
        shouldPrintReceipt={shouldPrintReceipt}
        setShouldPrintReceipt={setShouldPrintReceipt}
      />

      <BarcodeScanner
        open={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScan={handleBarcodeScan}
      />

      <Dialog open={showRedirectModal} onOpenChange={setShowRedirectModal}>
        <DialogContent className="sm:max-w-[425px] rounded-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 font-semibold text-2xl er">
              <div className="h-10 w-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600">
                <ArrowRightLeft className="h-6 w-6" />
              </div>
              Ödeme Aktarımı
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <p className="text-sm text-muted-foreground font-medium leading-relaxed">
              Bu satıştan alınan <strong className="text-foreground font-semibold"><Money amount={parseFloat(paidAmount) || 0} /></strong> tutarındaki ödemeyi bir tedarikçinin hesabına mahsup etmek ister misiniz?
            </p>
            <div className="space-y-4 rounded-xl bg-muted/30 p-4 border border-border/50">
              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground ml-1">Tedarikçi Seçin</label>
                <select
                  value={redirectSupplierId}
                  onChange={(e) => setRedirectSupplierId(e.target.value)}
                  className="w-full rounded-xl border border-input bg-white px-4 py-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer shadow-sm"
                >
                  <option value="">Tedarikçi seçilmedi...</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} (Borç: ₺{Number(s.total_debt).toLocaleString('tr-TR', { minimumFractionDigits: 2 })})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground ml-1">Aktarılacak Tutar (₺)</label>
                <div className="relative">
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={redirectAmount}
                    onChange={(e) => setRedirectAmount(e.target.value)}
                    max={parseFloat(paidAmount)}
                    className="pl-4 pr-10 h-12 text-lg font-mono font-semibold rounded-xl"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">₺</div>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter className="flex gap-3 sm:flex-row">
            <Button
              variant="outline"
              onClick={() => doSubmit()}
              disabled={isSubmitting}
              className="flex-1 h-12 rounded-xl border-border/60 font-semibold hover:bg-muted"
            >
              HAYIR, SADECE SATIŞ
            </Button>
            <Button
              onClick={() => {
                if (!redirectSupplierId) { toast.error('Lütfen bir tedarikçi seçin'); return; }
                const amt = parseFloat(redirectAmount);
                if (isNaN(amt) || amt <= 0) { toast.error('Geçerli bir tutar girin'); return; }
                if (amt > (parseFloat(paidAmount) || 0)) { toast.error('Aktarılan tutar ödenen tutardan fazla olamaz'); return; }
                doSubmit(parseInt(redirectSupplierId), amt);
              }}
              disabled={isSubmitting || !redirectSupplierId}
              className="flex-1 h-12 rounded-xl font-semibold shadow-lg shadow-primary/20"
            >
              EVET, AKTAR VE BİTİR
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
