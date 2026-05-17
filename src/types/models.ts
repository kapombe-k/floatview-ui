import type {
  Provider,
  TransactionDirection,
  TransactionCategory,
  AccountStatus,
  ReconciliationStatus,
  ReportPeriod,
} from './enums';

export interface Account {
  id: string;
  provider: Provider;
  accountNumber: string; // masked e.g. ***1234
  accountName: string;
  nickname: string;
  currentBalance: number;
  computedBalance: number;
  status: AccountStatus;
  lastPolledAt: string; // ISO date string
  lastSyncedAt: string;
  todayCredits: { count: number; total: number };
  todayDebits: { count: number; total: number };
  todayNet: number;
  reconciliationStatus: ReconciliationStatus;
  discrepancy?: number;
  isRefreshing?: boolean;
}

export interface Transaction {
  id: string;
  accountId: string;
  provider: Provider;
  externalRef: string;
  direction: TransactionDirection;
  amount: number;
  currency: string;
  balanceAfter?: number;
  counterpartyName?: string;
  counterpartyId?: string;
  description: string;
  category: TransactionCategory;
  transactionTime: string; // ISO date string
  syncedAt: string;
}

export interface RecentTransaction {
  type: 'CREDIT' | 'DEBIT';
  description: string;
  provider: string;
  time: string;
  amount: number;
}

export interface DashboardData {
  totalFloat: number;
  totalTodayCredits: number;
  totalTodayDebits: number;
  todayNet: number;
  accounts: Account[];
  lastUpdated: string;
  recentTransactions: RecentTransaction[];
}

export interface DailyDataPoint {
  date: string;
  credits: number;
  debits: number;
  balance: number;
}

export interface ProviderBreakdownItem {
  provider: Provider;
  balance: number;
  percentage: number;
  color: string;
}

export interface AuthUser {
  id: string;
  shopName: string;
  email: string;
  phone: string;
}

export interface ReportSummary {
  period: ReportPeriod;
  totalFloat: number;
  credits: number;
  debits: number;
  net: number;
  transactionCount: number;
  providerBreakdown: ProviderBreakdownItem[];
}

export interface TransactionFilters {
  providers: Provider[];
  direction: TransactionDirection | 'ALL';
  dateRange: 'today' | 'yesterday' | 'week' | 'month' | 'custom';
  search: string;
  minAmount?: number;
  maxAmount?: number;
}
