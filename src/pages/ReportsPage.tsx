import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { CurrencyDisplay } from '@/components/common/CurrencyDisplay';
import { api } from '@/services/api';
import type { ReportSummary } from '@/types/models';
import type { ReportPeriod } from '@/types/enums';
import { getProviderLabel } from '@/utils/formatters';
import { toast } from 'sonner';

const PERIODS: { value: ReportPeriod; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
];

export function ReportsPage() {
  const [period, setPeriod] = useState<ReportPeriod>('today');
  const [report, setReport] = useState<ReportSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.reports.get(period).then(r => {
      setReport(r);
      setLoading(false);
    });
  }, [period]);

  const handleExport = () => {
    toast.success('CSV export coming soon — Phase 2 feature');
  };

  return (
    <div className="space-y-4 max-w-3xl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Financial Reports</h2>
          <p className="text-xs text-muted-foreground">Summary of float activity by period</p>
        </div>

        <div className="flex items-center gap-2">
          {/* Period toggle */}
          <div className="flex bg-muted rounded-lg p-0.5 gap-0.5">
            {PERIODS.map(p => (
              <button
                key={p.value}
                onClick={() => setPeriod(p.value)}
                className={`text-xs px-3 py-1 rounded-md transition-all ${
                  period === p.value
                    ? 'bg-background text-foreground shadow-sm font-medium'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <Button variant="outline" size="sm" onClick={handleExport} className="gap-1.5 text-xs h-8">
            <Download style={{ width: 13, height: 13 }} />
            Export CSV
          </Button>
        </div>
      </div>

      {loading || !report ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}
          </div>
          <Skeleton className="h-48 rounded-xl" />
        </div>
      ) : (
        <>
          {/* KPI cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total Float', value: report.totalFloat, variant: 'default' as const },
              { label: 'Total Credits', value: report.credits, variant: 'credit' as const },
              { label: 'Total Debits', value: report.debits, variant: 'debit' as const },
              { label: 'Net Flow', value: report.net, variant: report.net >= 0 ? 'credit' as const : 'debit' as const },
            ].map(item => (
              <Card key={item.label} className="border-border">
                <CardContent className="p-4">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">{item.label}</p>
                  <CurrencyDisplay amount={item.value} size="lg" variant={item.variant} />
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Transaction count */}
          <Card className="border-border">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Total Transactions</p>
                <p className="text-2xl font-bold text-foreground tabular-nums">{report.transactionCount}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Period</p>
                <p className="text-sm font-medium text-foreground">
                  {PERIODS.find(p => p.value === period)?.label}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Provider breakdown table */}
          <Card className="border-border">
            <CardContent className="p-4">
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium mb-3">
                Provider Breakdown
              </p>
              <div className="space-y-1">
                <div className="grid grid-cols-4 gap-2 pb-2 text-[10px] uppercase tracking-wider text-muted-foreground">
                  <span>Provider</span>
                  <span className="text-right">Balance</span>
                  <span className="text-right">Share</span>
                  <span className="text-right">Float %</span>
                </div>
                <Separator />
                {report.providerBreakdown.map(item => (
                  <div key={item.provider}>
                    <div className="grid grid-cols-4 gap-2 py-2.5 items-center">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-xs font-medium text-foreground">
                          {getProviderLabel(item.provider)}
                        </span>
                      </div>
                      <div className="text-right">
                        <CurrencyDisplay amount={item.balance} size="sm" showCurrency={false} />
                      </div>
                      <div className="text-right text-xs text-muted-foreground tabular-nums">
                        {item.percentage}%
                      </div>
                      <div className="text-right">
                        <div className="w-full bg-muted rounded-full h-1.5 ml-auto max-w-16">
                          <div
                            className="h-1.5 rounded-full"
                            style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                          />
                        </div>
                      </div>
                    </div>
                    <Separator />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
