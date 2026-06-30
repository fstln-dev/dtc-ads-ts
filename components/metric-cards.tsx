import { Card, CardContent } from '@/components/ui/card';
import { DailyStats } from '@/lib/types';
import { isWithinInterval } from 'date-fns';

interface MetricCardsProps {
  dailyStats: DailyStats[];
  startDate: Date;
  endDate: Date;
}

interface Metric {
  label: string;
  value: string | number;
  format?: 'currency' | 'number' | 'percentage' | 'multiplier';
}

export function MetricCards({ dailyStats, startDate, endDate }: MetricCardsProps) {
  // Filter and aggregate data based on date range
  const filteredData = dailyStats.filter((item) => {
    const date = new Date(item.date);
    return isWithinInterval(date, { start: startDate, end: endDate });
  });

  // Calculate totals for the date range
  const totals = filteredData.reduce(
    (acc, item) => ({
      spent: acc.spent + item.spent,
      impressions: acc.impressions + item.impressions,
      clicks: acc.clicks + item.clicks,
      conversions: acc.conversions + item.conversions,
    }),
    { spent: 0, impressions: 0, clicks: 0, conversions: 0 }
  );

  // Calculate derived metrics
  const ctr = totals.clicks > 0 ? (totals.clicks / totals.impressions) * 100 : 0;
  const cpa = totals.conversions > 0 ? totals.spent / totals.conversions : 0;
  const roas = totals.spent > 0 ? (totals.conversions * 100) / totals.spent : 0;

  const metrics: Metric[] = [
    { label: 'Spent', value: totals.spent, format: 'currency' },
    { label: 'Impressions', value: totals.impressions, format: 'number' },
    { label: 'Clicks', value: totals.clicks, format: 'number' },
    { label: 'Conversions', value: totals.conversions, format: 'number' },
    { label: 'CTR', value: ctr, format: 'percentage' },
    { label: 'CPA', value: cpa, format: 'currency' },
    { label: 'ROAS', value: roas, format: 'multiplier' },
  ];

  const formatValue = (value: number | string, format?: Metric['format']): string => {
    if (typeof value === 'string') return value;

    switch (format) {
      case 'currency':
        return `$${value.toFixed(2)}`;
      case 'number':
        return value.toLocaleString();
      case 'percentage':
        return `${value.toFixed(2)}%`;
      case 'multiplier':
        return `${value.toFixed(2)}x`;
      default:
        return String(value);
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="grid grid-cols-7 gap-6">
          {metrics.map((metric) => (
            <div key={metric.label} className="text-center">
              <div className="text-xs font-medium text-muted-foreground mb-2">
                {metric.label}
              </div>
              <div className="text-2xl font-bold">
                {formatValue(metric.value, metric.format)}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
