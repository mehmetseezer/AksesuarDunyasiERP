'use client';

import { useEffect, useState } from 'react';
import { Money } from '@/components/ui/money';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  User,
  Phone,
  Calendar,
  Loader2,
  AlertCircle,
  ShoppingCart,
  Package,
  Repeat,
  RotateCcw,
  CreditCard,
  TrendingUp,
  TrendingDown,
  Info,
  Edit2,
  ChevronRight,
  Eye,
} from 'lucide-react';
import { CustomerFormModal } from '@/components/customer-form-modal';
import { CustomerPaymentModal } from '@/components/customer-payment-modal';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PaginationBar } from '@/components/ui/pagination';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { usePagination } from '@/hooks/usePagination';
import api from '@/lib/axios';
import { Customer, Sale, Purchase, Trade, Return, CashTransaction, Ledger } from '@/lib/types';
import { cn } from '@/lib/utils';
import {
  SaleDetailModal,
  PurchaseDetailModal,
  ReturnDetailModal,
  TradeDetailModal
} from '../../transactions/page';

function dateStr(d: string) {
  return new Date(d).toLocaleDateString('tr-TR', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

function renderProducts(items: any[] | undefined) {
  if (!items || items.length === 0) return <span className="text-muted-foreground">—</span>;

  const first = items[0];
  const name = first.singleDevice?.name || (first.bulkProduct ? `${first.bulkProduct.brand} ${first.bulkProduct.model}` : '—');
  const qty = first.quantity || 1;

  const href = first.bulkProduct
    ? `/devices?search=${first.bulkProduct.barcode}`
    : (first.singleDevice && first.singleDevice.id)
      ? `/devices/${first.singleDevice.id}`
      : null;

  const content = (
    <div className="flex flex-col">
      <span className="text-sm font-semibold truncate max-w-[200px]">
        {name} {qty > 1 && <span className="text-muted-foreground text-[10px] ml-1">x{qty}</span>}
      </span>
      {items.length > 1 && (
        <span className="text-[10px] text-muted-foreground">ve {items.length - 1} ürün daha</span>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="hover:text-primary transition-colors cursor-pointer inline-block">
        {content}
      </Link>
    );
  }

  return content;
}

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);
  const [selectedReturn, setSelectedReturn] = useState<Return | null>(null);
  const [selectedTrade, setSelectedTrade] = useState<Trade | null>(null);

  const fetchCustomer = () => {
    if (!id) return;
    api.get<Customer>(`/customers/${id}`)
      .then((r) => setCustomer(r.data))
      .catch((e) => setError(e?.response?.data?.message ?? 'Müşteri yüklenemedi'))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchCustomer();
  }, [id]);

  const salesP = usePagination<Sale>(`/customers/${id}/sales`, {}, { initialLimit: 10 });
  const purchasesP = usePagination<Purchase>(`/customers/${id}/purchases`, {}, { initialLimit: 10 });
  const tradesP = usePagination<Trade>(`/customers/${id}/trades`, {}, { initialLimit: 10 });
  const returnsP = usePagination<Return>(`/customers/${id}/returns`, {}, { initialLimit: 10 });
  const paymentsP = usePagination<CashTransaction>(`/customers/${id}/payments`, {}, { initialLimit: 10 });

  const salesColumns: ColumnDef<Sale>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => <span className="text-sm text-muted-foreground">{dateStr(row.created_at)}</span>,
    },
    {
      key: 'products',
      header: 'Ürünler',
      render: (row) => renderProducts(row.items),
    },
    {
      key: 'total_amount',
      header: 'Toplam',
      render: (row) => <span className="font-bold"><Money amount={row.total_amount} /></span>,
    },
    {
      key: 'status',
      header: 'Durum',
      render: (row) => (
        <span className={cn(
          'text-[10px] font-bold uppercase px-1.5 py-0.5 rounded',
          row.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' :
            row.status === 'RETURNED' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-700'
        )}>
          {row.status === 'COMPLETED' ? 'Tamamlandı' : row.status === 'RETURNED' ? 'İade Edildi' : row.status}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'İşlemler',
      headerClassName: 'w-20',
      render: (row) => (
        <Button size="sm" variant="ghost" className="h-7 w-7 p-0" title="İncele" onClick={() => setSelectedSale(row)}>
          <Eye className="h-3.5 w-3.5" />
        </Button>
      ),
    },
  ];

  const returnColumns: ColumnDef<Return>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => <span className="text-sm text-muted-foreground">{dateStr(row.created_at)}</span>,
    },
    {
      key: 'products',
      header: 'Ürünler',
      render: (row) => renderProducts(row.items),
    },
    {
      key: 'total_amount',
      header: 'İade Tutarı',
      render: (row) => <span className="font-bold text-rose-600"><Money amount={row.total_amount} /></span>,
    },
    {
      key: 'actions',
      header: 'İşlemler',
      headerClassName: 'w-20',
      render: (row) => (
        <Button size="sm" variant="ghost" className="h-7 w-7 p-0" title="İncele" onClick={() => setSelectedReturn(row)}>
          <Eye className="h-3.5 w-3.5" />
        </Button>
      ),
    },
  ];

  const purchaseColumns: ColumnDef<Purchase>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => <span className="text-sm text-muted-foreground">{dateStr(row.created_at)}</span>,
    },
    {
      key: 'products',
      header: 'Ürünler',
      render: (row) => renderProducts(row.items),
    },
    {
      key: 'total_amount',
      header: 'Tutar',
      render: (row) => <span className="font-bold text-success"><Money amount={row.total_amount} /></span>,
    },
    {
      key: 'actions',
      header: 'İşlemler',
      headerClassName: 'w-20',
      render: (row) => (
        <Button size="sm" variant="ghost" className="h-7 w-7 p-0" title="İncele" onClick={() => setSelectedPurchase(row)}>
          <Eye className="h-3.5 w-3.5" />
        </Button>
      ),
    },
  ];

  const paymentColumns: ColumnDef<CashTransaction>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => <span className="text-sm text-muted-foreground">{dateStr(row.created_at)}</span>,
    },
    {
      key: 'type',
      header: 'İşlem',
      render: (row) => {
        const labels: Record<string, string> = {
          CUSTOMER_PAYMENT: 'Tahsilat (Alacak)',
          PURCHASE_PAYMENT: 'Ödeme (Borç)',
          SALE_INCOME: 'Satış Tahsilatı',
          REFUND_OUT: 'İade Geri Ödemesi',
        };
        return <span className="text-xs font-medium uppercase tracking-tight">{labels[row.type] || row.type}</span>;
      },
    },
    {
      key: 'amount',
      header: 'Tutar',
      render: (row) => (
        <div className="flex items-center gap-1.5 font-bold">
          {row.type === 'CUSTOMER_PAYMENT' || row.type === 'SALE_INCOME' ? <TrendingUp className="h-3 w-3 text-success" /> : <TrendingDown className="h-3 w-3 text-destructive" />}
          <Money amount={row.amount} />
        </div>
      ),
    },
    {
      key: 'description',
      header: 'Açıklama',
      render: (row) => <span className="text-xs text-muted-foreground italic truncate max-w-[200px] block">{row.description}</span>,
    },
  ];

  const ledgerColumns: ColumnDef<Ledger>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => <span className="text-sm text-muted-foreground">{dateStr(row.created_at)}</span>,
    },
    {
      key: 'type',
      header: 'İşlem',
      render: (row) => {
        const labels: Record<string, string> = {
          SALE: 'Satış',
          CUSTOMER_PAYMENT: 'Tahsilat/Ödeme',
          RETURN: 'İade',
          ADJUSTMENT: 'Düzeltme',
        };
        return <span className="text-xs font-bold uppercase tracking-tight">{labels[row.type] || row.type}</span>;
      },
    },
    {
      key: 'amount',
      header: 'Tutar',
      render: (row) => {
        const amount = Number(row.amount);
        return (
          <div className={cn("flex items-center gap-1.5 font-bold", amount > 0 ? "text-destructive" : "text-success")}>
            {amount > 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            <Money amount={Math.abs(amount)} />
          </div>
        );
      },
    },
    {
      key: 'description',
      header: 'Açıklama',
      render: (row) => <span className="text-xs text-muted-foreground italic">{row.description || '—'}</span>,
    },
  ];

  if (isLoading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;

  if (error || !customer) return (
    <div className="flex flex-col items-center gap-4 py-20 text-center">
      <AlertCircle className="h-10 w-10 text-destructive" />
      <p className="text-destructive font-medium">{error ?? 'Müşteri bulunamadı'}</p>
      <Link href="/customers"><Button variant="outline">Geri Dön</Button></Link>
    </div>
  );

  const balance = Number(customer.calculated_balance ?? customer.balance);

  return (
    <div className="page-container">
      <div className="flex items-center gap-3">
        <Link href="/customers">
          <Button size="sm" variant="ghost" className="gap-1.5 h-8">
            <ArrowLeft className="h-4 w-4" />Müşteriler
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        {/* Customer Profile Card */}
        <Card className="border-border/60 sm:col-span-3">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row md:items-center gap-6">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-primary/10 shadow-inner">
                <User className="h-10 w-10 text-primary" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-3">
                  <h1 className="text-3xl font-black tracking-tight">{customer.name}</h1>
                  <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full" onClick={() => setShowEditModal(true)}>
                    <Edit2 className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </div>
                <div className="flex items-center gap-4 text-muted-foreground">
                  <div className="flex items-center gap-1.5 text-sm">
                    <Phone className="h-4 w-4" /> {customer.phone}
                  </div>
                  {customer.identity_no && (
                    <div className="flex items-center gap-1.5 text-sm">
                      <Info className="h-4 w-4" /> TC: {customer.identity_no}
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-sm">
                    <Calendar className="h-4 w-4" /> {new Date(customer.created_at).toLocaleDateString('tr-TR')}
                  </div>
                </div>
              </div>
              <div className="flex flex-col md:items-end gap-1 px-4 py-3 bg-muted/40 rounded-2xl border border-border/40">
                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Mevcut Bakiye</p>
                <p className={cn(
                  'text-3xl font-black',
                  balance > 0 ? 'text-destructive' : balance < 0 ? 'text-success' : 'text-muted-foreground'
                )}>
                  <Money amount={balance} />
                </p>
                <p className="text-[10px] font-medium text-muted-foreground">
                  {balance > 0 ? 'Müşteri size borçlu' : balance < 0 ? 'Sizin müşteriye borcunuz var' : 'Bakiye kapalı'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="border-border/60">
          <CardHeader className="p-4 pb-0">
            <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Hızlı İşlemler</CardTitle>
          </CardHeader>
          <CardContent className="p-4 flex flex-col gap-2">
            <Button size="sm" className="w-full justify-start gap-2 h-9" onClick={() => router.push('/pos')}>
              <ShoppingCart className="h-4 w-4" /> Satış Yap
            </Button>
            <Button size="sm" variant="outline" className="w-full justify-start gap-2 h-9 text-success hover:bg-success/10 border-success/20" onClick={() => router.push('/pos?mode=PURCHASE')}>
              <Package className="h-4 w-4" /> Cihaz Alımı
            </Button>
            <Button size="sm" variant="outline" className="w-full justify-start gap-2 h-9 text-blue-600 hover:bg-blue-50 border-blue-200" onClick={() => router.push('/pos?mode=TRADE')}>
              <Repeat className="h-4 w-4" /> Takas İşlemi
            </Button>
            <Button size="sm" variant="outline" className="w-full justify-start gap-2 h-9 text-emerald-600 hover:bg-emerald-50 border-emerald-200" onClick={() => setShowPaymentModal(true)}>
              <CreditCard className="h-4 w-4" /> Tahsilat/Ödeme
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6">
        <Tabs defaultValue="sales" className="w-full">
          <div className="flex items-center justify-between border-b border-border/60 mb-4">
            <TabsList className="bg-transparent h-auto p-0 gap-6">
              <TabsTrigger value="sales" className="tab-trigger"><ShoppingCart className="h-4 w-4" /> Satışlar</TabsTrigger>
              <TabsTrigger value="purchases" className="tab-trigger"><Package className="h-4 w-4" /> Alımlar</TabsTrigger>
              <TabsTrigger value="trades" className="tab-trigger"><Repeat className="h-4 w-4" /> Takaslar</TabsTrigger>
              <TabsTrigger value="ledger" className="tab-trigger"><CreditCard className="h-4 w-4" /> Defter</TabsTrigger>
              <TabsTrigger value="returns" className="tab-trigger"><RotateCcw className="h-4 w-4" /> İadeler</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="ledger">
            <Card className="border-none shadow-none bg-transparent">
              <CardContent className="p-0">
                <div className="flex items-center justify-between mb-4 px-1">
                  <div className="flex flex-col">
                    <h3 className="text-sm font-bold tracking-tight">Cari Hesap Defteri</h3>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Tüm finansal hareketlerin dökümü</p>
                  </div>
                </div>
                <DataTable
                  columns={ledgerColumns}
                  data={customer.ledgers || []}
                  isLoading={isLoading}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sales">
            <Card className="border-none shadow-none bg-transparent">
              <CardContent className="p-0">
                <DataTable columns={salesColumns} data={salesP.data} isLoading={salesP.isLoading} />
                <PaginationBar page={salesP.page} totalPages={salesP.meta.totalPages} onPageChange={salesP.goToPage} limit={salesP.limit} onLimitChange={salesP.changeLimit} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="purchases">
            <Card className="border-none shadow-none bg-transparent">
              <CardContent className="p-0">
                <DataTable columns={purchaseColumns} data={purchasesP.data} isLoading={purchasesP.isLoading} />
                <PaginationBar page={purchasesP.page} totalPages={purchasesP.meta.totalPages} onPageChange={purchasesP.goToPage} limit={purchasesP.limit} onLimitChange={purchasesP.changeLimit} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="trades" className="mt-6">
            <div className="grid gap-6">
              {tradesP.data.map((trade) => (
                <Card key={trade.id} className="overflow-hidden border-border/60 hover:border-primary/30 transition-colors shadow-sm">
                  <div className="bg-muted/30 px-5 py-3 border-b border-border/40 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                        <Repeat className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold tracking-tight">Takas İşlemi #{trade.id}</h3>
                        <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">{dateStr(trade.created_at)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="ghost" className="h-7 w-7 p-0" title="İncele" onClick={() => setSelectedTrade(trade)}>
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                      <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Durum:</span>
                      <span className="badge-emerald py-0.5 px-2 text-[10px]">Tamamlandı</span>
                    </div>
                  </div>

                  <CardContent className="p-0">
                    <div className="grid md:grid-cols-7 items-stretch">
                      {/* Left: Taken from Customer */}
                      <div className="md:col-span-3 p-5 flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] font-black text-success uppercase tracking-widest flex items-center gap-1">
                            <TrendingDown className="h-3 w-3" /> Müşteriden Alınan
                          </p>
                          <Money amount={trade.trade_in_value} className="text-sm font-bold text-success" />
                        </div>
                        <div className="space-y-2">
                          {trade.purchase?.items?.map((item, i) => (
                            <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-success/5 border border-success/10">
                              <Package className="h-3.5 w-3.5 text-success/60" />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold truncate">{item.singleDevice?.name || 'Cihaz'}</p>
                                {item.singleDevice?.imei && <p className="text-[10px] text-muted-foreground font-mono">{item.singleDevice.imei}</p>}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Middle: Icon / Divider */}
                      <div className="hidden md:flex md:col-span-1 items-center justify-center relative">
                        <div className="absolute inset-y-8 border-l border-dashed border-border/60" />
                        <div className="z-10 bg-background border border-border/60 rounded-full p-2 shadow-sm text-muted-foreground/40">
                          <ChevronRight className="h-4 w-4" />
                        </div>
                      </div>

                      {/* Right: Given to Customer */}
                      <div className="md:col-span-3 p-5 flex flex-col gap-4 bg-slate-50/30">
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] font-black text-destructive uppercase tracking-widest flex items-center gap-1">
                            Müşteriye Verilen <TrendingUp className="h-3 w-3" />
                          </p>
                          <Money amount={trade.sale_total} className="text-sm font-bold text-destructive" />
                        </div>
                        <div className="space-y-2">
                          {trade.sale?.items?.map((item, i) => (
                            <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-destructive/5 border border-destructive/10">
                              <ShoppingCart className="h-3.5 w-3.5 text-destructive/60" />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold truncate">
                                  {item.singleDevice?.name || `${item.bulkProduct?.brand} ${item.bulkProduct?.model}`}
                                </p>
                                {item.singleDevice?.imei && <p className="text-[10px] text-muted-foreground font-mono">{item.singleDevice.imei}</p>}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>

                  <div className="bg-muted/20 px-5 py-4 border-t border-border/40">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-6">
                        <div className="space-y-0.5">
                          <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest">Takas İndirimi</p>
                          <p className="font-bold text-success"><Money amount={trade.trade_in_value} /></p>
                        </div>
                        <div className="h-6 w-px bg-border/60" />
                        <div className="space-y-0.5">
                          <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest">Satış Toplamı</p>
                          <p className="font-bold text-destructive"><Money amount={trade.sale_total} /></p>
                        </div>
                      </div>

                      <div className="flex items-end flex-col">
                        <p className="text-[9px] uppercase font-bold text-primary tracking-widest">Kalan Tahsilat</p>
                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl font-black text-primary"><Money amount={trade.remaining_amount} /></span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}

              {tradesP.data.length === 0 && !tradesP.isLoading && (
                <div className="flex flex-col items-center justify-center py-20 bg-muted/20 rounded-2xl border-2 border-dashed border-border/40">
                  <Repeat className="h-10 w-10 text-muted-foreground/20 mb-3" />
                  <p className="text-muted-foreground font-medium italic">Kayıtlı takas işlemi bulunamadı.</p>
                </div>
              )}

              <div className="mt-2">
                <PaginationBar page={tradesP.page} totalPages={tradesP.meta.totalPages} onPageChange={tradesP.goToPage} limit={tradesP.limit} onLimitChange={tradesP.changeLimit} />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="returns">
            <Card className="border-none shadow-none bg-transparent">
              <CardContent className="p-0">
                <DataTable columns={returnColumns} data={returnsP.data} isLoading={returnsP.isLoading} />
                <PaginationBar page={returnsP.page} totalPages={returnsP.meta.totalPages} onPageChange={returnsP.goToPage} limit={returnsP.limit} onLimitChange={returnsP.changeLimit} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <style jsx>{`
        .tab-trigger {
          @apply relative flex items-center gap-2 px-1 pb-4 pt-2 text-sm font-medium text-muted-foreground transition-all hover:text-foreground;
        }
        .tab-trigger[data-state='active'] {
          @apply text-primary;
        }
        .tab-trigger[data-state='active']::after {
          content: '';
          @apply absolute bottom-0 left-0 h-0.5 w-full bg-primary rounded-full;
        }
      `}</style>
      {showEditModal && (
        <CustomerFormModal
          customer={customer}
          onClose={() => setShowEditModal(false)}
          onSuccess={() => {
            setShowEditModal(false);
            fetchCustomer();
          }}
        />
      )}
      {showPaymentModal && (
        <CustomerPaymentModal
          customerId={Number(id)}
          customerName={customer.name}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={() => {
            setShowPaymentModal(false);
            fetchCustomer();
          }}
          onUndo={() => {
            fetchCustomer();
            paymentsP.refetch();
          }}
        />
      )}
      {selectedSale && (
        <SaleDetailModal
          sale={selectedSale}
          onClose={() => setSelectedSale(null)}
          onUpdate={() => { salesP.refetch(); fetchCustomer(); }}
        />
      )}
      {selectedPurchase && (
        <PurchaseDetailModal
          purchase={selectedPurchase}
          onClose={() => setSelectedPurchase(null)}
          onUpdate={() => { purchasesP.refetch(); fetchCustomer(); }}
        />
      )}
      {selectedReturn && (
        <ReturnDetailModal
          data={selectedReturn}
          onClose={() => setSelectedReturn(null)}
        />
      )}
      {selectedTrade && (
        <TradeDetailModal
          trade={selectedTrade}
          onClose={() => setSelectedTrade(null)}
        />
      )}
    </div>
  );
}
