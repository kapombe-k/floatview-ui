import { TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { CurrencyDisplay } from '@/components/common/CurrencyDisplay';
import { formatRelativeTime } from '@/utils/formatters';

interface TotalFloatCardProps {
  totalFloat: number;
  totalCredits: number;
  totalDebits: number;
  todayNet: number;
  lastUpdated: string;
  isRefreshing: boolean;
  onRefreshAll: () => void;
}

export function TotalFloatCard({
  totalFloat,
  totalCredits,
  totalDebits,
  todayNet,
  lastUpdated,
  isRefreshing,
  onRefreshAll,
}: TotalFloatCardProps) {
  const isPositiveNet = todayNet >= 0;

  return (
    <Card className="relative overflow-hidden border-primary/20 bg-gradient-to-br from-primary/10 to-card">
      {/* Subtle glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />

      <CardContent className="p-5 relative">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground mb-1">
              Total Float
            </p>
            {isRefreshing ? (
              <Skeleton className="h-9 w-48" />
            ) : (
              <CurrencyDisplay amount={totalFloat} size="xl" />
            )}
            <p className="text-xs text-muted-foreground mt-1">
              Across all 4 providers · Updated {formatRelativeTime(lastUpdated)}
            </p>
          </div>
          <Button
            variant="outline"
       
       []'     size="sm"
            onClick={onRefreshAll}
            disabled={isRefreshing}
            className="h-8 gap-1.5 text-xs border-primary/30 hover:border-primary/60 hover:bg-primary/10"
          >
            <RefreshCw
              style={{ width: 13, height: 13 }}
              className={isRefreshing ? 'animate-spin' : ''}
            />
            {isRefreshing ? 'Refreshing…' : 'Refresh All'}
          </Button>
        </div>

        {/* Today summary row */}
        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-border/50">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-0.5">Credits Today</p>
            {isRefreshing ? (
              <Skeleton className="h-5 w-24" />
            ) : (
              <CurrencyDisplay amount={totalCredits} size="sm" variant="credit" />
            )}
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-0.5">Debits Today</p>
            {isRefreshing ? (
              <Skeleton className="h-5 w-24" />
            ) : (
              <CurrencyDisplay amount={totalDebits} size="sm" variant="debit" />
            )}
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-0.5">Net Flow</p>
            {isRefreshing ? (
              <Skeleton className="h-5 w-24" />
            ) : (
              <div className="flex items-center gap-1">
                {isPositiveNet
                  ? <TrendingUp style={{ width: 12, height: 12 }} className="text-success shrink-0" />
                  : <TrendingDown style={{ width: 12, height: 12 }} className="text-destructive shrink-0" />
                }
                <CurrencyDisplay
                  amount={todayNet}
                  size="sm"
                  variant={isPositiveNet ? 'credit' : 'debit'}
                />
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
