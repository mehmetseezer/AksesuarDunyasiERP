import * as React from 'react';
import { Loader2, Settings2, Check, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

// ─── Column definition ────────────────────────────────────────
export interface ColumnDef<T> {
  key: string;
  header: string;
  className?: string;
  headerClassName?: string;
  render?: (row: T, index: number) => React.ReactNode;
  defaultVisible?: boolean;
}

// ─── DataTable props ─────────────────────────────────────────
interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  isLoading?: boolean;
  emptyText?: string;
  emptyIcon?: React.ReactNode;
  rowKey?: (row: T, index: number) => string | number;
  onRowClick?: (row: T) => void;
  className?: string;
  tableId?: string; // used for persistence
  page?: number;
  limit?: number;
  showIndex?: boolean;
}

// ─── Skeleton rows ───────────────────────────────────────────
function SkeletonRow({ cols }: { cols: number }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 animate-pulse rounded-md bg-muted" />
        </td>
      ))}
    </tr>
  );
}

// ─── DataTable ───────────────────────────────────────────────
export function DataTable<T extends object>({
  columns: userColumns,
  data,
  isLoading = false,
  emptyText = 'Kayıt bulunamadı.',
  emptyIcon,
  rowKey,
  onRowClick,
  className,
  tableId,
  page,
  limit,
  showIndex = true,
}: DataTableProps<T>) {
  const initialColumns = React.useMemo(() => {
    if (!showIndex) return userColumns;
    
    const indexCol: ColumnDef<T> = {
      key: '_row_index',
      header: '#',
      headerClassName: 'w-12 text-center',
      className: 'text-center font-mono text-xs text-muted-foreground bg-muted/5 group-hover:bg-muted/10 transition-colors',
      render: (_, index) => {
        if (page !== undefined && limit !== undefined) {
          return (page - 1) * limit + index + 1;
        }
        return index + 1;
      }
    };
    return [indexCol, ...userColumns];
  }, [userColumns, page, limit, showIndex]);
  const [visibleKeys, setVisibleKeys] = React.useState<Set<string>>(() => {
    if (typeof window === 'undefined') return new Set(initialColumns.map(c => c.key));
    
    const saved = tableId ? localStorage.getItem(`dt_cols_${tableId}`) : null;
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return new Set(parsed);
      } catch (e: unknown) {
        console.error('Failed to parse saved columns', e);
      }
    }
    
    // Default visibility
    return new Set(
      initialColumns
        .filter((c) => c.defaultVisible !== false)
        .map((c) => c.key)
    );
  });

  const columns = React.useMemo(
    () => initialColumns.filter((c) => visibleKeys.has(c.key)),
    [initialColumns, visibleKeys]
  );

  const toggleColumn = (key: string) => {
    setVisibleKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        if (next.size > 1) next.delete(key);
      } else {
        next.add(key);
      }
      
      if (tableId) {
        localStorage.setItem(`dt_cols_${tableId}`, JSON.stringify(Array.from(next)));
      }
      return next;
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-end px-1">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-8 gap-2 border-dashed text-xs text-muted-foreground hover:text-foreground">
              <Settings2 className="h-3.5 w-3.5" />
              Görünüm
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>Sütunları Yönet</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {initialColumns.map((col) => (
              <DropdownMenuCheckboxItem
                key={col.key}
                checked={visibleKeys.has(col.key)}
                onCheckedChange={() => toggleColumn(col.key)}
                onSelect={(e) => e.preventDefault()}
              >
                {col.header}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div
        className={cn(
          'w-full overflow-hidden rounded-xl border border-border/60 bg-card shadow-sm',
          className,
        )}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            {/* Header */}
            <thead>
              <tr className="border-b border-border/60 bg-muted/30">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={cn(
                      'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground/70',
                      col.headerClassName,
                    )}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>

            {/* Body */}
            <tbody className="divide-y divide-border/40">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <SkeletonRow key={i} cols={columns.length} />
                ))
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={columns.length}>
                    <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-3">
                      {emptyIcon || (
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted/20">
                          <Plus className="h-5 w-5 opacity-20" />
                        </div>
                      )}
                      <p className="text-sm font-medium">{emptyText}</p>
                    </div>
                  </td>
                </tr>
              ) : (
                data.map((row, index) => (
                  <tr
                    key={rowKey ? rowKey(row, index) : index}
                    onClick={() => onRowClick?.(row)}
                    className={cn(
                      'group transition-colors hover:bg-muted/40',
                      onRowClick && 'cursor-pointer',
                    )}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={cn(
                          'px-4 py-3 text-foreground transition-colors',
                          col.className,
                        )}
                      >
                        {col.render
                          ? col.render(row, index)
                          : ((row as Record<string, unknown>)[col.key] as React.ReactNode ?? '—')}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
