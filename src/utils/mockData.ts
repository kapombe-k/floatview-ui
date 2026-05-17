import type { Account, Transaction, DailyDataPoint, ProviderBreakdownItem, ReportSummary } from '../types/models';
import { isoMinutesAgo, isoHoursAgo, getProviderColor } from './formatters';

export const MOCK_ACCOUNTS: Account[] = [
  {
    id: 'acc-mpesa-01',
    provider: 'MPESA',
    accountNumber: '***4521',
    accountName: 'M-PESA Till 174521',
    nickname: 'Main Till',
    currentBalance: 45230.50,
    computedBalance: 45230.50,
    status: 'active',
    lastPolledAt: isoMinutesAgo(2),
    lastSyncedAt: isoMinutesAgo(5),
    todayCredits: { count: 23, total: 48500 },
    todayDebits: { count: 18, total: 36200 },
    todayNet: 12300,
    reconciliationStatus: 'MATCHED',
  },
  {
    id: 'acc-equity-01',
    provider: 'EQUITY',
    accountNumber: '***3591',
    accountName: 'Equity Bank Agent',
    nickname: 'Equity Float',
    currentBalance: 85400.00,
    computedBalance: 85400.00,
    status: 'active',
    lastPolledAt: isoMinutesAgo(3),
    lastSyncedAt: isoMinutesAgo(8),
    todayCredits: { count: 5, total: 95000 },
    todayDebits: { count: 3, total: 32000 },
    todayNet: 63000,
    reconciliationStatus: 'MATCHED',
  },
  {
    id: 'acc-kcb-01',
    provider: 'KCB',
    accountNumber: '***7843',
    accountName: 'KCB Agent Account',
    nickname: 'KCB Float',
    currentBalance: 32150.00,
    computedBalance: 32400.00,
    status: 'active',
    lastPolledAt: isoMinutesAgo(8),
    lastSyncedAt: isoMinutesAgo(15),
    todayCredits: { count: 8, total: 28000 },
    todayDebits: { count: 12, total: 41500 },
    todayNet: -13500,
    reconciliationStatus: 'DISCREPANCY',
    discrepancy: -250,
  },
  {
    id: 'acc-absa-01',
    provider: 'ABSA',
    accountNumber: '***0822',
    accountName: 'ABSA Agent Account',
    nickname: 'ABSA Float',
    currentBalance: 18750.00,
    computedBalance: 18750.00,
    status: 'active',
    lastPolledAt: isoMinutesAgo(1),
    lastSyncedAt: isoMinutesAgo(4),
    todayCredits: { count: 2, total: 15500 },
    todayDebits: { count: 1, total: 8000 },
    todayNet: 7500,
    reconciliationStatus: 'MATCHED',
  },
];

const kenyanNames = [
  'Peter Otieno', 'Mary Wanjiru', 'John Kamau', 'Grace Achieng',
  'Samuel Mwangi', 'Faith Njeri', 'Daniel Omondi', 'Esther Wambui',
  'James Kariuki', 'Agnes Nyambura', 'David Kipchoge', 'Mercy Wairimu',
  'George Mutua', 'Beatrice Auma', 'Simon Kiptoo', 'Alice Njoki',
  'Moses Wekesa', 'Catherine Adhiambo', 'Joseph Chege', 'Rose Mutindi',
];

function randomName(): string {
  return kenyanNames[Math.floor(Math.random() * kenyanNames.length)];
}

function randomPhone(): string {
  const prefix = ['0712', '0723', '0734', '0745', '0756', '0768', '0790'];
  return prefix[Math.floor(Math.random() * prefix.length)] + Math.floor(100000 + Math.random() * 900000);
}

function randomAmount(min: number, max: number): number {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

const categories = ['DEPOSIT', 'WITHDRAWAL', 'TRANSFER', 'COMMISSION', 'CHARGE'] as const;

function makeTransaction(
  index: number,
  accountId: string,
  provider: Account['provider'],
  hoursAgo: number,
): Transaction {
  const direction = index % 3 === 0 ? 'DEBIT' : 'CREDIT';
  const isCommission = index % 7 === 0;
  const isCharge = index % 11 === 0;
  const name = randomName();
  const cat = isCommission ? 'COMMISSION' : isCharge ? 'CHARGE' : direction === 'CREDIT' ? 'DEPOSIT' : 'WITHDRAWAL';
  const amount = isCommission ? randomAmount(20, 150) : isCharge ? randomAmount(30, 120) : randomAmount(500, 25000);

  return {
    id: `tx-${provider.toLowerCase()}-${index.toString().padStart(3, '0')}`,
    accountId,
    provider,
    externalRef: `REF${Date.now()}${index}`,
    direction,
    amount,
    currency: 'KES',
    balanceAfter: randomAmount(10000, 90000),
    counterpartyName: isCommission || isCharge ? (provider === 'MPESA' ? 'Safaricom Ltd' : `${provider} Bank`) : name,
    counterpartyId: isCommission || isCharge ? undefined : randomPhone(),
    description: isCommission
      ? 'Agent commission payment'
      : isCharge
        ? 'Transaction charge'
        : direction === 'CREDIT'
          ? `Cash deposit from ${name}`
          : `Cash withdrawal by ${name}`,
    category: categories.find(c => c === cat) ?? 'OTHER',
    transactionTime: isoHoursAgo(hoursAgo),
    syncedAt: isoHoursAgo(hoursAgo - 0.1),
  };
}

export const MOCK_TRANSACTIONS: Transaction[] = [
  ...Array.from({ length: 15 }, (_, i) => makeTransaction(i, 'acc-mpesa-01', 'MPESA', i * 0.5)),
  ...Array.from({ length: 12 }, (_, i) => makeTransaction(i + 15, 'acc-equity-01', 'EQUITY', i * 0.8 + 0.2)),
  ...Array.from({ length: 12 }, (_, i) => makeTransaction(i + 27, 'acc-kcb-01', 'KCB', i * 0.7 + 0.4)),
  ...Array.from({ length: 11 }, (_, i) => makeTransaction(i + 39, 'acc-absa-01', 'ABSA', i * 1.0 + 0.3)),
].sort((a, b) => new Date(b.transactionTime).getTime() - new Date(a.transactionTime).getTime());

// 30 days of daily data for charts
export function generateDailyData(days = 30): DailyDataPoint[] {
  let balance = 150000;
  return Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1 - i));
    const credits = randomAmount(20000, 120000);
    const debits = randomAmount(15000, 100000);
    balance = balance + credits - debits;
    return {
      date: d.toISOString().split('T')[0],
      credits: Math.round(credits),
      debits: Math.round(debits),
      balance: Math.round(Math.max(balance, 50000)),
    };
  });
}

export function generateProviderBreakdown(): ProviderBreakdownItem[] {
  const accounts = MOCK_ACCOUNTS;
  const total = accounts.reduce((s, a) => s + a.currentBalance, 0);
  return accounts.map(a => ({
    provider: a.provider,
    balance: a.currentBalance,
    percentage: Math.round((a.currentBalance / total) * 100),
    color: getProviderColor(a.provider),
  }));
}

const totalFloat = MOCK_ACCOUNTS.reduce((s, a) => s + a.currentBalance, 0);
const totalCredits = MOCK_ACCOUNTS.reduce((s, a) => s + a.todayCredits.total, 0);
const totalDebits = MOCK_ACCOUNTS.reduce((s, a) => s + a.todayDebits.total, 0);

const RECENT_TXN_TEMPLATES = [
  { type: 'CREDIT' as const, description: 'Cash deposit from Mary Wanjiru', provider: 'MPESA', amount: 5000 },
  { type: 'DEBIT' as const, description: 'Cash withdrawal by Peter Otieno', provider: 'EQUITY', amount: 12000 },
  { type: 'CREDIT' as const, description: 'Agent commission payment', provider: 'MPESA', amount: 85 },
  { type: 'DEBIT' as const, description: 'Cash withdrawal by Grace Achieng', provider: 'KCB', amount: 8500 },
  { type: 'CREDIT' as const, description: 'Cash deposit from John Kamau', provider: 'ABSA', amount: 15000 },
  { type: 'CREDIT' as const, description: 'Cash deposit from Samuel Mwangi', provider: 'MPESA', amount: 3200 },
  { type: 'DEBIT' as const, description: 'Transaction charge', provider: 'EQUITY', amount: 45 },
];

export const MOCK_DASHBOARD = {
  totalFloat,
  totalTodayCredits: totalCredits,
  totalTodayDebits: totalDebits,
  todayNet: totalCredits - totalDebits,
  accounts: MOCK_ACCOUNTS,
  lastUpdated: isoMinutesAgo(2),
  recentTransactions: RECENT_TXN_TEMPLATES.map((t, i) => ({
    ...t,
    time: `${i * 8 + 3}m ago`,
  })),
};

export function getMockReport(period: 'today' | 'yesterday' | 'week' | 'month'): ReportSummary {
  const multipliers: Record<string, number> = { today: 1, yesterday: 0.9, week: 6.5, month: 28 };
  const m = multipliers[period] ?? 1;
  const credits = Math.round(totalCredits * m);
  const debits = Math.round(totalDebits * m);
  return {
    period,
    totalFloat,
    credits,
    debits,
    net: credits - debits,
    transactionCount: Math.round(50 * m),
    providerBreakdown: generateProviderBreakdown(),
  };
}
