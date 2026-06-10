import { Card, CardContent } from '@/components/ui/card';
import { Campaign } from '@/lib/types';

interface MetricCardsProps {
  campaign: Campaign;
}

interface Metric {
  label: string;
  value: string | number;
  format?: 'currency' | 'number' | 'percentage' | 'multiplier';
}

export function MetricCards({ campaign }: MetricCardsProps) {
  const metrics: Metric[] = [
    { label: 'Spent', value: campaign.spent, format: 'currency' },
    { label: 'Impressions', value: campaign.impressions, format: 'number' },
    { label: 'Clicks', value: campaign.clicks, format: 'number' },
    { label: 'Conversions', value: campaign.conversions, format: 'number' },
    { label: 'CTR', value: campaign.ctr, format: 'percentage' },
    { label: 'CPA', value: campaign.costPerConversion, format: 'currency' },
    { label: 'ROAS', value: campaign.roas, format: 'multiplier' },
  ];

  const formatValue = (value: number | string, format?: Metric['format']): string => {
    if (typeof value === 'string') return value;

    switch (format) {
      case 'currency':
        return `$${value.toFixed(2)}`;
      case 'number':
        return value.toLocaleString();
      case 'percentage':
        return `${value}%`;
      case 'multiplier':
        return `${value}x`;
      default:
        return String(value);
    }
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {metrics.map((metric) => (
        <Card key={metric.label}>
          <CardContent className="p-6">
            <div className="text-sm font-medium text-gray-600">{metric.label}</div>
            <div className="mt-2 text-3xl font-bold text-gray-900">
              {formatValue(metric.value, metric.format)}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
