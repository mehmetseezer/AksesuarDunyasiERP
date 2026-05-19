// ==================== PAGINATION ====================
export interface PaginatedMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginatedMeta;
}

// ==================== AUTH & COMPANY ====================
export type Role = 'ADMIN' | 'MANAGER' | 'STAFF';
export type EmployeeStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export interface Employee {
  id: number;
  name: string;
  email: string;
  role: Role;
  status: EmployeeStatus;
  last_login_at: string | null;
  employment_date?: string | null;
  salary: string | number;
  commission_balance: string | number;
  advance_balance: string | number;
  balance: string | number;
  created_at: string;
  updated_at: string;
  calculated_balance?: string | number;
  ledgers?: Ledger[];
  _count?: {
    sales: number;
    purchases: number;
  };
  commissionRules?: CommissionRule[];
  commissions?: Commission[];
}

// ==================== PRODUCTS ====================
export interface BulkProduct {
  id: number;
  company_id: number;
  barcode: string | null;
  brand: string;
  model: string;
  category: string | null;
  quantity: number;
  purchase_price: string;
  selling_price: string;
  created_at: string;
  updated_at: string;
  purchaseItems?: PurchaseItem[];
  saleItems?: SaleItem[];
  returnItems?: ReturnItem[];
  supplierReturnItems?: SupplierReturnItem[];
  stockMovements?: StockMovement[];
}

export type DeviceStatus = 'IN_STOCK' | 'SOLD' | 'REPAIR' | 'RETURNED';
export type DeviceCondition = 'NEW' | 'USED' | 'DISPLAY';

export interface SingleDevice {
  id: number;
  company_id: number;
  imei: string | null;
  name: string;
  capacity: string | null;
  warranty: string | null;
  battery_health: number | null;
  device_condition: DeviceCondition;
  condition_note: string | null;
  status: DeviceStatus;
  purchase_price: string;
  selling_price: string | null;
  color: string | null;
  has_box: boolean;
  image_urls: string[] | null;
  is_showcase: boolean;
  description: string | null;
  created_at: string;
  updated_at: string;
  supplier?: { id: number; name: string } | null;
  saleItems?: SaleItem[];
  purchaseItems?: PurchaseItem[];
  returnItems?: ReturnItem[];
  supplierReturnItems?: SupplierReturnItem[];
  stockMovements?: StockMovement[];
}

// ==================== CARİLER ====================
export interface Customer {
  id: number;
  company_id: number;
  name: string;
  phone: string;
  identity_no: string | null;
  balance: string;
  calculated_balance?: string | number;
  ledgers?: Ledger[];
  created_at: string;
  updated_at: string;
  sales?: Sale[];
  purchases?: Purchase[];
  trades?: Trade[];
  returns?: Return[];
}

export interface Supplier {
  id: number;
  company_id: number;
  name: string;
  phone: string | null;
  total_debt: string;
  total_debt_usd: string;
  created_at: string;
  updated_at: string;
}

export type ItemStatus = 'NORMAL' | 'RETURNED' | 'PARTIALLY_RETURNED';
export type TransactionStatus = 'COMPLETED' | 'RETURNED' | 'PARTIALLY_RETURNED' | 'CANCELLED';

// ==================== TİCARİ HAREKETLER ====================
export interface SaleItem {
  id: number;
  sale_id: number;
  bulk_product_id: number | null;
  single_device_id: number | null;
  quantity: number;
  returned_quantity: number;
  unit_price: string;
  status: ItemStatus;
  bulkProduct?: { brand: string; model: string; barcode?: string | null; purchase_price?: string | number } | null;
  singleDevice?: { id: number; name: string; imei: string; purchase_price?: string | number } | null;
}

export interface Commission {
  id: number;
  employee_id: number;
  sale_id: number;
  rule_id: number | null;
  rule_snapshot: Record<string, unknown> | null;
  amount: string;
  created_at: string;
  rule?: { name: string } | null;
}

export interface Sale {
  id: number;
  company_id: number;
  employee_id: number;
  customer_id: number | null;
  total_amount: string;
  paid_amount: string;
  cash_amount?: string;
  card_amount?: string;
  paid_amount_usd?: string | number | null;
  payment_currency?: string | null;
  profit: string;
  trade_id: string | null;
  description: string | null;
  status: TransactionStatus;
  usd_rate?: string | number;
  created_at: string;
  updated_at: string;
  supplier_id: number | null;
  supplier_amount: string | null;
  customer?: { name: string; phone?: string } | null;
  employee?: { name: string } | null;
  items?: SaleItem[];
  commissions?: Commission[];
  supplierReturns?: SupplierReturn[];
  trade?: any;
}

export interface PurchaseItem {
  id: number;
  purchase_id: number;
  bulk_product_id: number | null;
  single_device_id: number | null;
  quantity: number;
  returned_quantity: number;
  unit_cost: string;
  status: ItemStatus;
  bulkProduct?: { brand: string; model: string; barcode?: string | null; quantity: number } | null;
  singleDevice?: { id: number; name: string; imei: string; status: DeviceStatus } | null;
}

export interface Purchase {
  id: number;
  company_id: number;
  employee_id: number;
  supplier_id: number | null;
  customer_id: number | null;
  total_amount: string;
  paid_amount: string;
  paid_amount_usd?: string | number | null;
  payment_currency?: string | null;
  trade_id: string | null;
  description: string | null;
  status: TransactionStatus;
  usd_rate?: string | number;
  created_at: string;
  updated_at: string;
  supplier?: { name: string } | null;
  customer?: { name: string } | null;
  employee?: { name: string } | null;
  items?: PurchaseItem[];
  supplierReturns?: SupplierReturn[];
}

export interface ReturnItem {
  id: number;
  return_id: number;
  sale_item_id: number;
  bulk_product_id: number | null;
  single_device_id: number | null;
  quantity: number;
  unit_price: string;
  bulkProduct?: { brand: string; model: string; barcode?: string | null } | null;
  singleDevice?: { id: number; name: string; imei: string } | null;
}

export interface Return {
  id: number;
  company_id: number;
  sale_id: number;
  employee_id: number;
  customer_id: number | null;
  total_amount: string;
  refund_amount: string;
  reason: string | null;
  description: string | null;
  usd_rate?: string | number;
  created_at: string;
  status: TransactionStatus;
  customer?: { name: string; phone?: string } | null;
  employee?: { name: string } | null;
  sale?: { id: number; trade_id: string | null } | null;
  items?: ReturnItem[];
}

export interface Trade {
  id: number;
  company_id: number;
  employee_id: number;
  customer_id: number;
  sale_id: number;
  purchase_id: number;
  trade_in_value: string;
  sale_total: string;
  remaining_amount: string;
  paid_amount: string;
  cash_amount?: string;
  card_amount?: string;
  trade_id: string | null;
  description: string | null;
  status: TransactionStatus;
  usd_rate?: string | number;
  created_at: string;
  updated_at: string;
  customer?: { name: string; phone?: string } | null;
  employee?: { name: string } | null;
  sale?: {
    id: number;
    total_amount: string;
    items?: SaleItem[];
  } | null;
  purchase?: {
    id: number;
    total_amount: string;
    items?: Array<{ singleDevice?: { id: number; name: string; imei: string } | null }>;
  } | null;
}

// ==================== KOMİSYON ====================
export type CommissionType = 'PERCENTAGE' | 'STATIC' | 'TIERED' | 'DAILY_PROFIT_PERCENTAGE';

export interface CommissionRule {
  id: number;
  company_id: number;
  employee_id: number | null;
  name: string;
  min_profit: string;
  type: CommissionType;
  value: string;
  step_amount: string | null;
  step_value: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ==================== DENETİM ====================
export type AuditAction =
  | 'LOGIN'
  | 'LOGOUT'
  | 'REGISTER'
  | 'EMPLOYEE_CREATE'
  | 'EMPLOYEE_UPDATE'
  | 'EMPLOYEE_DELETE'
  | 'SALE_CREATE'
  | 'SALE_UPDATE'
  | 'SALE_DELETE'
  | 'PURCHASE_CREATE'
  | 'EXPENSE_CREATE'
  | 'PRICE_UPDATE'
  | 'STOCK_ADJUSTMENT';

export interface AuditLog {
  id: number;
  company_id: number;
  employee_id: number;
  action: AuditAction;
  entity: string;
  entity_id: number | null;
  old_value: Record<string, unknown> | null;
  new_value: Record<string, unknown> | null;
  created_at: string;
  employee?: { name: string; role: Role } | null;
}

// = =================== CASH & TRANSACTIONS ====================
export type CashTransactionType = 
  | 'SALE_INCOME' | 'PURCHASE_PAYMENT' | 'EXPENSE_OUT' | 'CUSTOMER_PAYMENT' 
  | 'SUPPLIER_PAYMENT' | 'REFUND_OUT' | 'OTHER_INCOME'
  | 'SALARY_PAYMENT' | 'COMMISSION_PAYMENT' | 'ADVANCE_PAYMENT' | 'DEBT_PAYMENT'
  | 'TRADE';

export interface CashTransaction {
  id: number;
  company_id: number;
  cash_register_id: number;
  type: CashTransactionType;
  amount: string;
  description: string | null;
  reference_id: number | null;
  created_at: string;
}

export interface DashboardSummary {
  todaySales: string;
  totalStock: number;
  pendingReceivables: string;
  todayCommission: string;
  recentTransactions?: {
    title: string;
    meta: string;
    amount: string;
    time: string;
    positive: boolean;
  }[];
}

// ==================== TEDARİKÇİ İADELERİ ====================

export interface SupplierReturnItem {
  id: number;
  supplier_return_id: number;
  purchase_item_id: number | null;
  bulk_product_id: number | null;
  single_device_id: number | null;
  quantity: number;
  unit_price: string;
  bulkProduct?: { brand: string; model: string; barcode?: string | null } | null;
  singleDevice?: { id: number; name: string; imei: string } | null;
  purchaseItem?: {
    purchase: { id: number; created_at: string };
  } | null;
}

export interface SupplierReturn {
  id: number;
  company_id: number;
  supplier_id: number;
  employee_id: number;
  purchase_id: number | null;
  total_amount: string;
  received_amount: string;
  received_currency: string;
  reason: string | null;
  description: string | null;
  status: TransactionStatus;
  usd_rate?: string | number;
  created_at: string;
  updated_at: string;
  supplier?: { name: string } | null;
  employee?: { name: string } | null;
  purchase?: { id: number } | null;
  items?: SupplierReturnItem[];
}

// ==================== LEDGER ====================

export type LedgerType = 
  | 'SALARY'
  | 'SALARY_PAYMENT'
  | 'COMMISSION'
  | 'ADVANCE'
  | 'EXPENSE'
  | 'SALE'
  | 'CUSTOMER_PAYMENT'
  | 'RETURN'
  | 'ADJUSTMENT';

export interface Ledger {
  id: number;
  company_id: number;
  employee_id?: number;
  customer_id?: number;
  type: LedgerType;
  amount: string;
  reference_id?: number;
  description?: string;
  created_at: string;
}

export type MovementType = 'IN' | 'OUT' | 'ADJUSTMENT';

export interface StockMovement {
  id: number;
  company_id: number;
  type: MovementType;
  quantity: number;
  reason: string | null;
  created_at: string;
  bulk_product_id: number | null;
  single_device_id: number | null;
}

