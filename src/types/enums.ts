export type Provider = 'MPESA' | 'EQUITY' | 'KCB' | 'ABSA';
export type TransactionDirection = 'CREDIT' | 'DEBIT';
export type TransactionCategory =
  | 'DEPOSIT'
  | 'WITHDRAWAL'
  | 'TRANSFER'
  | 'COMMISSION'
  | 'CHARGE'
  | 'REVERSAL'
  | 'OTHER';
export type AccountStatus = 'active' | 'inactive' | 'error' | 'pending';
export type ReconciliationStatus = 'MATCHED' | 'DISCREPANCY' | 'PENDING';
export type ReportPeriod = 'today' | 'yesterday' | 'week' | 'month';
