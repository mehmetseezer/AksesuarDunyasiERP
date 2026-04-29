import * as React from 'react';
import { ChevronLeft, ChevronRight, MoreHorizontal, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';

// ─── primitives ──────────────────────────────────────────────
const Pagination = ({ className, ...props }: React.ComponentProps<'nav'>) => (
  <nav
    role="navigation"
    aria-label="pagination"
    className={cn('mx-auto flex w-full justify-center', className)}
    {...props}
  />
);
Pagination.displayName = 'Pagination';

const PaginationContent = React.forwardRef<
  HTMLUListElement,
  React.ComponentProps<'ul'>
>(({ className, ...props }, ref) => (
  <ul
    ref={ref}
    className={cn('flex flex-row items-center gap-1', className)}
    {...props}
  />
));
PaginationContent.displayName = 'PaginationContent';

const PaginationItem = React.forwardRef<
  HTMLLIElement,
  React.ComponentProps<'li'>
>(({ className, ...props }, ref) => (
  <li ref={ref} className={cn('', className)} {...props} />
));
PaginationItem.displayName = 'PaginationItem';

type PaginationLinkProps = {
  isActive?: boolean;
  size?: 'default' | 'sm' | 'lg' | 'icon' | 'xs' | 'icon-xs' | 'icon-sm' | 'icon-lg';
} & React.ComponentProps<'button'>;

const PaginationLink = ({
  className,
  isActive,
  size = 'icon',
  ...props
}: PaginationLinkProps) => (
  <button
    aria-current={isActive ? 'page' : undefined}
    className={cn(
      buttonVariants({
        variant: isActive ? 'outline' : 'ghost',
        size,
      }),
      isActive && 'border-primary/30 bg-primary/5 font-semibold text-primary',
      'rounded-lg text-sm transition-all',
      size === 'icon' && 'h-9 w-9',
      size === 'icon-xs' && 'h-7 w-7',
      className,
    )}
    {...props}
  />
);
PaginationLink.displayName = 'PaginationLink';

const PaginationPrevious = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => (
  <PaginationLink
    aria-label="Önceki sayfaya git"
    className={cn('h-9 w-9 rounded-lg', className)}
    {...props}
  >
    <ChevronLeft className="h-4 w-4" />
  </PaginationLink>
);
PaginationPrevious.displayName = 'PaginationPrevious';

const PaginationNext = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => (
  <PaginationLink
    aria-label="Sonraki sayfaya git"
    className={cn('h-9 w-9 rounded-lg', className)}
    {...props}
  >
    <ChevronRight className="h-4 w-4" />
  </PaginationLink>
);
PaginationNext.displayName = 'PaginationNext';

const PaginationEllipsis = ({
  className,
  ...props
}: React.ComponentProps<'span'>) => (
  <span
    aria-hidden
    className={cn(
      'flex h-9 w-9 items-center justify-center text-muted-foreground',
      className,
    )}
    {...props}
  >
    <MoreHorizontal className="h-4 w-4" />
    <span className="sr-only">Daha fazla sayfa</span>
  </span>
);
PaginationEllipsis.displayName = 'PaginationEllipsis';

// ─── smart pagination bar ─────────────────────────────────────
interface PaginationBarProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  limit?: number;
  onLimitChange?: (limit: number) => void;
  className?: string;
  showJumpTo?: boolean;
  compact?: boolean;
}

function getPageNumbers(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const delta = 1;
  const left = current - delta;
  const right = current + delta;

  const pages: (number | 'ellipsis')[] = [];

  pages.push(1);
  if (left > 2) pages.push('ellipsis');

  for (let i = Math.max(2, left); i <= Math.min(total - 1, right); i++) {
    pages.push(i);
  }

  if (right < total - 1) pages.push('ellipsis');
  pages.push(total);

  return pages;
}

export function PaginationBar({
  page,
  totalPages,
  onPageChange,
  limit,
  onLimitChange,
  className,
  showJumpTo = true,
  compact = false,
}: PaginationBarProps) {
  const [jumpValue, setJumpValue] = React.useState('');

  if (totalPages <= 1 && !limit) return null;

  const pageNumbers = getPageNumbers(page, totalPages);

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault();
    const n = parseInt(jumpValue);
    if (!isNaN(n) && n >= 1 && n <= totalPages) {
      onPageChange(n);
      setJumpValue('');
    }
  };

  return (
    <div className={cn(
      'flex flex-col items-center gap-3 sm:flex-row sm:justify-between w-full px-2',
      compact && 'gap-2 justify-center py-1',
      className
    )}>
      {/* Left: limit selector */}
      {!compact && (
        <div className="flex items-center gap-2 shrink-0">
          {onLimitChange && limit && (
            <select
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              className="h-8 rounded-lg border border-border bg-background px-2 text-xs focus:outline-none focus:ring-2 focus:ring-ring/50"
            >
              {[10, 15, 25, 50, 100].map(val => (
                <option key={val} value={val}>{val} / Sayfa</option>
              ))}
            </select>
          )}
          {totalPages > 0 && (
            <p className="text-xs text-muted-foreground ml-2 hidden sm:block">
              Sayfa <span className="font-semibold text-foreground">{page}</span> / {totalPages}
            </p>
          )}
        </div>
      )}

      {/* Center: nav buttons */}
      {totalPages > 1 && (
        <Pagination className={cn("w-auto mx-0", !compact && "flex-1")}>
          <PaginationContent className={cn(compact && "gap-0.5")}>
            {/* First page */}
            <PaginationItem>
              <button
                onClick={() => onPageChange(1)}
                disabled={page <= 1}
                aria-label="İlk sayfa"
                className={cn(
                  buttonVariants({ variant: 'ghost', size: 'icon' }),
                  compact ? 'h-7 w-7' : 'h-9 w-9',
                  'rounded-lg',
                  page <= 1 && 'cursor-not-allowed opacity-40',
                )}
              >
                <ChevronsLeft className={cn(compact ? "h-3 w-3" : "h-4 w-4")} />
              </button>
            </PaginationItem>

            {/* Prev */}
            <PaginationItem>
              <PaginationPrevious
                onClick={() => onPageChange(page - 1)}
                disabled={page <= 1}
                className={cn(
                  compact ? 'h-7 w-7' : 'h-9 w-9',
                  page <= 1 ? 'cursor-not-allowed opacity-40' : ''
                )}
              >
                <ChevronLeft className={cn(compact ? "h-3 w-3" : "h-4 w-4")} />
              </PaginationPrevious>
            </PaginationItem>

            {pageNumbers.map((num, idx) =>
              num === 'ellipsis' ? (
                <PaginationItem key={`ellipsis-${idx}`}>
                  <PaginationEllipsis className={cn(compact && "h-7 w-7")} />
                </PaginationItem>
              ) : (
                <PaginationItem key={num}>
                  <PaginationLink
                    isActive={num === page}
                    onClick={() => onPageChange(num)}
                    size={compact ? "icon-xs" : "icon"}
                    className={cn(compact && "h-7 w-7 text-[11px]")}
                  >
                    {num}
                  </PaginationLink>
                </PaginationItem>
              ),
            )}

            {/* Next */}
            <PaginationItem>
              <PaginationNext
                onClick={() => onPageChange(page + 1)}
                disabled={page >= totalPages}
                className={cn(
                  compact ? 'h-7 w-7' : 'h-9 w-9',
                  page >= totalPages ? 'cursor-not-allowed opacity-40' : ''
                )}
              >
                <ChevronRight className={cn(compact ? "h-3 w-3" : "h-4 w-4")} />
              </PaginationNext>
            </PaginationItem>

            {/* Last page */}
            <PaginationItem>
              <button
                onClick={() => onPageChange(totalPages)}
                disabled={page >= totalPages}
                aria-label="Son sayfa"
                className={cn(
                  buttonVariants({ variant: 'ghost', size: 'icon' }),
                  compact ? 'h-7 w-7' : 'h-9 w-9',
                  'rounded-lg',
                  page >= totalPages && 'cursor-not-allowed opacity-40',
                )}
              >
                <ChevronsRight className={cn(compact ? "h-3 w-3" : "h-4 w-4")} />
              </button>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}

      {/* Right: jump to page */}
      {!compact && showJumpTo && totalPages > 5 && (
        <form onSubmit={handleJump} className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-muted-foreground">Git:</span>
          <input
            type="number"
            min={1}
            max={totalPages}
            value={jumpValue}
            onChange={(e) => setJumpValue(e.target.value)}
            placeholder="No"
            className="h-8 w-14 rounded-lg border border-border bg-background px-2 text-xs text-center focus:outline-none focus:ring-2 focus:ring-ring/50"
          />
          <button
            type="submit"
            className={cn(
              buttonVariants({ variant: 'outline', size: 'sm' }),
              'h-8 px-2 text-xs rounded-lg',
            )}
          >
            Git
          </button>
        </form>
      )}
    </div>
  );
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
};
