import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { TotalFloatCard } from '@/components/dashboard/TotalFloatCard';
import { BalanceCard } from '@/components/dashboard/BalanceCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { api } from '@/services/api';
import type { Account } from '@/types/models';
import { MOCK_DASHBOARD } from '@/utils/mockData';

export function DashboardPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshingAll, setIsRefreshingAll] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(MOCK_DASHBOARD.lastUpdated);

  useEffect(() => {
    api.dashboard.get().then(data => {
      setAccounts(data.accounts);
      setLastUpdated(data.lastUpdated);
      setLoading(false);
    });
  }, []);

  const totalFloat = accounts.reduce((s, a) => s + a.currentBalance, 0);
  const totalCredits = accounts.reduce((s, a) => s + a.todayCredits.total, 0);
  const totalDebits = accounts.reduce((s, a) => s + a.todayDebits.total, 0);
  const todayNet = totalCredits - totalDebits;

  const handleRefreshOne = async (accountId: string) => {
    setAccounts(prev => prev.map(a => a.id === accountId ? { ...a, isRefreshing: true } : a));
    try {
      const updated = await api.balances.refreshOne(accountId);
      setAccounts(prev => prev.map(a => a.id === accountId ? { ...updated, isRefreshing: false } : a));
      toast.success('Balance updated');
    } catch {
      setAccounts(prev => prev.map(a => a.id === accountId ? { ...a, isRefreshing: false, status: 'error' } : a));
      toast.error('Could not refresh balance. Showing last known balance.');
    }
  };

  const handleRefreshAll = async () => {
    setIsRefreshingAll(true);
    setAccounts(prev => prev.map(a => ({ ...a, isRefreshing: true })));
    try {
      const updated = await api.balances.refreshAll();
      setAccounts(updated);
      setLastUpdated(new Date().toISOString());
      const successCount = updated.length;
      toast.success(`${successCount}/${successCount} balances updated`);
    } catch {
      setAccounts(prev => prev.map(a => ({ ...a, isRefreshing: false })));
      toast.error('Failed to refresh some balances');
    } finally {
      setIsRefreshingAll(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[0, 1, 2, 3].map(i => (
            <Skeleton key={i} className="h-44 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-5xl">
      {/* Total float hero card */}
      <TotalFloatCard
        totalFloat={totalFloat}
        totalCredits={totalCredits}
        totalDebits={totalDebits}
        todayNet={todayNet}
        lastUpdated={lastUpdated}
        isRefreshing={isRefreshingAll}
        onRefreshAll={handleRefreshAll}
      />

      {/* Provider balance grid */}
      <div>
        <h2 className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-3">
          Provider Balances
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {accounts.map(account => (
            <BalanceCard
              key={account.id}
              account={account}
              onRefresh={handleRefreshOne}
            />
          ))}
        </div>
      </div>

      {/* Quick insights row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Active Accounts', value: accounts.filter(a => a.status === 'active').length.toString(), sub: 'of ' + accounts.length + ' linked' },
          { label: 'Transactions Today', value: accounts.reduce((s, a) => s + a.todayCredits.count + a.todayDebits.count, 0).toString(), sub: 'across all providers' },
          { label: 'Reconciliation', value: accounts.filter(a => a.reconciliationStatus === 'MATCHED').length + '/' + accounts.length, sub: 'accounts matched' },
          { label: 'Data Freshness', value: accounts.filter(a => { const d = new Date(a.lastPolledAt); return (Date.now() - d.getTime()) < 5 * 60000; }).length + '/' + accounts.length, sub: 'under 5 min old' },
        ].map(item => (
          <Card key={item.label} className="border-border">
            <CardContent className="p-3">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">{item.label}</p>
              <p className="text-xl font-bold text-foreground tabular-nums">{item.value}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{item.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
