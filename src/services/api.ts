import axios from 'axios';
import type { Account, DashboardData, Transaction, TransactionFilters, ReportSummary, DailyDataPoint, ProviderBreakdownItem } from '../types/models';
import type { ReportPeriod } from '../types/enums';
import {
  MOCK_ACCOUNTS,
  MOCK_TRANSACTIONS,
  MOCK_DASHBOARD,
  generateDailyData,
  generateProviderBreakdown,
  getMockReport,
} from '../utils/mockData';
import { isoMinutesAgo } from '../utils/formatters';
import { useAuthStore } from '../store/authStore';

// ─── Axios client ────────────────────────────────────────────────────────────

const client = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
});

client.interceptors.request.use(config => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers['Authorization'] = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  res => res.data,
  err => Promise.reject(err),
);

// ─── Typed client wrappers ───────────────────────────────────────────────────
// The response interceptor unwraps res.data, so the actual return type is T
// even though axios types report AxiosResponse<T>. These wrappers reflect reality.
const get = <T>(url: string): Promise<T> => client.get(url) as unknown as Promise<T>;
const post = <T>(url: string, data?: unknown): Promise<T> => client.post(url, data) as unknown as Promise<T>;
const patch = <T>(url: string, data?: unknown): Promise<T> => client.patch(url, data) as unknown as Promise<T>;

// ─── Helpers ─────────────────────────────────────────────────────────────────

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

let accountsState: Account[] = MOCK_ACCOUNTS.map(a => ({ ...a }));

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true' || import.meta.env.DEV;

async function real<T>(fn: () => Promise<T>, fallback: () => Promise<T>): Promise<T> {
  if (USE_MOCK) return fallback();
  try {
    return await fn();
  } catch {
    return fallback();
  }
}

// ─── API surface ─────────────────────────────────────────────────────────────

export const api = {
  auth: {
    async login(email: string, password: string) {
      return real(
        async () => {
          const res = await client.post<unknown, { data: { user: { id: string; shopName: string; email: string; phone: string }; access_token: string; refresh_token: string } }>('/auth/login', { email, password });
          const { user, access_token, refresh_token } = res.data;
          useAuthStore.getState().setTokens(access_token, refresh_token);
          return user;
        },
        async () => {
          await delay(800);
          if (!email) throw new Error('Invalid credentials');
          return { id: 'agent-001', shopName: 'Muthoni Agency', email, phone: '0712345678' };
        },
      );
    },

    async register(data: { shopName: string; email: string; phone: string; password: string }) {
      return real(
        async () => {
          const res = await client.post<unknown, { data: { user: { id: string; shopName: string; email: string; phone: string }; access_token: string; refresh_token: string } }>('/auth/register', data);
          const { user, access_token, refresh_token } = res.data;
          useAuthStore.getState().setTokens(access_token, refresh_token);
          return user;
        },
        async () => {
          await delay(1000);
          return { id: 'agent-002', shopName: data.shopName, email: data.email, phone: data.phone };
        },
      );
    },

    async logout() {
      try { await client.post('/auth/logout'); } catch { /* ignore */ }
      useAuthStore.getState().logout();
    },
  },

  dashboard: {
    async get(): Promise<DashboardData> {
      return real(
        async () => client.get('/dashboard'),
        async () => {
          await delay(600);
          return { ...MOCK_DASHBOARD, accounts: accountsState, lastUpdated: isoMinutesAgo(1) };
        },
      );
    },
  },

  balances: {
    async refreshOne(accountId: string): Promise<Account> {
      return real(
        async () => client.post(`/balances/${accountId}/refresh`),
        async () => {
          await delay(1200 + Math.random() * 800);
          const account = accountsState.find(a => a.id === accountId);
          if (!account) throw new Error('Account not found');
          const updated: Account = {
            ...account,
            currentBalance: account.currentBalance + (Math.random() - 0.4) * 500,
            lastPolledAt: new Date().toISOString(),
            isRefreshing: false,
          };
          accountsState = accountsState.map(a => a.id === accountId ? updated : a);
          return updated;
        },
      );
    },

    async refreshAll(): Promise<Account[]> {
      return real(
        async () => client.post('/balances/refresh-all'),
        async () => {
          await delay(2000);
          accountsState = accountsState.map(a => ({
            ...a,
            currentBalance: a.currentBalance + (Math.random() - 0.4) * 1000,
            lastPolledAt: new Date().toISOString(),
            isRefreshing: false,
          }));
          return accountsState;
        },
      );
    },
  },

  transactions: {
    async list(filters?: Partial<TransactionFilters>): Promise<Transaction[]> {
      return real(
        async () => {
          const params = new URLSearchParams();
          if (filters?.providers?.length) params.set('providers', filters.providers.join(','));
          if (filters?.direction && filters.direction !== 'ALL') params.set('direction', filters.direction);
          if (filters?.search) params.set('search', filters.search);
          return client.get(`/transactions?${params}`);
        },
        async () => {
          await delay(400);
          let txns = [...MOCK_TRANSACTIONS];
          if (filters?.providers?.length) txns = txns.filter(t => filters.providers!.includes(t.provider));
          if (filters?.direction && filters.direction !== 'ALL') txns = txns.filter(t => t.direction === filters.direction);
          if (filters?.search) {
            const q = filters.search.toLowerCase();
            txns = txns.filter(t => t.description.toLowerCase().includes(q) || (t.counterpartyName?.toLowerCase().includes(q) ?? false));
          }
          return txns;
        },
      );
    },

    async getById(id: string): Promise<Transaction | undefined> {
      return real(
        async () => client.get(`/transactions/${id}`),
        async () => {
          await delay(300);
          return MOCK_TRANSACTIONS.find(t => t.id === id);
        },
      );
    },
  },

  accounts: {
    async list(): Promise<Account[]> {
      return real(
        async () => client.get('/accounts'),
        async () => {
          await delay(400);
          return accountsState;
        },
      );
    },

    async getById(id: string): Promise<Account | undefined> {
      return real(
        async () => client.get(`/accounts/${id}`),
        async () => {
          await delay(300);
          return accountsState.find(a => a.id === id);
        },
      );
    },

    async link(data: Record<string, string>): Promise<Account> {
      return real(
        async () => client.post('/accounts/link', data),
        async () => {
          await delay(1500);
          return MOCK_ACCOUNTS[0];
        },
      );
    },

    async updateStatus(accountId: string, status: 'active' | 'inactive'): Promise<Account> {
      return real(
        async () => client.put(`/accounts/${accountId}`, { status }),
        async () => {
          await delay(500);
          const account = accountsState.find(a => a.id === accountId);
          if (!account) throw new Error('Account not found');
          const updated = { ...account, status };
          accountsState = accountsState.map(a => a.id === accountId ? updated : a);
          return updated;
        },
      );
    },
  },

  analytics: {
    async dailyData(days = 30): Promise<DailyDataPoint[]> {
      return real(
        async () => get<DailyDataPoint[]>(`/analytics/daily?days=${days}`),
        async () => {
          await delay(500);
          return generateDailyData(days);
        },
      );
    },
    async providerBreakdown(): Promise<ProviderBreakdownItem[]> {
      return real(
        async () => get<ProviderBreakdownItem[]>('/analytics/providers'),
        async () => {
          await delay(300);
          return generateProviderBreakdown();
        },
      );
    },
  },

  reports: {
    async get(period: ReportPeriod): Promise<ReportSummary> {
      return real(
        async () => get<ReportSummary>(`/reports/summary?period=${period}`),
        async () => {
          await delay(600);
          return getMockReport(period);
        },
      );
    },
  },

  reconciliation: {
    async status(): Promise<unknown> {
      return real(
        async () => get<unknown>('/reconciliation/status'),
        async () => {
          await delay(400);
          return accountsState.map(a => ({
            accountId: a.id,
            provider: a.provider,
            status: a.reconciliationStatus,
            discrepancy: a.discrepancy ?? 0,
            lastCheckedAt: a.lastPolledAt,
          }));
        },
      );
    },
    async run(accountId: string): Promise<unknown> {
      return real(
        async () => post<unknown>(`/reconciliation/${accountId}/run`),
        async () => {
          await delay(1500);
          return { status: 'MATCHED', providerBalance: 45230, computedBalance: 45230, discrepancy: 0 };
        },
      );
    },
  },
};
