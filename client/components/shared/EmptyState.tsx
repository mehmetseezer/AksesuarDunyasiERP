'use client';

import { cn } from '@/lib/utils';
import { PackageSearch } from 'lucide-react';

interface EmptyStateProps {
  /** Başlık metni */
  title?: string;
  /** Alt açıklama */
  description?: string;
  /** İkon bileşeni */
  icon?: React.ReactNode;
  /** Ekstra aksiyonlar (buton vb.) */
  action?: React.ReactNode;
  /** Ek sınıf */
  className?: string;
}

/**
 * Boş veri durumu için standart boş durum bileşeni.
 *
 * @example
 * <EmptyState
 *   icon={<Truck />}
 *   title="Tedarikçi bulunamadı"
 *   description="Arama kriterlerinizi değiştirin veya yeni tedarikçi ekleyin."
 *   action={<Button>Yeni Tedarikçi</Button>}
 * />
 */
export function EmptyState({
  title = 'Kayıt bulunamadı',
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-16 px-4 text-center gap-3',
        className,
      )}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted/60 text-muted-foreground/50">
        {icon ?? <PackageSearch className="h-7 w-7" />}
      </div>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        {description && (
          <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
