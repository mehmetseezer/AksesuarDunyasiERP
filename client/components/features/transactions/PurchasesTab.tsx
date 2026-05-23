'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, RotateCcw, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Money } from '@/components/ui/money';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { PaginationBar } from '@/components/ui/pagination';
import { FilterBar, FilterBarOption } from '@/components/ui/filter-bar';
import { TransactionStatusBadge } from '@/components/shared/StatusBadge';
import { usePagination } from '@/hooks/usePagination';
import { useDebounce } from '@/hooks/useDebounce';
import { Purchase } from '@/lib/types';
import { dateStr, renderProducts } from './utils';
import { PurchaseDetailModal } from '@/components/features/suppliers/PurchaseDetailModal';
import CreateSupplierReturnModal from '@/components/supplier-return/CreateSupplierReturnModal';

export function PurchasesTab({
  employees,
  customers,
  suppliers,
}: {
  employees: FilterBarOption[];
  customers: FilterBarOption[];
  suppliers: FilterBarOption[];
}) {
  const [selected, setSelected] = useState<Purchase | null>(null);
  const [returnPurchase, setReturnPurchase] = useState<Purchase | null>(null);
  const [filters, setFilters] = useState<Record<string, string | number | undefined>>({});
  const debouncedSearch = useDebounce((filters.search as string) || '', 300);

  const { data, meta, page, isLoading, goToPage, refetch, limit, changeLimit } = usePagination<Purchase>(
    '/purchases',
    {
      ...filters,
      search: debouncedSearch.trim() || undefined,
    },
    { initialLimit: 15 }
  );

  const activeFilterCount = Object.values(filters).filter(
    (v) => v !== undefined && v !== '' && v !== 'all'
  ).length;

  const columns: ColumnDef<Purchase>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => <span className="text-sm text-muted-foreground">{dateStr(row.created_at)}</span>,
    },
    {
      key: 'source',
      header: 'Kaynak',
      render: (row) => (
        <span className="text-sm">
          {row.supplier ? (
            <Link
              href={`/suppliers/${row.supplier_id}`}
              className="badge-indigo hover:bg-primary hover:text-primary-foreground transition-all"
            >
              {row.supplier.name}
            </Link>
          ) : row.customer ? (
            <Link
              href={`/customers/${row.customer_id}`}
              className="badge-amber hover:bg-warning hover:text-warning-foreground transition-all"
            >
              {row.customer.name}
            </Link>
          ) : (
            <span className="text-muted-foreground">—</span>
          )}
        </span>
      ),
    },
    {
      key: 'products',
      header: 'Ürünler',
      render: (row) => renderProducts(row.items),
    },
    {
      key: 'total_amount',
      header: 'Tutar',
      render: (row) => (
        <span className="font-semibold">
          <Money amount={row.total_amount} specificRate={row.usd_rate} />
        </span>
      ),
    },
    {
      key: 'paid_amount',
      header: 'Ödendi',
      render: (row) => (
        <span className="font-semibold text-success">
          <Money
            amount={
              row.paid_amount_usd && Number(row.paid_amount_usd) > 0 ? row.paid_amount_usd : row.paid_amount
            }
            currency={row.paid_amount_usd && Number(row.paid_amount_usd) > 0 ? 'USD' : 'TL'}
            specificRate={row.usd_rate}
          />
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Durum',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <TransactionStatusBadge status={row.status} />
          {row.trade_id && (
            <span className="badge-indigo bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[10px] px-1.5 py-0.5 font-semibold">
              Takas Alımı
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'remaining',
      header: 'Kalan',
      render: (row) => {
        const r = Number(row.total_amount) - Number(row.paid_amount);
        return r > 0 ? (
          <span className="badge-rose">
            <Money amount={r} specificRate={row.usd_rate} />
          </span>
        ) : (
          <span className="text-muted-foreground text-sm">—</span>
        );
      },
    },
    {
      key: 'usd_rate',
      header: 'Kur',
      render: (row) => (
        <span className="text-xs font-mono text-muted-foreground">
          {(Number(row.usd_rate) || 0).toFixed(2)}
        </span>
      ),
    },
    {
      key: 'employee',
      header: 'Personel',
      render: (row) =>
        row.employee ? (
          <Link
            href={`/employees/${row.employee_id}`}
            className="text-sm font-medium hover:text-primary transition-colors"
          >
            {row.employee.name}
          </Link>
        ) : (
          <span className="text-sm text-muted-foreground">—</span>
        ),
    },
    {
      key: 'view',
      header: 'İşlemler',
      headerClassName: 'w-20',
      render: (row) => (
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setSelected(row)}>
            <Eye className="h-3.5 w-3.5" />
          </Button>
          {row.supplier_id && (
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
              title={row.trade_id ? 'Takaslı alımlar iade edilemez' : 'İade Et'}
              onClick={() => setReturnPurchase(row)}
              disabled={row.status === 'RETURNED' || !!row.trade_id}
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4 mt-4">
      <FilterBar
        search={filters.search as string}
        onSearch={(v) => setFilters((p) => ({ ...p, search: v }))}
        searchPlaceholder="Tedarikçi, müşteri veya personel ara..."
        imei={filters.imei as string}
        onImei={(v) => setFilters((p) => ({ ...p, imei: v }))}
        selectLabel="Tedarikçi"
        selectValue={filters.supplierId !== undefined ? String(filters.supplierId) : undefined}
        onSelect={(v) => setFilters((p) => ({ ...p, supplierId: v === 'all' ? undefined : v }))}
        selectOptions={suppliers}
        select2Label="Personel"
        select2Value={filters.employeeId !== undefined ? String(filters.employeeId) : undefined}
        onSelect2={(v) => setFilters((p) => ({ ...p, employeeId: v === 'all' ? undefined : v }))}
        select2Options={employees}
        startDate={filters.startDate as string}
        onStartDate={(v) => setFilters((p) => ({ ...p, startDate: v }))}
        endDate={filters.endDate as string}
        onEndDate={(v) => setFilters((p) => ({ ...p, endDate: v }))}
        minAmount={filters.minAmount as string}
        onMinAmount={(v) => setFilters((p) => ({ ...p, minAmount: v }))}
        maxAmount={filters.maxAmount as string}
        onMaxAmount={(v) => setFilters((p) => ({ ...p, maxAmount: v }))}
        activeFilterCount={activeFilterCount}
        onReset={() => setFilters({})}
      />

      <DataTable
        columns={columns}
        data={data}
        isLoading={isLoading}
        emptyText="Alım bulunamadı"
        emptyIcon={<ShoppingBag className="h-12 w-12 text-muted-foreground/30" />}
        rowKey={(r) => r.id}
        tableId="transactions_purchases"
        page={page}
        limit={limit}
      />
      <PaginationBar
        page={page}
        totalPages={meta.totalPages}
        onPageChange={goToPage}
        limit={limit}
        onLimitChange={changeLimit}
      />

      {selected && (
        <PurchaseDetailModal
          purchase={selected}
          onClose={() => setSelected(null)}
          onUpdate={() => refetch()}
        />
      )}

      {returnPurchase && (
        <CreateSupplierReturnModal
          initialPurchase={returnPurchase}
          onClose={() => setReturnPurchase(null)}
          onSuccess={() => {
            setReturnPurchase(null);
            refetch();
          }}
        />
      )}
    </div>
  );
}
