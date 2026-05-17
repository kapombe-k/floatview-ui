import { useNavigate } from 'react-router-dom';
import { MoreVertical, Power, PowerOff, RefreshCw } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ProviderIcon } from '@/components/common/ProviderIcon';
import { CurrencyDisplay } from '@/components/common/CurrencyDisplay';
import { AccountStatusBadge, ReconStatusBadge } from '@/components/common/StatusBadge';
import { formatRelativeTime, getProviderLabel } from '@/utils/formatters';
import type { Account } from '@/types/models';

interface Props {
  account: Account;
  onStatusChange: (id: string, status: 'active' | 'inactive') => void;
  onRefresh: (id: string) => void;
}

export function AccountCard({ account, onStatusChange, onRefresh }: Props) {
  const navigate = useNavigate();

  return (
    <Card
      className="border-border hover:border-primary/40 transition-all cursor-pointer group relative"
      onClick={() => navigate(`/accounts/${account.id}`)}
    >
      <CardContent className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <ProviderIcon provider={account.provider} size="md" />
            <div>
              <p className="text-sm font-semibold text-foreground leading-tight">
                {getProviderLabel(account.provider)}
              </p>
              <p className="text-xs text-muted-foreground font-mono">{account.accountNumber}</p>
              {account.nickname && (
                <p className="text-[10px] text-muted-foreground italic">{account.nickname}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
            <AccountStatusBadge status={account.status} />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <MoreVertical style={{ width: 14, height: 14 }} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem
                  className="gap-2 text-xs cursor-pointer"
                  onClick={() => onRefresh(account.id)}
                >
                  <RefreshCw style={{ width: 13, height: 13 }} />
                  Refresh Balance
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {account.status === 'active' ? (
                  <DropdownMenuItem
                    className="gap-2 text-xs text-destructive focus:text-destructive cursor-pointer"
                    onClick={() => onStatusChange(account.id, 'inactive')}
                  >
                    <PowerOff style={{ width: 13, height: 13 }} />
                    Deactivate
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    className="gap-2 text-xs cursor-pointer"
                    onClick={() => onStatusChange(account.id, 'active')}
                  >
                    <Power style={{ width: 13, height: 13 }} />
                    Activate
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Balance */}
        <CurrencyDisplay amount={account.currentBalance} size="lg" className="mb-1" />
        <p className="text-[10px] text-muted-foreground">
          Updated {formatRelativeTime(account.lastPolledAt)}
        </p>

        {/* Divider */}
        <div className="mt-3 pt-3 border-t border-border/60">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[9px] uppercase tracking-wider text-muted-foreground">Today Net</p>
              <CurrencyDisplay
                amount={account.todayNet}
                size="sm"
                variant={account.todayNet >= 0 ? 'credit' : 'debit'}
              />
            </div>
            <ReconStatusBadge status={account.reconciliationStatus} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
