import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AccountCard } from '@/components/accounts/AccountCard';
import { AddInstitutionModal } from '@/components/accounts/AddInstitutionModal';
import { api } from '@/services/api';
import type { Account } from '@/types/models';
import { toast } from 'sonner';

export function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const loadAccounts = () => {
    api.accounts.list().then(data => {
      setAccounts(data);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const handleStatusChange = async (id: string, status: 'active' | 'inactive') => {
    try {
      const updated = await api.accounts.updateStatus(id, status);
      setAccounts(prev => prev.map(a => a.id === id ? updated : a));
      toast.success(`Account ${status === 'active' ? 'activated' : 'deactivated'}`);
    } catch {
      toast.error('Failed to update account status');
    }
  };

  const handleRefresh = async (id: string) => {
    setAccounts(prev => prev.map(a => a.id === id ? { ...a, isRefreshing: true } : a));
    try {
      const updated = await api.balances.refreshOne(id);
      setAccounts(prev => prev.map(a => a.id === id ? { ...updated, isRefreshing: false } : a));
      toast.success('Balance updated');
    } catch {
      setAccounts(prev => prev.map(a => a.id === id ? { ...a, isRefreshing: false } : a));
      toast.error('Failed to refresh balance');
    }
  };

  const active = accounts.filter(a => a.status === 'active');
  const inactive = accounts.filter(a => a.status !== 'active');

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Linked Accounts</h2>
          <p className="text-xs text-muted-foreground">
            {active.length} active · {inactive.length} inactive
          </p>
        </div>
        <Button size="sm" onClick={() => setShowModal(true)} className="gap-1.5 text-xs h-8">
          <Plus style={{ width: 14, height: 14 }} />
          Add Institution
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-44 rounded-xl" />)}
        </div>
      ) : (
        <>
          {active.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3">Active Accounts</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {active.map(a => (
                  <AccountCard key={a.id} account={a} onStatusChange={handleStatusChange} onRefresh={handleRefresh} />
                ))}
              </div>
            </div>
          )}
          {inactive.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3">Inactive Accounts</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {inactive.map(a => (
                  <AccountCard key={a.id} account={a} onStatusChange={handleStatusChange} onRefresh={handleRefresh} />
                ))}
              </div>
            </div>
          )}
          {accounts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <p className="text-muted-foreground text-sm">No accounts linked yet</p>
              <p className="text-muted-foreground text-xs mt-1">Add your first institution to get started</p>
              <Button size="sm" className="mt-4 gap-1.5 text-xs" onClick={() => setShowModal(true)}>
                <Plus style={{ width: 14, height: 14 }} /> Add Institution
              </Button>
            </div>
          )}
        </>
      )}

      <AddInstitutionModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={loadAccounts}
      />
    </div>
  );
}
