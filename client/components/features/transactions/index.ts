export { SalesTab } from './SalesTab';
export { PurchasesTab } from './PurchasesTab';
export { ReturnsTab } from './ReturnsTab';
export { SupplierReturnsTab } from './SupplierReturnsTab';
export { TradesTab } from './TradesTab';

export { SaleDetailModal } from './SaleDetailModal';
export { ReturnDetailModal } from './ReturnDetailModal';
export { TradeDetailModal } from './TradeDetailModal';
export { SupplierReturnDetailModal } from './SupplierReturnDetailModal';

// Re-export PurchaseDetailModal from suppliers feature for completeness
export { PurchaseDetailModal } from '@/components/features/suppliers/PurchaseDetailModal';
export { CreateReturnModal } from './CreateReturnModal';
export { dateStr, renderProducts } from './utils';
