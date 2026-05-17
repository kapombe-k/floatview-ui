import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ProviderIcon } from '@/components/common/ProviderIcon';
import { CurrencyDisplay } from '@/components/common/CurrencyDisplay';
import { AccountStatusBadge, ReconStatusBadge } from '@/components/common/StatusBadge';
import { TransactionTable } from '@/components/transactions/TransactionTable';
import { formatRelativeTime, formatDateTime, getProviderLabel } from '@/utils/formatters';
import { api } from '@/services/api';
import { MOCK_TRANSACTIONS } from '@/utils/mockData';
import type { Account, Transaction } from '@/types/models';
import { toast } from 'sonner';

export function AccountDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [account, setAccount] = useState<Account | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.accounts.getById(id).then(acc => {
      setAccount(acc ?? null);
      setTransactions(MOCK_TRANSACTIONS.filter(t => t.accountId === id).slice(0, 10));
      setLoading(false);
    });
  }, [id]);

  const handleRefresh = async () => {
    if (!account) return;
    setIsRefreshing(true);
    try {
      const updated = await api.balances.refreshOne(account.id);
      setAccount(updated);
      toast.success('Balance refreshed');
    } catch {
      toast.error('Failed to refresh balance');
    } finally {
      setIsRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3 max-w-2xl">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!account) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground text-sm">Account not found</p>
        <Button variant="outline" size="sm" className="mt-3" onClick={() => navigate('/accounts')}>
          Back to Accounts
        </Button>
      </div>
    );
  }

  const totalTransacted = account.todayCredits.total + account.todayDebits.total;
  const creditPct = totalTransacted > 0 ? (account.todayCredits.total / totalTransacted) * 100 : 50;

  return (
    <div className="space-y-4 max-w-2xl">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/accounts')}
          className="gap-1.5 text-xs text-muted-foreground -ml-2"
        >
          <ArrowLeft style={{ width: 14, height: 14 }} />
          Accounts
        </Button>
        <span className="text-muted-foreground text-xs">/</span>
        <span className="text-xs text-foreground">{getProviderLabel(account.provider)}</span>
      </div>

      {/* Hero */}
      <Card className="border-primary/20">
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <ProviderIcon provider={account.provider} size="lg" />
              <div>
                <p className="text-base font-semibold text-foreground">{getProviderLabel(account.provider)}</p>
                <p className="text-xs text-muted-foreground font-mono">{account.accountNumber}</p>
                <div className="flex items-center gap-2 mt-1">
                  <AccountStatusBadge status={account.status} />
                  <ReconStatusBadge status={account.reconciliationStatus} />
                </div>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="gap-1.5 text-xs h-8"
            >
              <RefreshCw style={{ width: 13, height: 13 }} className={isRefreshing ? 'animate-spin' : ''} />
              Refresh
            </Button>
          </div>
          <CurrencyDisplay amount={account.currentBalance} size="xl" />
          <p className="text-xs text-muted-foreground mt-1">
            Updated {formatRelativeTime(account.lastPolledAt)} · Synced {formatDateTime(account.lastSyncedAt)}
          </p>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview">
        <TabsList className="h-8 text-xs">
          <TabsTrigger value="overview" className="text-xs px-3 h-7">Overview</TabsTrigger>
          <TabsTrigger value="transactions" className="text-xs px-3 h-7">Transactions</TabsTrigger>
          <TabsTrigger value="reconciliation" className="text-xs px-3 h-7">Reconciliation</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-3 space-y-3">
          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-xs uppercase tracking-widest text-muted-foreground font-medium">
                Today&apos;s Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Credits</p>
                  <p className="text-xs font-medium text-muted-foreground">{account.todayCredits.count} txns</p>
                  <CurrencyDisplay amount={account.todayCredits.total} size="sm" variant="credit" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Debits</p>
                  <p className="text-xs font-medium text-muted-foreground">{account.todayDebits.count} txns</p>
                  <CurrencyDisplay amount={account.todayDebits.total} size="sm" variant="debit" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Net Flow</p>
                  <CurrencyDisplay amount={account.todayNet} size="sm" variant={account.todayNet >= 0 ? 'credit' : 'debit'} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                  <span>Credits {Math.round(creditPct)}%</span>
                  <span>Debits {Math.round(100 - creditPct)}%</span>
                </div>
                <Progress value={creditPct} className="h-1.5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-xs uppercase tracking-widest text-muted-foreground font-medium">
                Account Info
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              {[
                { label: 'Nickname', value: account.nickname },
                { label: 'Account Number', value: account.accountNumber },
                { label: 'Provider', value: getProviderLabel(account.provider) },
                { label: 'Last Polled', value: formatDateTime(account.lastPolledAt) },
                { label: 'Last Synced', value: formatDateTime(account.lastSyncedAt) },
              ].map((row, i) => (
                <div key={row.label}>
                  {i > 0 && <Separator />}
                  <div className="flex justify-between py-2.5">
                    <span className="text-xs text-muted-foreground">{row.label}</span>
                    <span className="text-xs font-medium text-foreground">{row.value}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="mt-3">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-muted-foreground">Last 10 transactions</p>
            <Link to={`/transactions?account=${account.id}`} className="text-xs text-primary hover:underline">
              View all
            </Link>
          </div>
          <TransactionTable transactions={transactions} />
        </TabsContent>

        <TabsContent value="reconciliation" className="mt-3">
          <Card>
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-foreground">Reconciliation Status</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">Provider balance vs internal ledger</p>
                </div>
                <ReconStatusBadge status={account.reconciliationStatus} />
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Provider Reported</p>
                  <CurrencyDisplay amount={account.currentBalance} size="md" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Internal Calculated</p>
                  <CurrencyDisplay amount={account.computedBalance} size="md" />
                </div>
              </div>
              {account.discrepancy !== undefined && Math.abs(account.discrepancy) > 0 && (
                <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                  <p className="text-xs font-medium text-destructive">
                    Discrepancy: KES {Math.abs(account.discrepancy).toLocaleString('en-KE', { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    Flagged for review. Contact support if this persists.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}