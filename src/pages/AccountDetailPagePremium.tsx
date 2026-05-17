import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ProviderIcon } from '@/components/common/ProviderIcon';
import { ArrowLeft, RefreshCw, Edit2, Download, Trash2 } from 'lucide-react';
import { formatKES, formatTimeAgo, formatDateTime } from '@/utils/formatters';
import { downloadXLSX } from '@/utils/export';
import { EditAccountModal } from '@/components/modals/EditAccountModal';
import { api } from '@/services/api';
import { MOCK_ACCOUNTS, MOCK_TRANSACTIONS } from '@/utils/mockData';
import type { Account } from '@/types/models';

const STATEMENT_MONTHS = [
  { label: 'March 2026',   month: 3, year: 2026 },
  { label: 'February 2026', month: 2, year: 2026 },
  { label: 'January 2026',  month: 1, year: 2026 },
];

export function AccountDetailPagePremium() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [account, setAccount] = useState<Account | undefined>(
    () => MOCK_ACCOUNTS.find(a => a.id === id),
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showEdit, setShowEdit] = useState(false);

  const transactions = MOCK_TRANSACTIONS.filter(t => t.accountId === id).slice(0, 10);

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

  const handleEditSave = ({ nickname }: { nickname: string }) => {
    setAccount(prev => prev ? { ...prev, nickname } : prev);
    toast.success('Account updated');
  };

  const handleDownloadStatement = (month: number, year: number, label: string) => {
    const acctTxns = MOCK_TRANSACTIONS.filter(t => {
      if (t.accountId !== id) return false;
      const d = new Date(t.transactionTime);
      return d.getMonth() + 1 === month && d.getFullYear() === year;
    });

    // Fall back to all account transactions when mock data has none for that month
    const source = acctTxns.length > 0
      ? acctTxns
      : MOCK_TRANSACTIONS.filter(t => t.accountId === id);

    const rows = source.map(t => ({
      'Date': formatDateTime(t.transactionTime),
      'Reference': t.externalRef,
      'Description': t.description,
      'Type': t.direction,
      'Amount (KES)': t.amount,
      'Balance After (KES)': t.balanceAfter ?? '',
      'Counterparty': t.counterpartyName ?? '',
      'Category': t.category,
    }));

    downloadXLSX(
      `statement-${account?.provider}-${label.replace(' ', '-')}`,
      [{ name: label, rows }],
    );
  };

  if (!account) {
    return (
      <div className="max-w-6xl space-y-6">
        <Button onClick={() => navigate(-1)} variant="outline" className="gap-2">
          <ArrowLeft size={16} />
          Back
        </Button>
        <Card className="bg-surface-container-lowest border-outline-variant rounded-xl">
          <CardContent className="py-16 text-center">
            <p className="text-on-surface/60">Account not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-6xl space-y-6">
      {/* Back Button */}
      <Button onClick={() => navigate(-1)} variant="outline" className="gap-2">
        <ArrowLeft size={16} />
        Back to Accounts
      </Button>

      {/* Header Hero */}
      <Card className="bg-gradient-to-r from-on-surface/5 to-on-surface/10 border-outline-variant rounded-xl overflow-hidden">
        <CardContent className="p-8">
          <div className="flex items-start justify-between">
            <div className="flex gap-4">
              <div className="p-3 bg-white/10 rounded-lg h-fit">
                <ProviderIcon provider={account.provider} size="lg" />
              </div>
              <div>
                <p className="label text-on-surface/60 text-xs tracking-widest uppercase">Account Details</p>
                <p className="body-text text-on-surface text-2xl font-bold mt-1">{account.nickname}</p>
                <p className="label text-on-surface/60 text-sm mt-2">{account.accountName}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="border-outline-variant gap-2"
                onClick={handleRefresh}
                disabled={isRefreshing}
              >
                <RefreshCw size={16} className={isRefreshing ? 'animate-spin' : ''} />
                {isRefreshing ? 'Refreshing…' : 'Refresh'}
              </Button>
              <Button
                variant="outline"
                className="border-outline-variant gap-2"
                onClick={() => setShowEdit(true)}
              >
                <Edit2 size={16} />
                Edit
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-surface-container-lowest border-outline-variant rounded-xl">
          <CardContent className="p-6">
            <p className="label text-on-surface/60 text-xs tracking-widest uppercase mb-2">Current Balance</p>
            <p className="label text-3xl font-bold text-primary">{formatKES(account.currentBalance)}</p>
            <p className="text-on-surface/40 text-[10px] mt-2">Account: {account.accountNumber}</p>
          </CardContent>
        </Card>
        <Card className="bg-surface-container-lowest border-outline-variant rounded-xl">
          <CardContent className="p-6">
            <p className="label text-on-surface/60 text-xs tracking-widest uppercase mb-2">Today's Inflow</p>
            <p className="label text-2xl font-bold text-secondary">{formatKES(account.todayCredits.total)}</p>
            <p className="text-on-surface/40 text-[10px] mt-2">{account.todayCredits.count} transactions</p>
          </CardContent>
        </Card>
        <Card className="bg-surface-container-lowest border-outline-variant rounded-xl">
          <CardContent className="p-6">
            <p className="label text-on-surface/60 text-xs tracking-widest uppercase mb-2">Today's Outflow</p>
            <p className="label text-2xl font-bold text-tertiary">{formatKES(account.todayDebits.total)}</p>
            <p className="text-on-surface/40 text-[10px] mt-2">{account.todayDebits.count} transactions</p>
          </CardContent>
        </Card>
        <Card className="bg-surface-container-lowest border-outline-variant rounded-xl">
          <CardContent className="p-6">
            <p className="label text-on-surface/60 text-xs tracking-widest uppercase mb-2">Net Today</p>
            <p className={`label text-2xl font-bold ${account.todayNet >= 0 ? 'text-secondary' : 'text-tertiary'}`}>
              {formatKES(Math.abs(account.todayNet))}
            </p>
            <p className="text-on-surface/40 text-[10px] mt-2">{account.todayNet >= 0 ? 'Positive' : 'Negative'}</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview">
        <TabsList className="bg-surface-container-lowest border border-outline-variant">
          <TabsTrigger value="overview" className="text-xs px-3">Overview</TabsTrigger>
          <TabsTrigger value="transactions" className="text-xs px-3">Transactions</TabsTrigger>
          <TabsTrigger value="statements" className="text-xs px-3">Statements</TabsTrigger>
          <TabsTrigger value="settings" className="text-xs px-3">Settings</TabsTrigger>
        </TabsList>

        {/* OVERVIEW TAB */}
        <TabsContent value="overview" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="bg-surface-container-lowest border-outline-variant rounded-xl lg:col-span-2">
              <CardHeader className="pb-3 pt-4 px-4">
                <CardTitle className="text-xs uppercase tracking-widest text-on-surface/60 font-medium">Account Information</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-4">
                <div className="py-3 border-b border-outline-variant/40">
                  <p className="text-xs text-on-surface/60 uppercase tracking-widest label mb-1">Provider</p>
                  <p className="text-sm font-medium text-on-surface">{account.provider}</p>
                </div>
                <div className="py-3 border-b border-outline-variant/40">
                  <p className="text-xs text-on-surface/60 uppercase tracking-widest label mb-1">Account Number (Masked)</p>
                  <p className="text-sm font-mono text-on-surface/80">{account.accountNumber}</p>
                </div>
                <div className="py-3 border-b border-outline-variant/40">
                  <p className="text-xs text-on-surface/60 uppercase tracking-widest label mb-1">Full Name</p>
                  <p className="text-sm font-medium text-on-surface">{account.accountName}</p>
                </div>
                <div className="py-3 border-b border-outline-variant/40">
                  <p className="text-xs text-on-surface/60 uppercase tracking-widest label mb-1">Nickname</p>
                  <p className="text-sm font-medium text-on-surface">{account.nickname}</p>
                </div>
                <div className="py-3">
                  <p className="text-xs text-on-surface/60 uppercase tracking-widest label mb-1">Status</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                    account.status === 'active'
                      ? 'bg-secondary/10 text-secondary'
                      : 'bg-tertiary/10 text-tertiary'
                  }`}>
                    {account.status.toUpperCase()}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-surface-container-lowest border-outline-variant rounded-xl">
              <CardHeader className="pb-3 pt-4 px-4">
                <CardTitle className="text-xs uppercase tracking-widest text-on-surface/60 font-medium">Sync Status</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-4">
                <div className="py-3 border-b border-outline-variant/40">
                  <p className="text-xs text-on-surface/60 uppercase tracking-widest label mb-2">Last Polled</p>
                  <p className="text-sm font-medium text-on-surface">{formatTimeAgo(account.lastPolledAt)}</p>
                </div>
                <div className="py-3">
                  <p className="text-xs text-on-surface/60 uppercase tracking-widest label mb-2">Last Synced</p>
                  <p className="text-sm font-medium text-on-surface">{formatTimeAgo(account.lastSyncedAt)}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* TRANSACTIONS TAB */}
        <TabsContent value="transactions" className="mt-4">
          <Card className="bg-surface-container-lowest border-outline-variant rounded-xl">
            <CardHeader className="pb-3 pt-4 px-4">
              <CardTitle className="text-xs uppercase tracking-widest text-on-surface/60 font-medium">Recent Transactions</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="space-y-3">
                {transactions.map(tx => (
                  <div
                    key={tx.id}
                    onClick={() => navigate(`/transactions/${tx.id}`)}
                    className="flex items-center justify-between py-3 px-3 border border-outline-variant/40 rounded-lg hover:bg-on-surface/[0.02] cursor-pointer transition-colors"
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium text-on-surface">{tx.description}</p>
                      <p className="text-xs text-on-surface/60">{formatDateTime(tx.transactionTime).split(',')[0]}</p>
                    </div>
                    <span className={`label font-bold ${tx.direction === 'CREDIT' ? 'text-secondary' : 'text-tertiary'}`}>
                      {tx.direction === 'CREDIT' ? '+' : '-'}{formatKES(tx.amount)}
                    </span>
                  </div>
                ))}
              </div>
              <Button variant="ghost" className="w-full mt-4 text-primary hover:bg-primary/5">
                View All Transactions →
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* STATEMENTS TAB */}
        <TabsContent value="statements" className="mt-4">
          <Card className="bg-surface-container-lowest border-outline-variant rounded-xl">
            <CardHeader className="pb-3 pt-4 px-4">
              <CardTitle className="text-xs uppercase tracking-widest text-on-surface/60 font-medium">Statements & Reports</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-2">
              {STATEMENT_MONTHS.map(({ label, month, year }) => (
                <div key={label} className="flex items-center justify-between py-3 px-3 border border-outline-variant/40 rounded-lg hover:bg-on-surface/[0.02] transition-colors">
                  <span className="text-sm font-medium text-on-surface">{label} Statement</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="gap-1 text-primary"
                    onClick={() => handleDownloadStatement(month, year, label)}
                  >
                    <Download size={14} />
                    Download
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* SETTINGS TAB */}
        <TabsContent value="settings" className="mt-4">
          <Card className="bg-surface-container-lowest border-outline-variant rounded-xl">
            <CardHeader className="pb-3 pt-4 px-4">
              <CardTitle className="text-xs uppercase tracking-widest text-on-surface/60 font-medium">Account Settings</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-4">
              <div className="flex items-center justify-between py-4 border-b border-outline-variant/40">
                <div>
                  <p className="font-medium text-on-surface">Auto Refresh</p>
                  <p className="text-xs text-on-surface/60">Update balance every 30 minutes</p>
                </div>
                <input type="checkbox" defaultChecked className="w-5 h-5" />
              </div>
              <div className="pt-4">
                <Button variant="outline" className="border-tertiary text-tertiary w-full gap-2">
                  <Trash2 size={16} />
                  Unlink This Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Modal */}
      {showEdit && (
        <EditAccountModal
          open={showEdit}
          account={account}
          onClose={() => setShowEdit(false)}
          onSave={handleEditSave}
        />
      )}
    </div>
  );
}
