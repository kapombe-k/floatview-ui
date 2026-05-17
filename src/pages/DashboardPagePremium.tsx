import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { TrendingUp, TrendingDown, RefreshCw, Download, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ProviderIcon } from '@/components/common/ProviderIcon';
import { AddInstitutionModal } from '@/components/modals/AddInstitutionModal';
import { formatKES } from '@/utils/formatters';
import { downloadXLSX } from '@/utils/export';
import { api } from '@/services/api';
import type { Account } from '@/types/models';
import { MOCK_DASHBOARD } from '@/utils/mockData';

const PROVIDER_BORDER: Record<string, string> = {
  MPESA:  'border-t-[3px] border-[#4CAF50]',
  EQUITY: 'border-t-[3px] border-[#8B1A1A]',
  KCB:    'border-t-[3px] border-[#003366]',
  ABSA:   'border-t-[3px] border-[#FF0000]',
};

export function DashboardPagePremium() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshingAll, setIsRefreshingAll] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);

  useEffect(() => {
    api.dashboard.get().then(data => {
      setAccounts(data.accounts);
      setLoading(false);
    });
  }, []);

  const reload = () => {
    api.dashboard.get().then(data => setAccounts(data.accounts));
  };

  const handleDownloadLedger = () => {
    const rows = MOCK_DASHBOARD.recentTransactions.map(t => ({
      'Type': t.type,
      'Provider': t.provider,
      'Description': t.description,
      'Amount (KES)': t.amount,
      'Time': t.time,
    }));
    downloadXLSX(`floatview-ledger-${new Date().toISOString().split('T')[0]}`, [
      { name: 'Recent Ledger', rows },
    ]);
  };

  const totalFloat   = accounts.reduce((s, a) => s + a.currentBalance, 0);
  const totalCredits = accounts.reduce((s, a) => s + a.todayCredits.total, 0);
  const totalDebits  = accounts.reduce((s, a) => s + a.todayDebits.total, 0);
  const todayNet     = totalCredits - totalDebits;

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
      toast.success(`${updated.length}/${updated.length} balances updated`);
    } catch {
      setAccounts(prev => prev.map(a => ({ ...a, isRefreshing: false })));
      toast.error('Failed to refresh some balances');
    } finally {
      setIsRefreshingAll(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto w-full">
        <Skeleton className="h-44 w-full rounded-2xl" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
        </div>
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-8 grid grid-cols-2 gap-4">
            {[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-52 w-full rounded-xl" />)}
          </div>
          <div className="col-span-12 lg:col-span-4">
            <Skeleton className="h-96 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto w-full">
      {/* ── HERO BANNER ─────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1E1B18] to-[#3D2E1E] p-8">
        {/* Decorative rings */}
        <div className="pointer-events-none absolute right-0 top-0 translate-x-1/3 -translate-y-1/3">
          <div className="w-96 h-96 rounded-full border border-primary/10" />
          <div className="absolute inset-6 rounded-full border border-primary/10" />
          <div className="absolute inset-12 rounded-full border border-primary/10" />
        </div>

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="label text-primary-fixed-dim text-xs tracking-[0.25em] mb-2 uppercase">
              FloatView Consolidated
            </p>
            <h1 className="headline text-3xl lg:text-4xl font-bold text-white tracking-tight">
              Total Float&nbsp;
              <span className="text-primary-fixed">{formatKES(totalFloat)}</span>
            </h1>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button
              onClick={() => setShowLinkModal(true)}
              variant="outline"
              className="border-white/20 text-primary hover:text-primary/80 hover:bg-white/10 gap-2"
            >
              <Plus size={15} />
              Link Account
            </Button>
            <Button
              onClick={handleRefreshAll}
              disabled={isRefreshingAll}
              className="bg-primary hover:bg-primary/90 text-on-primary gap-2 shadow-ambient"
            >
              <RefreshCw size={15} className={isRefreshingAll ? 'animate-spin' : ''} />
              {isRefreshingAll ? 'Refreshing…' : 'Refresh All'}
            </Button>
          </div>
        </div>
      </div>

      {/* ── KPI STRIP ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Float', value: formatKES(totalFloat),
            accent: 'border-b-4 border-primary', text: 'text-on-surface' },
          { label: 'Today In',   value: `+${formatKES(totalCredits, 0)}`,
            accent: 'border-b-4 border-secondary', text: 'text-secondary' },
          { label: 'Today Out',  value: `-${formatKES(totalDebits, 0)}`,
            accent: 'border-b-4 border-tertiary', text: 'text-tertiary' },
          { label: 'Net Flow',   value: `${todayNet >= 0 ? '+' : ''}${formatKES(Math.abs(todayNet), 0)}`,
            accent: `border-b-4 ${todayNet >= 0 ? 'border-secondary' : 'border-tertiary'}`,
            text: todayNet >= 0 ? 'text-secondary' : 'text-tertiary' },
        ].map(item => (
          <div
            key={item.label}
            className={`glass-surface rounded-xl p-5 ${item.accent}`}
          >
            <p className="label text-[10px] text-on-surface-variant tracking-widest uppercase mb-2">
              {item.label}
            </p>
            <p className={`label text-2xl font-bold ${item.text}`}>{item.value}</p>
          </div>
        ))}
      </div>

      {/* ── MAIN GRID ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-12 gap-6">
        {/* Provider Account Cards */}
        <div className="col-span-12 lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="headline text-lg font-bold text-on-surface">Financial Institutions</h2>
              <p className="text-xs text-on-surface-variant mt-0.5">Real-time account balances</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {accounts.map(account => {
              const provider = account.provider.toUpperCase();
              const borderCls = PROVIDER_BORDER[provider] ?? 'border-t-[3px] border-primary';

              return (
                <Card key={account.id} className={`bg-surface-container-lowest rounded-xl shadow-ambient hover:shadow-lg transition-all ${borderCls}`}>
                  <CardContent className="p-6">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-6">
                      <div className="flex items-center gap-2">
                        <ProviderIcon provider={account.provider} className="w-5 h-5" />
                        <span className="label text-xs font-bold text-on-surface-variant uppercase tracking-widest">
                          {provider}
                        </span>
                      </div>
                      <span className={`text-[10px] label font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        account.status === 'active'
                          ? 'bg-secondary/10 text-secondary'
                          : account.status === 'error'
                          ? 'bg-tertiary/10 text-tertiary'
                          : 'bg-on-surface/10 text-on-surface-variant'
                      }`}>
                        {account.status}
                      </span>
                    </div>

                    {/* Balance */}
                    <div className="mb-6">
                      <div className="text-[10px] label text-on-surface-variant uppercase tracking-widest mb-1">
                        Available Float
                      </div>
                      {account.isRefreshing ? (
                        <Skeleton className="h-9 w-36" />
                      ) : (
                        <div className="label text-3xl font-bold text-on-surface tracking-tight">
                          {formatKES(account.currentBalance)}
                        </div>
                      )}
                    </div>

                    {/* Today stats */}
                    <div className="flex justify-between py-3 border-t border-outline-variant/30">
                      <div>
                        <p className="text-[10px] label text-on-surface-variant uppercase tracking-wider">In Today</p>
                        <p className="label text-sm font-bold text-secondary">
                          +{formatKES(account.todayCredits.total, 0)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] label text-on-surface-variant uppercase tracking-wider">Out Today</p>
                        <p className="label text-sm font-bold text-tertiary">
                          -{formatKES(account.todayDebits.total, 0)}
                        </p>
                      </div>
                    </div>

                    {/* Refresh */}
                    <Button
                      onClick={() => handleRefreshOne(account.id)}
                      disabled={account.isRefreshing}
                      size="sm"
                      variant="outline"
                      className="w-full mt-3 border-outline-variant/40 text-on-surface-variant hover:text-on-surface gap-1.5 h-8 text-xs"
                    >
                      <RefreshCw size={12} className={account.isRefreshing ? 'animate-spin' : ''} />
                      {account.isRefreshing ? 'Refreshing…' : 'Refresh Balance'}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}

            {/* Add account card */}
            {accounts.length < 4 && (
              <button
                onClick={() => setShowLinkModal(true)}
                className="rounded-xl border-2 border-dashed border-outline-variant/50 hover:border-primary/40 hover:bg-primary/5 transition-all p-6 flex flex-col items-center justify-center gap-3 text-on-surface-variant hover:text-primary min-h-[200px]"
              >
                <div className="w-10 h-10 rounded-full border-2 border-current flex items-center justify-center">
                  <Plus size={18} />
                </div>
                <p className="label text-xs font-semibold uppercase tracking-wider">Link Account</p>
              </button>
            )}
          </div>
        </div>

        {/* Recent Ledger */}
        <div className="col-span-12 lg:col-span-4">
          <div className="bg-surface-container-lowest rounded-xl p-6 shadow-ambient h-full flex flex-col">
            <h3 className="headline text-base font-bold text-on-surface mb-5">Recent Ledger</h3>

            <div className="space-y-4 flex-1">
              {MOCK_DASHBOARD.recentTransactions.slice(0, 6).map((txn, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    txn.type === 'CREDIT' ? 'bg-secondary/10 text-secondary' : 'bg-tertiary/10 text-tertiary'
                  }`}>
                    {txn.type === 'CREDIT' ? <TrendingDown size={14} /> : <TrendingUp size={14} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-on-surface truncate">{txn.description}</p>
                    <p className="text-[10px] label text-on-surface-variant uppercase tracking-wider">
                      {txn.provider} · {txn.time}
                    </p>
                  </div>
                  <p className={`label text-sm font-bold shrink-0 ${txn.type === 'CREDIT' ? 'text-secondary' : 'text-tertiary'}`}>
                    {txn.type === 'CREDIT' ? '+' : '-'}{formatKES(txn.amount, 0)}
                  </p>
                </div>
              ))}
            </div>

            <Button
              variant="outline"
              className="w-full mt-6 border-outline-variant/40 text-on-surface-variant hover:text-on-surface gap-2 text-xs"
              onClick={handleDownloadLedger}
            >
              <Download size={13} />
              Download Ledger
            </Button>
          </div>
        </div>
      </div>

      {/* Link Account Modal */}
      <AddInstitutionModal
        open={showLinkModal}
        onOpenChange={setShowLinkModal}
        onSuccess={() => { toast.success('Account linked!'); reload(); }}
      />
    </div>
  );
}
