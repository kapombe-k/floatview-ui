import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, FileText, BarChart4 } from 'lucide-react';
import { formatKES } from '@/utils/formatters';
import { downloadXLSX, downloadPDF } from '@/utils/export';
import { MOCK_TRANSACTIONS, MOCK_ACCOUNTS } from '@/utils/mockData';

type Period = 'today' | 'yesterday' | 'week' | 'month';

const PERIOD_LABELS: Record<Period, string> = {
  today: 'Today',
  yesterday: 'Yesterday',
  week: 'This Week',
  month: 'This Month',
};

export function ReportsPagePremium() {
  const [period, setPeriod] = useState<Period>('month');
  const [isExporting, setIsExporting] = useState(false);

  const getMetrics = () => {
    const txns = MOCK_TRANSACTIONS;
    const totalInflow = txns.filter(t => t.direction === 'CREDIT').reduce((sum, t) => sum + t.amount, 0);
    const totalOutflow = txns.filter(t => t.direction === 'DEBIT').reduce((sum, t) => sum + t.amount, 0);
    const netGrowth = totalInflow - totalOutflow;
    const estimatedTax = netGrowth * 0.16;
    return {
      totalInflow,
      totalOutflow,
      netGrowth,
      estimatedTax,
      transactionCount: txns.length,
    };
  };

  const metrics = getMetrics();
  const dateLabel = `${PERIOD_LABELS[period]} — ${new Date().toLocaleDateString('en-KE', { day: '2-digit', month: 'short', year: 'numeric' })}`;
  const filenameDate = new Date().toISOString().split('T')[0];

  const handleExportXLSX = () => {
    setIsExporting(true);
    try {
      const summaryRows = [
        { 'Metric': 'Period', 'Value': PERIOD_LABELS[period] },
        { 'Metric': 'Total Inflow (KES)', 'Value': metrics.totalInflow },
        { 'Metric': 'Total Outflow (KES)', 'Value': metrics.totalOutflow },
        { 'Metric': 'Net Growth (KES)', 'Value': metrics.netGrowth },
        { 'Metric': 'Estimated Tax 16% (KES)', 'Value': Number(metrics.estimatedTax.toFixed(2)) },
        { 'Metric': 'Total Transactions', 'Value': metrics.transactionCount },
      ];

      const breakdownRows = MOCK_ACCOUNTS.map(acc => ({
        'Provider': acc.provider,
        'Balance (KES)': acc.currentBalance,
        'Inflow Today (KES)': acc.todayCredits.total,
        'Inflow Txns': acc.todayCredits.count,
        'Outflow Today (KES)': acc.todayDebits.total,
        'Outflow Txns': acc.todayDebits.count,
        'Net Today (KES)': acc.todayNet,
      }));

      const txnRows = MOCK_TRANSACTIONS.map(t => ({
        'Date': new Date(t.transactionTime).toLocaleString('en-KE'),
        'Provider': t.provider,
        'Type': t.direction,
        'Amount (KES)': t.amount,
        'Balance After (KES)': t.balanceAfter ?? '',
        'Counterparty': t.counterpartyName ?? '',
        'Description': t.description,
        'Category': t.category,
        'Ref': t.externalRef,
      }));

      downloadXLSX(`floatview-report-${period}-${filenameDate}`, [
        { name: 'Summary', rows: summaryRows },
        { name: 'Provider Breakdown', rows: breakdownRows },
        { name: 'Transactions', rows: txnRows },
      ]);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPDF = () => {
    setIsExporting(true);
    try {
      const summaryBody: string[][] = [
        ['Total Inflow', formatKES(metrics.totalInflow)],
        ['Total Outflow', formatKES(metrics.totalOutflow)],
        ['Net Growth', formatKES(Math.abs(metrics.netGrowth))],
        ['Estimated Tax (16%)', formatKES(metrics.estimatedTax)],
        ['Total Transactions', String(metrics.transactionCount)],
      ];

      const breakdownBody: string[][] = MOCK_ACCOUNTS.map(acc => [
        acc.provider,
        formatKES(acc.currentBalance),
        formatKES(acc.todayCredits.total),
        formatKES(acc.todayDebits.total),
        formatKES(acc.todayNet),
      ]);

      downloadPDF(
        `floatview-report-${period}-${filenameDate}`,
        'Financial Report',
        dateLabel,
        [
          {
            title: 'Summary',
            head: [['Metric', 'Value']],
            body: summaryBody,
          },
          {
            title: 'Institutional Performance',
            head: [['Provider', 'Balance', 'Inflow Today', 'Outflow Today', 'Net Today']],
            body: breakdownBody,
          },
        ],
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto w-full">
      {/* HERO SECTION */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1E1B18] to-[#3D2E1E] p-0">
        <div className="absolute right-0 top-1/2 translate-x-1/4 -translate-y-1/2">
          <div className="w-[300px] h-[300px] rounded-full border border-tertiary opacity-[0.06]"></div>
        </div>
        <div className="relative z-10 p-8 flex justify-between items-start">
          <div>
            <p className="label text-primary-fixed-dim text-sm tracking-[0.2em]">SUMMARY INSIGHTS</p>
            <h1 className="headline text-4xl lg:text-5xl font-bold text-white mt-2">FINANCIAL REPORTS</h1>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleExportXLSX}
              disabled={isExporting}
              className="bg-primary hover:bg-primary/90 text-white transition-all hover:-translate-y-0.5 gap-2"
            >
              <Download size={16} />
              XLSX
            </Button>
            <Button
              onClick={handleExportPDF}
              disabled={isExporting}
              className="bg-tertiary hover:bg-tertiary/90 text-white transition-all hover:-translate-y-0.5 gap-2"
            >
              <FileText size={16} />
              PDF
            </Button>
          </div>
        </div>
      </div>

      {/* PERIOD SELECTOR */}
      <div className="flex gap-2 flex-wrap">
        {(['today', 'yesterday', 'week', 'month'] as const).map(p => (
          <Button
            key={p}
            onClick={() => setPeriod(p)}
            variant={period === p ? 'default' : 'outline'}
            className={period === p ? 'bg-primary text-white' : 'border-outline-variant bg-surface-container-lowest text-on-surface'}
          >
            {PERIOD_LABELS[p]}
          </Button>
        ))}
      </div>

      {/* MAIN METRICS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest rounded-xl p-6 border-t-4 border-t-secondary border-outline-variant shadow-ambient">
          <p className="label text-on-surface/60 text-xs tracking-widest">TOTAL INFLOW</p>
          <p className="label text-secondary text-3xl font-bold mt-2">{formatKES(metrics.totalInflow)}</p>
          <p className="text-on-surface/40 text-[10px] mt-1">↗ {metrics.transactionCount} credits</p>
        </div>
        <div className="bg-surface-container-lowest rounded-xl p-6 border-t-4 border-t-tertiary border-outline-variant shadow-ambient">
          <p className="label text-on-surface/60 text-xs tracking-widest">TOTAL OUTFLOW</p>
          <p className="label text-tertiary text-3xl font-bold mt-2">{formatKES(metrics.totalOutflow)}</p>
          <p className="text-on-surface/40 text-[10px] mt-1">↘ {MOCK_TRANSACTIONS.filter(t => t.direction === 'DEBIT').length} debits</p>
        </div>
        <div className="bg-surface-container-lowest rounded-xl p-6 border-t-4 border-t-primary border-outline-variant shadow-ambient">
          <p className="label text-on-surface/60 text-xs tracking-widest">NET GROWTH</p>
          <p className={`label text-3xl font-bold mt-2 ${metrics.netGrowth >= 0 ? 'text-secondary' : 'text-tertiary'}`}>
            {formatKES(Math.abs(metrics.netGrowth))}
          </p>
          <p className="text-on-surface/40 text-[10px] mt-1">{metrics.netGrowth >= 0 ? 'Positive' : 'Negative'} flow</p>
        </div>
        <div className="bg-surface-container-lowest rounded-xl p-6 border-t-4 border-t-primary border-outline-variant shadow-ambient">
          <p className="label text-on-surface/60 text-xs tracking-widest">EST. TAX (16%)</p>
          <p className="label text-primary text-3xl font-bold mt-2">{formatKES(metrics.estimatedTax)}</p>
          <p className="text-on-surface/40 text-[10px] mt-1">Based on net growth</p>
        </div>
      </div>

      {/* PROVIDER BREAKDOWN TABLE */}
      <Card className="bg-surface-container-lowest border-outline-variant shadow-ambient rounded-xl">
        <CardHeader className="pb-3 pt-4 px-6">
          <CardTitle className="flex items-center gap-2 text-sm uppercase tracking-widest text-on-surface/60 font-medium">
            <BarChart4 size={16} />
            Institutional Performance
          </CardTitle>
        </CardHeader>
        <CardContent className="px-6 pb-4">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-outline-variant">
                  <th className="text-left py-3 text-xs font-medium text-on-surface/60 tracking-widest uppercase">Provider</th>
                  <th className="text-right py-3 text-xs font-medium text-on-surface/60 tracking-widest uppercase">Balance</th>
                  <th className="text-right py-3 text-xs font-medium text-on-surface/60 tracking-widest uppercase">Inflow</th>
                  <th className="text-right py-3 text-xs font-medium text-on-surface/60 tracking-widest uppercase">Outflow</th>
                  <th className="text-right py-3 text-xs font-medium text-on-surface/60 tracking-widest uppercase">Net</th>
                </tr>
              </thead>
              <tbody>
                {MOCK_ACCOUNTS.map(acc => (
                  <tr key={acc.id} className="border-b border-outline-variant/40 last:border-b-0 hover:bg-on-surface/[0.02] transition-colors">
                    <td className="py-4 text-sm font-medium text-on-surface">{acc.provider}</td>
                    <td className="text-right py-4 label font-bold text-on-surface">{formatKES(acc.currentBalance)}</td>
                    <td className="text-right py-4 label text-secondary">{formatKES(acc.todayCredits.total)}</td>
                    <td className="text-right py-4 label text-tertiary">{formatKES(acc.todayDebits.total)}</td>
                    <td className="text-right py-4 label font-bold text-on-surface">{formatKES(acc.todayNet)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
