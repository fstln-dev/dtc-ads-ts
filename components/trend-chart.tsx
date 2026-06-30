'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
  Area,
  AreaChart,
} from 'recharts';
import { DailyStats } from '@/lib/types';
import { isWithinInterval } from 'date-fns';
import { AlertCircle, Info } from 'lucide-react';

interface TrendChartProps {
  data: DailyStats[];
  startDate: Date;
  endDate: Date;
}

type TimeGranularity = 'day' | 'week' | 'month';
type MetricKey = 'spent' | 'impressions' | 'clicks' | 'conversions' | 'ctr' | 'cpa' | 'roas';

const metrics: { key: MetricKey; label: string; color: string }[] = [
  { key: 'spent', label: 'Spent', color: '#3b82f6' },
  { key: 'impressions', label: 'Impr.', color: '#10b981' },
  { key: 'clicks', label: 'Clicks', color: '#f59e0b' },
  { key: 'conversions', label: 'Conv.', color: '#8b5cf6' },
  { key: 'ctr', label: 'CTR', color: '#ec4899' },
  { key: 'cpa', label: 'CPA', color: '#06b6d4' },
  { key: 'roas', label: 'ROAS', color: '#f97316' },
];

export function TrendChart({ data, startDate, endDate }: TrendChartProps) {
  const [selectedMetrics, setSelectedMetrics] = useState<MetricKey[]>(['spent']);
  const [timeGranularity, setTimeGranularity] = useState<TimeGranularity>('day');

  const timeGranularityOptions: { value: TimeGranularity; label: string }[] = [
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
  ];

  // Demo alert dates for visualization
  const alertDates = useMemo(() => {
    return [
      '2025-01-10',
      '2025-01-09',
      '2025-01-08',
    ];
  }, []);

  // Aggregate data based on time granularity
  const aggregatedData = useMemo(() => {
    // Filter data by date range first
    const filteredData = data.filter((item) => {
      const date = new Date(item.date);
      return isWithinInterval(date, { start: startDate, end: endDate });
    });

    // If granularity is day, return data as-is
    if (timeGranularity === 'day') {
      return filteredData;
    }

    // For week and month, aggregate the data
    const grouped = new Map<string, DailyStats[]>();

    filteredData.forEach((item) => {
      const date = new Date(item.date);
      let key: string;

      if (timeGranularity === 'week') {
        // Get the week number and year
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay()); // Start of week (Sunday)
        key = `W${Math.ceil((date.getDate() + new Date(date.getFullYear(), date.getMonth(), 1).getDay()) / 7)}-${weekStart.getFullYear()}`;
      } else {
        // Month granularity
        key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      }

      if (!grouped.has(key)) {
        grouped.set(key, []);
      }
      grouped.get(key)!.push(item);
    });

    // Aggregate each group
    return Array.from(grouped.entries()).map(([key, items]) => {
      // For aggregated metrics, we need to sum some fields and average others
      const aggregated: DailyStats = {
        date: items[0].date, // Use the first date as the key
        spent: items.reduce((sum, item) => sum + item.spent, 0),
        impressions: items.reduce((sum, item) => sum + item.impressions, 0),
        clicks: items.reduce((sum, item) => sum + item.clicks, 0),
        conversions: items.reduce((sum, item) => sum + item.conversions, 0),
        // Calculate derived metrics
        ctr: 0,
        cpa: 0,
        roas: 0,
      };

      // Calculate derived metrics
      const totalClicks = aggregated.clicks;
      const totalImpressions = aggregated.impressions;
      const totalConversions = aggregated.conversions;
      const totalSpent = aggregated.spent;

      aggregated.ctr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;
      aggregated.cpa = totalConversions > 0 ? totalSpent / totalConversions : 0;
      aggregated.roas = totalSpent > 0 ? (totalConversions * 50) / totalSpent : 0; // Assuming $50 per conversion

      return aggregated;
    });
  }, [data, startDate, endDate, timeGranularity]);

  const handleMetricToggle = (metricKey: MetricKey) => {
    if (selectedMetrics.includes(metricKey)) {
      // Don't allow deselecting the last metric
      if (selectedMetrics.length > 1) {
        setSelectedMetrics(selectedMetrics.filter((key) => key !== metricKey));
      }
    } else {
      setSelectedMetrics([...selectedMetrics, metricKey]);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Performance Trend</CardTitle>
          {/* Time Granularity Selector - Right side, wrapped in ToggleGroup */}
          <ToggleGroup value={timeGranularity} onValueChange={(value) => setTimeGranularity(value as TimeGranularity)}>
            {timeGranularityOptions.map((option) => (
              <ToggleGroupItem key={option.value} value={option.value}>
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        {/* Metric Selector - Left side, below title */}
        <div className="flex gap-2 flex-wrap pt-1.5">
          {metrics.map((metric) => (
            <Button
              key={metric.key}
              variant={selectedMetrics.includes(metric.key) ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleMetricToggle(metric.key)}
              className="h-8 px-3 text-xs"
            >
              {metric.label}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={aggregatedData} margin={{ top: 20, right: 30, left: 10, bottom: 10 }}>
            <defs>
              {selectedMetrics.map((metricKey, index) => {
                const metric = metrics.find((m) => m.key === metricKey)!;
                return (
                  <linearGradient
                    key={metricKey}
                    id={`gradient-${metricKey}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor={metric.color} stopOpacity={0.1} />
                    <stop offset="95%" stopColor={metric.color} stopOpacity={0} />
                  </linearGradient>
                );
              })}
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#e5e7eb"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              tickFormatter={(value) => {
                const date = new Date(value);
                if (timeGranularity === 'day') {
                  return `${date.getMonth() + 1}/${date.getDate()}`;
                } else if (timeGranularity === 'week') {
                  return `W${Math.ceil((date.getDate() + new Date(date.getFullYear(), date.getMonth(), 1).getDay()) / 7)}`;
                } else {
                  // Month
                  return `${date.getMonth() + 1}/${date.getFullYear()}`;
                }
              }}
              tick={{ fontSize: 11 }}
              stroke="#9ca3af"
              style={{ fontSize: '11px' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11 }}
              stroke="#9ca3af"
              style={{ fontSize: '11px' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => {
                if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
                if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
                return value.toFixed(0);
              }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                padding: '12px',
                fontSize: '12px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              }}
              labelStyle={{ color: '#374151', fontWeight: 500 }}
              itemStyle={{ color: '#6b7280' }}
              formatter={(value, name) => {
                if (name === 'date') {
                  return [new Date(String(value)).toLocaleDateString()];
                }
                if (typeof value === 'number') {
                  return [value.toLocaleString(undefined, { maximumFractionDigits: 2 }), name];
                }
                return [value, name];
              }}
              labelFormatter={(value) => new Date(String(value)).toLocaleDateString()}
            />
            <Legend
              iconType="circle"
              wrapperStyle={{ fontSize: '12px' }}
              iconSize={8}
              verticalAlign="top"
            />
            {selectedMetrics.map((metricKey) => {
              const metric = metrics.find((m) => m.key === metricKey)!;
              return (
                <Line
                  key={metricKey}
                  type="monotone"
                  dataKey={metricKey}
                  stroke={metric.color}
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 5, stroke: metric.color, strokeWidth: 2 }}
                  name={metric.label}
                />
              );
            })}

            {/* Alert markers - vertical reference lines with icons */}
            {alertDates.map((alertDate) => {
              const alertData = aggregatedData.find(d => d.date === alertDate);
              if (!alertData) return null;

              return (
                <ReferenceLine
                  key={alertDate}
                  x={alertDate}
                  stroke="#ef4444"
                  strokeWidth={1}
                  strokeDasharray="4 4"
                  label="!"
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
