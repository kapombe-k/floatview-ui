import { create } from 'zustand';
import type { Account } from '../types/models';

interface UiState {
  refreshingAccounts: Set<string>;
  setRefreshing: (accountId: string, loading: boolean) => void;
  isRefreshingAll: boolean;
  setRefreshingAll: (loading: boolean) => void;
  accounts: Account[];
  setAccounts: (accounts: Account[]) => void;
  updateAccount: (accountId: string, partial: Partial<Account>) => void;
}

export const useUiStore = create<UiState>((set, get) => ({
  refreshingAccounts: new Set(),
  setRefreshing: (accountId, loading) => {
    const next = new Set(get().refreshingAccounts);
    if (loading) next.add(accountId);
    else next.delete(accountId);
    set({ refreshingAccounts: next });
  },
  isRefreshingAll: false,
  setRefreshingAll: (loading) => set({ isRefreshingAll: loading }),
  accounts: [],
  setAccounts: (accounts) => set({ accounts }),
  updateAccount: (accountId, partial) => {
    const updated = get().accounts.map(a =>
      a.id === accountId ? { ...a, ...partial } : a,
    );
    set({ accounts: updated });
  },
}));
