import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ProviderIcon } from '@/components/common/ProviderIcon';
import { Plus, RefreshCw, Trash2, Edit2, Clock } from 'lucide-react';
import { formatKES, formatTimeAgo } from '@/utils/formatters';
import { AddInstitutionModal } from '@/components/modals/AddInstitutionModal';
import { api } from '@/services/api';
import type { Account } from '@/types/models';

export function AccountsPagePremium() {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [refreshingId, setRefreshingId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const loadAccounts = async () => {
    const data = await api.accounts.list();
    setAccounts(data);
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const handleRefresh = async (accountId: string) => {
    setRefreshingId(accountId);
    try {
      await new Promise(r => setTimeout(r, 1500));
      setRefreshingId(null);
    } catch {
      setRefreshingId(null);
    }
  };

  const handleUnlink = (accountId: string) => {
    setAccounts(accounts.filter(a => a.id !== accountId));
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto w-full">
      {/* HERO SECTION */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1E1B18] to-[#3D2E1E] p-0">
        <div className="absolute left-0 top-0 -translate-x-1/4 -translate-y-1/4">
          <div className="w-[350px] h-[350px] rounded-full border border-primary opacity-[0.08]"></div>
        </div>
        <div className="relative z-10 p-8 flex justify-between items-start">
          <div>
            <p className="label text-primary-fixed-dim text-sm tracking-[0.2em]">CONNECTED PROVIDERS</p>
            <h1 className="headline text-4xl lg:text-5xl font-bold text-white mt-2">YOUR ACCOUNTS</h1>
            <p className="body-text text-white/80 mt-3 max-w-lg">Manage your linked financial provider accounts and monitor balances.</p>
          </div>
          <Button
            onClick={() => setShowModal(true)}
            className="bg-primary hover:bg-primary/90 text-white transition-all hover:-translate-y-0.5 gap-2"
          >
            <Plus size={16} />
            LINK ACCOUNT
          </Button>
        </div>
      </div>

      {/* ACCOUNTS GRID */}
      {accounts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="text-6xl mb-4">📭</div>
          <p className="text-on-surface text-lg font-medium">No accounts linked yet</p>
          <p className="text-on-surface/60 text-sm mt-1 mb-4">Connect a financial provider to get started</p>
          <Button
            onClick={() => setShowModal(true)}
            className="bg-primary text-white gap-2"
          >
            <Plus size={16} />
            Link Your First Account
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {accounts.map(account => (
            <div
              key={account.id}
              className="group cursor-pointer"
              onClick={() => navigate(`/accounts/${account.id}`)}
            >
              <Card className="bg-surface-container-lowest border-outline-variant hover:shadow-lg transition-all overflow-hidden rounded-xl">
                {/* Provider Header */}
                <div className="h-24 bg-gradient-to-br from-on-surface/5 to-on-surface/10 flex items-center justify-center border-b border-outline-variant/40">
                  <div className="p-3 bg-white/10 rounded-lg">
                    <ProviderIcon provider={account.provider} size="lg" />
                  </div>
                </div>

                {/* Content */}
                <CardContent className="p-4 space-y-3">
                  {/* Account Name */}
                  <div>
                    <p className="text-xs text-on-surface/60 uppercase tracking-widest label">Nickname</p>
                    <p className="text-sm font-medium text-on-surface">{account.nickname}</p>
                  </div>

                  {/* Account Number */}
                  <div>
                    <p className="text-xs text-on-surface/60 uppercase tracking-widest label">Account</p>
                    <p className="text-sm font-mono text-on-surface/80">{account.accountNumber}</p>
                  </div>

                  {/* Balance */}
                  <div className="py-3 border-y border-outline-variant/40">
                    <p className="text-xs text-on-surface/60 uppercase tracking-widest label mb-1">Current Balance</p>
                    <p className="label text-2xl font-bold text-primary">{formatKES(account.currentBalance)}</p>
                  </div>

                  {/* Status Row */}
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1 text-on-surface/60">
                      <Clock size={12} />
                      <span>{formatTimeAgo(account.lastSyncedAt)}</span>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-[10px] font-medium ${
                      account.status === 'active'
                        ? 'bg-secondary/10 text-secondary'
                        : 'bg-tertiary/10 text-tertiary'
                    }`}>
                      {account.status.toUpperCase()}
                    </span>
                  </div>

                  {/* Today's Transaction Summary */}
                  <div className="space-y-1 pt-2 border-t border-outline-variant/40">
                    <div className="flex justify-between text-xs">
                      <span className="text-on-surface/60">Today's In</span>
                      <span className="label text-secondary font-bold">{formatKES(account.todayCredits.total)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-on-surface/60">Today's Out</span>
                      <span className="label text-tertiary font-bold">{formatKES(account.todayDebits.total)}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-3 gap-2 pt-2" onClick={e => e.stopPropagation()}>
                    <Button
                      onClick={() => handleRefresh(account.id)}
                      disabled={refreshingId === account.id}
                      size="sm"
                      variant="outline"
                      className="border-outline-variant text-on-surface/70 hover:bg-on-surface/5"
                    >
                      <RefreshCw size={14} className={refreshingId === account.id ? 'animate-spin' : ''} />
                    </Button>
                    <Button
                      onClick={() => navigate(`/accounts/${account.id}`)}
                      size="sm"
                      variant="outline"
                      className="border-outline-variant text-on-surface/70 hover:bg-on-surface/5"
                    >
                      <Edit2 size={14} />
                    </Button>
                    <Button
                      onClick={() => handleUnlink(account.id)}
                      size="sm"
                      variant="outline"
                      className="border-tertiary/20 text-tertiary hover:bg-tertiary/5"
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      )}

      <AddInstitutionModal
        open={showModal}
        onOpenChange={setShowModal}
        onSuccess={() => {
          loadAccounts();
          toast.success('Account linked!');
        }}
      />
    </div>
  );
}
