'use client';

import { useState } from 'react';
import Link from 'next/link';
import { RotateCcw, Eye, X, Plus, Truck } from 'lucide-react';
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
import { SupplierReturn } from '@/lib/types';
import { dateStr, renderProducts } from './utils';
import { SupplierReturnDetailModal } from './SupplierReturnDetailModal';
import CreateSupplierReturnModal from '@/components/supplier-return/CreateSupplierReturnModal';

export function SupplierReturnsTab({
  employees,
  suppliers,
}: {
  employees: FilterBarOption[];
  suppliers: FilterBarOption[];
}) {
  const { isAdmin, isManager } = useRole();
  const [selected, setSelected] = useState<SupplierReturn | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [filters, setFilters] = useState<Record<string, string | number | undefined>>({});
  const debouncedSearch = useDebounce((filters.search as string) || '', 300);

  const { data, meta, page, isLoading, goToPage, limit, changeLimit, refetch } =
    usePagination<SupplierReturn>(
      '/supplier-return',
      {
        ...filters,
        search: debouncedSearch.trim() || undefined,
      },
      { initialLimit: 15 }
    );

  const activeFilterCount = Object.values(filters).filter(
    (v) => v !== undefined && v !== '' && v !== 'all'
  ).length;

  const columns: ColumnDef<SupplierReturn>[] = [
    {
      key: 'created_at',
      header: 'Tarih',
      render: (row) => <span className="text-sm text-muted-foreground">{dateStr(row.created_at)}</span>,
    },
    {
      key: 'supplier',
      header: 'Tedarikçi',
      render: (row) =>
        row.supplier ? (
          <Link
            href={`/suppliers/${row.supplier_id}`}
            className="text-sm font-semibold hover:text-primary transition-colors"
          >
            {row.supplier.name}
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
      header: 'Toplam Tutar',
      render: (row) => (
        <span className="font-bold text-destructive">
          <Money amount={row.total_amount} specificRate={row.usd_rate} />
        </span>
      ),
    },
    {
      key: 'received_amount',
      header: 'Alınan Nakit',
      render: (row) =>
        Number(row.received_amount) > 0 ? (
          <span className="badge-rose">
            <Money amount={row.received_amount} specificRate={row.usd_rate} />
          </span>
        ) : (
          <span className="text-muted-foreground text-xs">Borçtan Düşüldü</span>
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
      headerClassName: 'w-20',
      render: (row) => (
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => setSelected(row)}>
            <Eye className="h-4 w-4" />
          </Button>
          {row.status !== 'CANCELLED' && (
            <Button
              size="sm"
              variant="ghost"
              className="h-8 w-8 p-0 text-destructive"
              title="İptal Et"
              onClick={async () => {
                if (confirm('Bu iadeyi iptal etmek istediğinize emin misiniz?')) {
                  try {
                    await api.patch(`/supplier-return/${row.id}/cancel`);
                    refetch();
                  } catch (e: any) {
                    alert(e?.response?.data?.message || 'İptal başarısız');
                  }
                }
              }}
            >
              <X className="h-4 w-4" />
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
        searchPlaceholder="Tedarikçi adı ara..."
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
        actionButton={
          (isAdmin || isManager) && (
            <Button
              className="h-9 gap-2 rounded-xl bg-primary text-primary-foreground shadow-sm"
              onClick={() => setIsCreateOpen(true)}
            >
              <Plus className="h-3.5 w-3.5" />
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
        emptyIcon={<Truck className="h-12 w-12 text-muted-foreground/30" />}
        rowKey={(r) => r.id}
        tableId="transactions_supplier_returns"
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
        <SupplierReturnDetailModal data={selected as any} onClose={() => setSelected(null)} />
      )}

      {isCreateOpen && (
        <CreateSupplierReturnModal
          onClose={() => setIsCreateOpen(false)}
          onSuccess={() => {
            setIsCreateOpen(false);
            refetch();
          }}
        />
      )}
    </div>
  );
}
