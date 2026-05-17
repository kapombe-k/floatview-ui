import { RefreshCw, TrendingUp, TrendingDown, AlertCircle, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ProviderIcon } from '@/components/common/ProviderIcon';
import { CurrencyDisplay } from '@/components/common/CurrencyDisplay';
import { AccountStatusBadge, ReconStatusBadge, StaleBadge } from '@/components/common/StatusBadge';
import { formatRelativeTime, getProviderLabel, isStale } from '@/utils/formatters';
import type { Account } from '@/types/models';

interface BalanceCardProps {
  account: Account;
  onRefresh: (accountId: string) => void;
}

export function BalanceCard({ account, onRefresh }: BalanceCardProps) {
  const stale = isStale(account.lastPolledAt, 5);
  const isPositiveNet = account.todayNet >= 0;
  const neverPolled = !account.lastPolledAt;

  return (
    <Card className="border-border hover:border-primary/30 transition-colors group">
      <CardContent className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <ProviderIcon provider={account.provider} size="sm" />
            <div>
              <p className="text-xs font-semibold text-foreground leading-tight">
                {getProviderLabel(account.provider)}
              </p>
              <p className="text-[10px] text-muted-foreground">{account.accountNumber}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {account.status !== 'active' && <AccountStatusBadge status={account.status} />}
            {stale && !neverPolled && <StaleBadge />}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-primary/10 hover:text-primary"
                  onClick={() => onRefresh(account.id)}
                  disabled={account.isRefreshing}
                  aria-label="Refresh balance"
                >
                  <RefreshCw
                    style={{ width: 13, height: 13 }}
                    className={account.isRefreshing ? 'animate-spin' : ''}
                  />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">Refresh balance</TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* Balance */}
        <div className="mb-3">
          {account.isRefreshing ? (
            <Skeleton className="h-7 w-36 mb-1" />
          ) : neverPolled ? (
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Clock style={{ width: 14, height: 14 }} />
              <span className="text-sm">Pending first sync</span>
            </div>
          ) : account.status === 'error' ? (
            <div className="flex items-center gap-1.5 text-destructive">
              <AlertCircle style={{ width: 14, height: 14 }} />
              <span className="text-sm font-medium">Error fetching balance</span>
            </div>
          ) : (
            <CurrencyDisplay amount={account.currentBalance} size="lg" />
          )}
          <p className="text-[10px] text-muted-foreground mt-0.5">
            {neverPolled ? 'Never synced' : `Updated ${formatRelativeTime(account.lastPolledAt)}`}
          </p>
        </div>

        {/* Today stats */}
        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-border/60">
          <div>
            <p className="text-[9px] uppercase tracking-wider text-muted-foreground mb-0.5">Credits</p>
            <p className="text-xs font-medium text-credit tabular-nums">
              {account.todayCredits.count}×
            </p>
            <CurrencyDisplay amount={account.todayCredits.total} size="sm" variant="credit" showCurrency={false} />
          </div>
          <div>
            <p className="text-[9px] uppercase tracking-wider text-muted-foreground mb-0.5">Debits</p>
            <p className="text-xs font-medium text-debit tabular-nums">
              {account.todayDebits.count}×
            </p>
            <CurrencyDisplay amount={account.todayDebits.total} size="sm" variant="debit" showCurrency={false} />
          </div>
          <div>
            <p className="text-[9px] uppercase tracking-wider text-muted-foreground mb-0.5">Net</p>
            <div className="flex items-center gap-0.5 mt-0.5">
              {isPositiveNet
                ? <TrendingUp style={{ width: 10, height: 10 }} className="text-success shrink-0" />
                : <TrendingDown style={{ width: 10, height: 10 }} className="text-destructive shrink-0" />
              }
              <CurrencyDisplay
                amount={Math.abs(account.todayNet)}
                size="sm"
                variant={isPositiveNet ? 'credit' : 'debit'}
                showCurrency={false}
              />
            </div>
          </div>
        </div>

        {/* Reconciliation status */}
        {account.reconciliationStatus === 'DISCREPANCY' && (
          <div className="mt-2 pt-2 border-t border-destructive/20 flex items-center justify-between">
            <ReconStatusBadge status={account.reconciliationStatus} />
            <span className="text-[10px] text-destructive font-mono">
              KES {Math.abs(account.discrepancy ?? 0).toLocaleString()}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
