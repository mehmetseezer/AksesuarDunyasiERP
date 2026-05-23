'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShoppingCart, RotateCcw, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Money } from '@/components/ui/money';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { PaginationBar } from '@/components/ui/pagination';
import { FilterBar, FilterBarOption } from '@/components/ui/filter-bar';
import { TransactionStatusBadge } from '@/components/shared/StatusBadge';
import { usePagination } from '@/hooks/usePagination';
import { useRole } from '@/hooks/useRole';
import { useDebounce } from '@/hooks/useDebounce';
import { Sale } from '@/lib/types';
import { dateStr, renderProducts } from './utils';
import { SaleDetailModal } from './SaleDetailModal';
import { CreateReturnModal } from './CreateReturnModal';

export function SalesTab({
  employees,
  customers,
}: {
  employees: FilterBarOption[];
  customers: FilterBarOption[];
}) {
  const [selected, setSelected] = useState<Sale | null>(null);
  const [returnSale, setReturnSale] = useState<Sale | null>(null);
  const { isAdmin, isManager } = useRole();
  const [filters, setFilters] = useState<Record<string, string | number | undefined>>({});
  const debouncedSearch = useDebounce((filters.search as string) || '', 300);

  const { data, meta, page, isLoading, goToPage, refetch, limit, changeLimit } = usePagination<Sale>(
    '/sales',
    {
      ...filters,
      search: debouncedSearch.trim() || undefined,
    },
    { initialLimit: 15 }
  );

  const activeFilterCount = Object.values(filters).filter(
    (v) => v !== undefined && v !== '' && v !== 'all'
  ).length;

  const columns: ColumnDef<Sale>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => <span className="text-sm text-muted-foreground">{dateStr(row.created_at)}</span>,
    },
    {
      key: 'customer',
      header: 'Müşteri',
      render: (row) =>
        row.customer ? (
          <Link
            href={`/customers/${row.customer_id}`}
            className="text-sm font-medium hover:text-primary transition-colors"
          >
            {row.customer.name}
          </Link>
        ) : (
          <span className="text-muted-foreground text-sm">Anonim</span>
        ),
    },
    {
      key: 'products',
      header: 'Ürünler',
      render: (row) => renderProducts(row.items),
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
      key: 'total_amount',
      header: 'Tutar',
      render: (row) => (
        <span className="font-semibold">
          <Money
            amount={
              row.paid_amount_usd && Number(row.paid_amount_usd) > 0 ? row.paid_amount_usd : row.total_amount
            }
            currency={row.paid_amount_usd && Number(row.paid_amount_usd) > 0 ? 'USD' : 'TL'}
            specificRate={row.usd_rate}
          />
        </span>
      ),
    },
    {
      key: 'profit',
      header: 'Kâr',
      render: (row) => (
        <span className="font-semibold text-success">
          <Money amount={row.profit} specificRate={row.usd_rate} />
        </span>
      ),
    },
    {
      key: 'commission',
      header: 'Komisyon',
      render: (row) => {
        const commAmount = row.commissions?.reduce((sum, c) => sum + Number(c.amount), 0) || 0;
        return commAmount > 0 ? (
          <span className="badge-indigo">
            <Money amount={commAmount} specificRate={row.usd_rate} />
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
      key: 'status',
      header: 'Durum',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <TransactionStatusBadge status={row.status} />
          {row.trade_id && (
            <span className="badge-indigo bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 text-[10px] px-1.5 py-0.5 font-semibold">
              Takas
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'İşlemler',
      headerClassName: 'w-20',
      render: (row) => (
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" title="İncele" onClick={() => setSelected(row)}>
            <Eye className="h-3.5 w-3.5" />
          </Button>
          {(isAdmin || isManager) && (
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 p-0 text-destructive"
              title={row.trade_id ? 'Takaslı satışlar iade edilemez' : 'İade Et'}
              onClick={() => setReturnSale(row)}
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
        searchPlaceholder="Müşteri veya personel ara..."
        imei={filters.imei as string}
        onImei={(v) => setFilters((p) => ({ ...p, imei: v }))}
        selectLabel="Personel"
        selectValue={filters.employeeId !== undefined ? String(filters.employeeId) : undefined}
        onSelect={(v) => setFilters((p) => ({ ...p, employeeId: v === 'all' ? undefined : v }))}
        selectOptions={employees}
        select2Label="Müşteri"
        select2Value={filters.customerId !== undefined ? String(filters.customerId) : undefined}
        onSelect2={(v) => setFilters((p) => ({ ...p, customerId: v === 'all' ? undefined : v }))}
        select2Options={customers}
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
        actionButton={
          (isAdmin || isManager) && (
            <Button
              onClick={() => setReturnSale({} as any)}
              className="h-9 gap-2 rounded-xl bg-destructive hover:bg-destructive/90 text-white shadow-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              İade Oluştur
            </Button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={data}
        isLoading={isLoading}
        emptyText="Satış bulunamadı"
        emptyIcon={<ShoppingCart className="h-12 w-12 text-muted-foreground/30" />}
        rowKey={(r) => r.id}
        tableId="transactions_sales"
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
        <SaleDetailModal
          sale={selected}
          onClose={() => setSelected(null)}
          onUpdate={() => refetch()}
          onReturn={(s) => {
            setSelected(null);
            setReturnSale(s);
          }}
        />
      )}

      {returnSale && (
        <CreateReturnModal
          initialSale={returnSale}
          onClose={() => setReturnSale(null)}
          onSuccess={() => {
            setReturnSale(null);
            refetch();
          }}
        />
      )}
    </div>
  );
}
