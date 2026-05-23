'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  /** Ana başlık metni */
  title: string;
  /** Alt açıklama metni */
  description?: string;
  /** Sağ tarafta gösterilecek aksiyonlar (butonlar vb.) */
  actions?: React.ReactNode;
  /** Geri git linki — varsa sol üstte "Geri" butonu gösterilir */
  backHref?: string;
  /** Geri butonu etiketi — default: 'Geri' */
  backLabel?: string;
  /** Başlığın yanında ikon */
  icon?: React.ReactNode;
  /** Ek className */
  className?: string;
}

/**
 * Tüm sayfalar için standart sayfa başlığı bileşeni.
 * Mobil-first, responsive ve dark mode uyumludur.
 *
 * @example
 * <PageHeader
 *   title="Tedarikçiler"
 *   description="Tedarikçi firmalar ve borç durumu"
 *   backHref="/dashboard"
 *   actions={<Button>Yeni Tedarikçi</Button>}
 * />
 */
export function PageHeader({
  title,
  description,
  actions,
  backHref,
  backLabel = 'Geri',
  icon,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn('flex flex-col gap-2 animate-fade-in-up', className)}>
      {/* Back navigation */}
      {backHref && (
        <div>
          <Button
            asChild
            size="sm"
            variant="ghost"
            className="gap-1.5 h-8 -ml-2 text-muted-foreground hover:text-foreground"
          >
            <Link href={backHref}>
              <ArrowLeft className="h-3.5 w-3.5" />
              {backLabel}
            </Link>
          </Button>
        </div>
      )}

      {/* Title row */}
      <div className="page-header">
        <div className="min-w-0">
          <h1 className={cn('page-title flex items-center gap-2 min-w-0', icon && 'gap-2')}>
            {icon && (
              <span className="shrink-0 flex items-center">{icon}</span>
            )}
            <span className="truncate">{title}</span>
          </h1>
          {description && (
            <p className="page-description mt-0.5">{description}</p>
          )}
        </div>
        {actions && (
          <div className="flex items-center gap-2 flex-wrap mt-1 sm:mt-0 shrink-0">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
