import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Calendar } from 'lucide-react';
import { FloatTrendChart } from '@/components/analytics/FloatTrendChart';
import { ProviderBreakdownChart } from '@/components/analytics/ProviderBreakdownChart';
import { DailySummaryChart } from '@/components/analytics/DailySummaryChart';
import { api } from '@/services/api';
import type { DailyDataPoint, ProviderBreakdownItem } from '@/types/models';
import { formatKES } from '@/utils/formatters';
import { MOCK_ACCOUNTS } from '@/utils/mockData';

export function AnalyticsPagePremium() {
  const [dailyData, setDailyData] = useState<DailyDataPoint[]>([]);
  const [breakdown, setBreakdown] = useState<ProviderBreakdownItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState<7 | 30 | 90>(30);

  useEffect(() => {
    Promise.all([
      api.analytics.dailyData(days),
      api.analytics.providerBreakdown(),
    ]).then(([daily, prov]) => {
      setDailyData(daily);
      setBreakdown(prov);
      setLoading(false);
    });
  }, [days]);

  const totalFloat = MOCK_ACCOUNTS.reduce((s, a) => s + a.currentBalance, 0);
  const avgDailyCredits = dailyData.length
    ? dailyData.reduce((s, d) => s + d.credits, 0) / dailyData.length
    : 0;
  const avgDailyDebits = dailyData.length
    ? dailyData.reduce((s, d) => s + d.debits, 0) / dailyData.length
    : 0;
  const totalFloatChange = dailyData.length ? dailyData[dailyData.length - 1].balance - dailyData[0].balance : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto w-full">
      {/* HERO SECTION */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1E1B18] to-[#3D2E1E] p-0">
        <div className="absolute left-0 bottom-0 -translate-x-1/4 translate-y-1/4">
          <div className="w-[300px] h-[300px] rounded-full border border-secondary opacity-[0.06]"></div>
          <div className="absolute inset-0 w-[200px] h-[200px] rounded-full border border-secondary opacity-[0.08] -translate-x-4 -translate-y-4"></div>
        </div>
        <div className="relative z-10 p-8">
          <p className="label text-primary-fixed-dim text-sm tracking-[0.2em]">VISUAL INTELLIGENCE</p>
          <h1 className="headline text-4xl lg:text-5xl font-bold text-white mt-2">FLOAT ANALYTICS</h1>
          <p className="body-text text-white/80 mt-3 max-w-lg">Track provider performance, identify trends, and optimize your cash position.</p>
        </div>
      </div>

      {/* PERIOD TOGGLE */}
      <div className="flex gap-2">
        {([7, 30, 90] as const).map(d => (
          <Button
            key={d}
            onClick={() => { setDays(d); setLoading(true); }}
            variant={days === d ? 'default' : 'outline'}
            className={days === d ? 'bg-primary text-white' : 'border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-on-surface/5'}
          >
            <Calendar size={14} className="mr-1" />
            {d}d
          </Button>
        ))}
      </div>

      {/* KPI CARDS */}
      {!loading && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-surface-container-lowest rounded-xl p-6 border border-outline-variant shadow-ambient">
            <p className="label text-on-surface/60 text-xs tracking-widest">CURRENT FLOAT</p>
            <p className="label text-primary text-2xl font-bold mt-2">{formatKES(totalFloat)}</p>
            <p className="text-on-surface/40 text-[10px] mt-1">Across 4 providers</p>
          </div>
          <div className="bg-surface-container-lowest rounded-xl p-6 border border-outline-variant shadow-ambient">
            <p className="label text-on-surface/60 text-xs tracking-widest">AVG DAILY IN</p>
            <p className="label text-secondary text-2xl font-bold mt-2">{formatKES(avgDailyCredits)}</p>
            <p className="text-on-surface/40 text-[10px] mt-1">Per day average</p>
          </div>
          <div className="bg-surface-container-lowest rounded-xl p-6 border border-outline-variant shadow-ambient">
            <p className="label text-on-surface/60 text-xs tracking-widest">AVG DAILY OUT</p>
            <p className="label text-tertiary text-2xl font-bold mt-2">{formatKES(avgDailyDebits)}</p>
            <p className="text-on-surface/40 text-[10px] mt-1">Per day average</p>
          </div>
          <div className="bg-surface-container-lowest rounded-xl p-6 border border-outline-variant shadow-ambient">
            <p className="label text-on-surface/60 text-xs tracking-widest">{days}D NET CHANGE</p>
            <p className={`label text-2xl font-bold mt-2 ${totalFloatChange >= 0 ? 'text-secondary' : 'text-tertiary'}`}>
              {formatKES(Math.abs(totalFloatChange))}
            </p>
            <p className="text-on-surface/40 text-[10px] mt-1">{totalFloatChange >= 0 ? '↗ Growth' : '↘ Decline'}</p>
          </div>
        </div>
      )}

      {/* CHARTS SECTION */}
      <Tabs defaultValue="trend">
        <TabsList className="bg-surface-container-lowest border border-outline-variant">
          <TabsTrigger value="trend" className="text-xs px-3">Float Trend</TabsTrigger>
          <TabsTrigger value="daily" className="text-xs px-3">Daily Summary</TabsTrigger>
          <TabsTrigger value="providers" className="text-xs px-3">Provider Breakdown</TabsTrigger>
        </TabsList>

        <TabsContent value="trend" className="mt-4">
          <Card className="bg-surface-container-lowest border-outline-variant shadow-ambient rounded-xl">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-xs uppercase tracking-widest text-on-surface/60 font-medium">
                Total Float Balance — Last {days} Days
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 h-80">
              {loading ? <Skeleton className="w-full h-full rounded-lg" /> : <FloatTrendChart data={dailyData} />}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="daily" className="mt-4">
          <Card className="bg-surface-container-lowest border-outline-variant shadow-ambient rounded-xl">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-xs uppercase tracking-widest text-on-surface/60 font-medium">
                Daily Credits vs Debits — Last {days} Days
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 h-80">
              {loading ? <Skeleton className="w-full h-full rounded-lg" /> : <DailySummaryChart data={dailyData} />}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="providers" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-surface-container-lowest border-outline-variant shadow-ambient rounded-xl">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-xs uppercase tracking-widest text-on-surface/60 font-medium">
                  Float Distribution by Provider
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 h-80">
                {loading ? <Skeleton className="w-full h-full rounded-lg" /> : <ProviderBreakdownChart data={breakdown} />}
              </CardContent>
            </Card>

            <Card className="bg-surface-container-lowest border-outline-variant shadow-ambient rounded-xl">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-xs uppercase tracking-widest text-on-surface/60 font-medium">
                  Provider Balances
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-3">
                {loading ? (
                  <>
                    <Skeleton className="h-12 w-full rounded-lg" />
                    <Skeleton className="h-12 w-full rounded-lg" />
                    <Skeleton className="h-12 w-full rounded-lg" />
                    <Skeleton className="h-12 w-full rounded-lg" />
                  </>
                ) : (
                  breakdown.map(item => (
                    <div key={item.provider} className="flex items-center justify-between py-3 border-b border-outline-variant/40 last:border-b-0">
                      <div>
                        <p className="text-sm font-medium text-on-surface">{item.provider}</p>
                        <p className="text-xs text-on-surface/60">{item.percentage.toFixed(1)}% of total</p>
                      </div>
                      <p className="label text-on-surface font-bold text-lg">{formatKES(item.balance)}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
