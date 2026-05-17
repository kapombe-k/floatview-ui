import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import type { DailyDataPoint } from '@/types/models';
import { formatShortDate } from '@/utils/formatters';

interface Props {
  data: DailyDataPoint[];
}

const chartConfig = {
  balance: { label: 'Total Float', color: 'var(--color-chart-1)' },
  credits: { label: 'Credits', color: 'var(--color-chart-2)' },
  debits: { label: 'Debits', color: 'var(--color-chart-3)' },
};

export function FloatTrendChart({ data }: Props) {
  const formatted = data.map(d => ({ ...d, date: formatShortDate(d.date) }));

  return (
    <ChartContainer config={chartConfig} className="w-full h-full min-h-52">
      <AreaChart data={formatted} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="balanceGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-chart-1)" stopOpacity={0.3} />
            <stop offset="95%" stopColor="var(--color-chart-1)" stopOpacity={0} />
          </linearGradient>
        </defs>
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
        <Area
          type="monotone"
          dataKey="balance"
          stroke="var(--color-chart-1)"
          strokeWidth={2}
          fill="url(#balanceGrad)"
          dot={false}
          activeDot={{ r: 3 }}
        />
      </AreaChart>
    </ChartContainer>
  );
}
