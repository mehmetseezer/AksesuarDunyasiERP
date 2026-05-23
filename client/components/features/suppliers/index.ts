/**
 * Suppliers feature components.
 * 
 * Domain-specific supplier modals and components.
 * Unlike customers/employees which re-export from root,
 * these were extracted from inline page definitions.
 */
export { SupplierPaymentModal } from './SupplierPaymentModal';
export { PurchaseDetailModal } from './PurchaseDetailModal';

// Re-exports from root for completeness
export { SupplierFormModal } from '@/components/supplier-form-modal';
export { SupplierSearchInline } from '@/components/supplier-search-inline';
