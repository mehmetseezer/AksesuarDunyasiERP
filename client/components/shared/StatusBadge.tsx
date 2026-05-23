'use client';

import { cn } from '@/lib/utils';

// ─── Transaction / Purchase status types ──────────────────────────
export type TransactionStatus =
  | 'COMPLETED'
  | 'RETURNED'
  | 'PARTIALLY_RETURNED'
  | 'CANCELLED'
  | 'PENDING';

// ─── Item status types ────────────────────────────────────────────
export type ItemStatus = 'NORMAL' | 'RETURNED' | 'PARTIALLY_RETURNED';

// ─── Employee/account status types ───────────────────────────────
export type EntityStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

// ─── Config maps ─────────────────────────────────────────────────
const transactionStatusConfig: Record<
  TransactionStatus,
  { label: string; className: string }
> = {
  COMPLETED:          { label: 'Tamamlandı',   className: 'badge-emerald' },
  RETURNED:           { label: 'İade Edildi',  className: 'badge-rose' },
  PARTIALLY_RETURNED: { label: 'Kısmi İade',   className: 'badge-amber' },
  CANCELLED:          { label: 'İptal Edildi', className: 'badge-slate' },
  PENDING:            { label: 'Beklemede',    className: 'badge-amber' },
};

const entityStatusConfig: Record<
  EntityStatus,
  { label: string; className: string }
> = {
  ACTIVE:    { label: 'Aktif',  className: 'badge-emerald' },
  INACTIVE:  { label: 'Pasif',  className: 'badge-slate' },
  SUSPENDED: { label: 'Askıda', className: 'badge-amber' },
};

// ─── Components ──────────────────────────────────────────────────

/**
 * İşlem durumu badge'i (COMPLETED, RETURNED, vb.)
 *
 * @example
 * <TransactionStatusBadge status={row.status} />
 */
export function TransactionStatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const cfg =
    transactionStatusConfig[status as TransactionStatus] ?? {
      label: status,
      className: 'badge-slate',
    };

  return (
    <span className={cn(cfg.className, className)}>
      {cfg.label}
    </span>
  );
}

/**
 * Alım kalemi iade durumu badge'i (RETURNED, PARTIALLY_RETURNED)
 * NORMAL durumunda hiçbir şey render etmez.
 *
 * @example
 * <ItemStatusBadge status={item.status} returnedQty={item.returned_quantity} totalQty={item.quantity} />
 */
export function ItemStatusBadge({
  status,
  returnedQty,
  totalQty,
  className,
}: {
  status: string;
  returnedQty: number;
  totalQty: number;
  className?: string;
}) {
  if (status === 'NORMAL') return null;

  if (status === 'RETURNED') {
    return (
      <span
        className={cn(
          'inline-flex items-center rounded-full bg-destructive/10 text-destructive border border-destructive/20 text-[10px] font-semibold px-1.5 py-0.5 ml-1',
          className,
        )}
      >
        İade Edildi
      </span>
    );
  }

  if (status === 'PARTIALLY_RETURNED') {
    return (
      <span
        className={cn(
          'inline-flex items-center rounded-full bg-warning/10 text-warning border border-warning/20 text-[10px] font-semibold px-1.5 py-0.5 ml-1',
          className,
        )}
      >
        {returnedQty}/{totalQty} İade
      </span>
    );
  }

  return null;
}

/**
 * Personel / hesap durum badge'i (ACTIVE, INACTIVE, SUSPENDED)
 *
 * @example
 * <EntityStatusBadge status={employee.status} />
 */
export function EntityStatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const cfg =
    entityStatusConfig[status as EntityStatus] ?? {
      label: status,
      className: 'badge-slate',
    };

  return (
    <span className={cn(cfg.className, className)}>
      {cfg.label}
    </span>
  );
}
