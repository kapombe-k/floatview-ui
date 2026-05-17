import { Pie, PieChart, Cell } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/ui/chart';
import type { ProviderBreakdownItem } from '@/types/models';
import type { Provider } from '@/types/enums';
import { getProviderLabel } from '@/utils/formatters';

interface Props {
  data: ProviderBreakdownItem[];
}

export function ProviderBreakdownChart({ data }: Props) {
  const chartConfig = Object.fromEntries(
    data.map(d => [
      d.provider,
      { label: getProviderLabel(d.provider), color: d.color },
    ]),
  );

  return (
    <ChartContainer config={chartConfig} className="w-full h-full min-h-52">
      <PieChart>
        <Pie
          data={data}
          dataKey="balance"
          nameKey="provider"
          cx="50%"
          cy="50%"
          innerRadius="55%"
          outerRadius="80%"
          paddingAngle={3}
        >
          {data.map(entry => (
            <Cell key={entry.provider} fill={entry.color} stroke="transparent" />
          ))}
        </Pie>
        <ChartTooltip
          content={
            <ChartTooltipContent
              nameKey="provider"
              formatter={(value, name) => [
                `KES ${Number(value).toLocaleString('en-KE', { minimumFractionDigits: 0 })}`,
                getProviderLabel(name as Provider),
              ]}
            />
          }
        />
        <ChartLegend content={<ChartLegendContent nameKey="provider" />} />
      </PieChart>
    </ChartContainer>
  );
}
