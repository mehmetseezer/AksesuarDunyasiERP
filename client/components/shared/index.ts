/**
 * Shared components barrel export.
 * 
 * Bu klasör, tüm sayfalarda kullanılan domain-agnostic bileşenleri içerir.
 * - PageHeader:    Standart sayfa başlığı
 * - SectionCard:   Standart bölüm kartı (tablo + içerik alanları)
 * - StatusBadge:   Tüm durum badge'leri (TransactionStatus, ItemStatus, EntityStatus)
 * - ConfirmDialog: Yeniden kullanılabilir onay dialog'u
 * - EmptyState:    Boş veri durumu
 */

export { PageHeader } from './PageHeader';
export { SectionCard } from './SectionCard';
export {
  TransactionStatusBadge,
  ItemStatusBadge,
  EntityStatusBadge,
  type TransactionStatus,
  type ItemStatus,
  type EntityStatus,
} from './StatusBadge';
export { ConfirmDialog } from './ConfirmDialog';
export { EmptyState } from './EmptyState';
