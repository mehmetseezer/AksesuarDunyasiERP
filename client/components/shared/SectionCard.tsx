'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface SectionCardProps {
  /** Kart başlığı */
  title?: React.ReactNode;
  /** Kart açıklaması */
  description?: React.ReactNode;
  /** Başlık satırı sağ tarafı (aksiyon, badge vb.) */
  headerRight?: React.ReactNode;
  /** Kart içeriği */
  children: React.ReactNode;
  /** İçeriğe padding uygulanmasın mı? — tablolar için kullan */
  noPadding?: boolean;
  /** Header'ı gizle */
  noHeader?: boolean;
  /** Ek sınıf */
  className?: string;
  /** CardContent sınıfı */
  contentClassName?: string;
  /** Header'a ikon ekle */
  icon?: React.ReactNode;
}

/**
 * Standart bölüm kartı — tüm tablo ve bölüm sayfalarında kullan.
 *
 * @example
 * <SectionCard title="Alım Geçmişi" icon={<Package />} noPadding>
 *   <DataTable ... />
 * </SectionCard>
 */
export function SectionCard({
  title,
  description,
  headerRight,
  children,
  noPadding = false,
  noHeader = false,
  className,
  contentClassName,
  icon,
}: SectionCardProps) {
  return (
    <Card className={cn('border-border/60 overflow-hidden', className)}>
      {!noHeader && (title || description || headerRight) && (
        <CardHeader
          className={cn(
            'border-b border-border/60 px-4 sm:px-6',
            (headerRight) && 'flex flex-row items-center justify-between gap-3',
          )}
        >
          <div className="min-w-0 flex-1">
            {title && (
              <CardTitle className="flex items-center gap-2 text-base font-bold">
                {icon && <span className="shrink-0 text-primary">{icon}</span>}
                <span className="truncate">{title}</span>
              </CardTitle>
            )}
            {description && (
              <CardDescription className="mt-0.5">{description}</CardDescription>
            )}
          </div>
          {headerRight && (
            <div className="shrink-0">{headerRight}</div>
          )}
        </CardHeader>
      )}

      <CardContent
        className={cn(
          noPadding ? 'p-0' : 'p-4 sm:p-6',
          noPadding && 'overflow-x-auto',
          contentClassName,
        )}
      >
        {children}
      </CardContent>
    </Card>
  );
}
