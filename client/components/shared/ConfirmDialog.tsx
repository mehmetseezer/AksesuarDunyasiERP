'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Loader2, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ConfirmDialogProps {
  /** Diyalog açık mı? */
  open: boolean;
  /** Diyalog kapatma handler'ı */
  onOpenChange: (open: boolean) => void;
  /** Başlık */
  title: string;
  /** Açıklama metni */
  description?: React.ReactNode;
  /** Onay butonu etiketi — default: 'Onayla' */
  confirmLabel?: string;
  /** İptal butonu etiketi — default: 'İptal' */
  cancelLabel?: string;
  /** Onay işlemi yüklenme durumu */
  isLoading?: boolean;
  /** Onay handler'ı */
  onConfirm: () => void;
  /** Onay butonunun varyantı — default: 'destructive' */
  variant?: 'destructive' | 'default';
  /** İkon göster — default: true */
  showIcon?: boolean;
}

/**
 * Yeniden kullanılabilir onay dialog bileşeni.
 * Silme, iptal ve geri alınamaz işlemler için kullanın.
 *
 * @example
 * <ConfirmDialog
 *   open={!!deleteTarget}
 *   onOpenChange={() => setDeleteTarget(null)}
 *   title="Tedarikçiyi sil?"
 *   description={<>Bu işlem <strong>geri alınamaz</strong>.</>}
 *   onConfirm={handleDelete}
 *   isLoading={isDeleting}
 * />
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Onayla',
  cancelLabel = 'İptal',
  isLoading = false,
  onConfirm,
  variant = 'destructive',
  showIcon = true,
}: ConfirmDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="flex items-start gap-3">
            {showIcon && (
              <div
                className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                  variant === 'destructive'
                    ? 'bg-destructive/10 text-destructive'
                    : 'bg-primary/10 text-primary',
                )}
              >
                <AlertTriangle className="h-5 w-5" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <AlertDialogTitle className="text-base font-bold tracking-tight">
                {title}
              </AlertDialogTitle>
              {description && (
                <AlertDialogDescription className="mt-1 text-sm leading-relaxed">
                  {description}
                </AlertDialogDescription>
              )}
            </div>
          </div>
        </AlertDialogHeader>

        <AlertDialogFooter className="mt-2 gap-2">
          <AlertDialogCancel disabled={isLoading} className="font-semibold">
            {cancelLabel}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              onConfirm();
            }}
            disabled={isLoading}
            className={cn(
              'font-bold gap-2',
              variant === 'destructive' &&
                'bg-destructive hover:bg-destructive/90 focus:ring-destructive',
            )}
          >
            {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
