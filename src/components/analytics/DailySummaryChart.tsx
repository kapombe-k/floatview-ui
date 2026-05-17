import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/ui/chart';
import type { DailyDataPoint } from '@/types/models';
import { formatShortDate } from '@/utils/formatters';

interface Props {
  data: DailyDataPoint[];
}

const chartConfig = {
  credits: { label: 'Credits', color: 'var(--color-chart-2)' },
  debits: { label: 'Debits', color: 'var(--color-chart-3)' },
};

export function DailySummaryChart({ data }: Props) {
  const formatted = data.map(d => ({ ...d, date: formatShortDate(d.date) }));

  return (
    <ChartContainer config={chartConfig} className="w-full h-full min-h-52">
      <BarChart data={formatted} margin={{ top: 4, right: 4, left: 0, bottom: 0 }} barCategoryGap="30%">
        <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--color-border)" />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 10, fill: 'var(--color-muted-foreground)' }}
          tickLine={false}
          axisLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fontSize: 10, fill: 'var(--color-muted-foreground)' }}
          tickLine={false}
          axisLine={false}
          tickFormatter={v => `${(v / 1000).toFixed(0)}k`}
          width={42}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              formatter={(value) => `KES ${Number(value).toLocaleString('en-KE', { minimumFractionDigits: 0 })}`}
            />
          }
        />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="credits" fill="var(--color-chart-2)" radius={[3, 3, 0, 0]} />
        <Bar dataKey="debits" fill="var(--color-chart-3)" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ChartContainer>
  );
}
