'use client';

import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { RotateCcw, Eye, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Money } from '@/components/ui/money';
import { DataTable, ColumnDef } from '@/components/ui/data-table';
import { PaginationBar } from '@/components/ui/pagination';
import { FilterBar, FilterBarOption } from '@/components/ui/filter-bar';
import { TransactionStatusBadge } from '@/components/shared/StatusBadge';
import { usePagination } from '@/hooks/usePagination';
import { useRole } from '@/hooks/useRole';
import { useDebounce } from '@/hooks/useDebounce';
import api from '@/lib/axios';
import { Return } from '@/lib/types';
import { dateStr, renderProducts } from './utils';
import { ReturnDetailModal } from './ReturnDetailModal';
import { CreateReturnModal } from './CreateReturnModal';

export function ReturnsTab({
  employees,
  customers,
}: {
  employees: FilterBarOption[];
  customers: FilterBarOption[];
}) {
  const { isAdmin, isManager } = useRole();
  const canCreate = isAdmin || isManager;
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selected, setSelected] = useState<Return | null>(null);
  const [filters, setFilters] = useState<Record<string, string | number | undefined>>({});
  const debouncedSearch = useDebounce((filters.search as string) || '', 300);

  const { data, meta, page, isLoading, goToPage, refetch, limit, changeLimit } = usePagination<Return>(
    '/returns',
    {
      ...filters,
      search: debouncedSearch.trim() || undefined,
    },
    { initialLimit: 15 }
  );

  const activeFilterCount = Object.values(filters).filter(
    (v) => v !== undefined && v !== '' && v !== 'all'
  ).length;

  const columns: ColumnDef<Return>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => <span className="text-sm text-muted-foreground">{dateStr(row.created_at)}</span>,
    },
    {
      key: 'sale',
      header: 'Satış',
      render: (row) => <span className="font-mono text-sm">#{row.sale_id}</span>,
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
          <span className="text-sm text-muted-foreground">—</span>
        ),
    },
    {
      key: 'products',
      header: 'Ürünler',
      render: (row) => renderProducts(row.items),
    },
    {
      key: 'total_amount',
      header: 'İade Tutarı',
      render: (row) => (
        <span className="font-semibold text-destructive">
          <Money amount={row.total_amount} specificRate={row.usd_rate} />
        </span>
      ),
    },
    {
      key: 'refund_amount',
      header: 'Nakit İade',
      render: (row) =>
        Number(row.refund_amount) > 0 ? (
          <span className="badge-rose">
            <Money amount={row.refund_amount} specificRate={row.usd_rate} />
          </span>
        ) : (
          <span className="text-muted-foreground text-sm">—</span>
        ),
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
      key: 'status',
      header: 'Durum',
      render: (row) => <TransactionStatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'İşlemler',
      headerClassName: 'w-10',
      render: (row) => (
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" className="h-7 w-7 p-0" title="İncele" onClick={() => setSelected(row)}>
            <Eye className="h-3.5 w-3.5" />
          </Button>
          {(isAdmin || isManager) && row.status !== 'CANCELLED' && (
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 p-0 text-destructive"
              title="İptal Et"
              onClick={async () => {
                if (confirm('Bu iadeyi iptal etmek istediğinize emin misiniz?')) {
                  try {
                    await api.patch(`/returns/${row.id}/cancel`);
                    toast.success('İade başarıyla iptal edildi');
                    refetch();
                  } catch (e: unknown) {
                    const errorMsg = e as { response?: { data?: { message?: string } } };
                    toast.error(errorMsg?.response?.data?.message || 'İptal başarısız');
                  }
                }
              }}
            >
              <X className="h-3.5 w-3.5" />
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
        selectLabel="Müşteri"
        selectValue={filters.customerId !== undefined ? String(filters.customerId) : undefined}
        onSelect={(v) => setFilters((p) => ({ ...p, customerId: v === 'all' ? undefined : v }))}
        selectOptions={customers}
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
        actionButton={
          canCreate && (
            <Button
              className="h-9 gap-2 rounded-xl bg-primary text-primary-foreground shadow-sm"
              onClick={() => setShowCreateModal(true)}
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
        emptyText="İade bulunamadı"
        emptyIcon={<RotateCcw className="h-12 w-12 text-muted-foreground/30" />}
        rowKey={(r) => r.id}
        tableId="transactions_returns"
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

      {showCreateModal && (
        <CreateReturnModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            refetch();
            setShowCreateModal(false);
          }}
        />
      )}

      {selected && <ReturnDetailModal data={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
