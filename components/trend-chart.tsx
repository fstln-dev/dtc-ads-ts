'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { DailyStats } from '@/lib/types';
import { isWithinInterval } from 'date-fns';
import { DateRangePicker } from '@/components/date-range-filter';

interface TrendChartProps {
  data: DailyStats[];
}

type MetricKey = 'spent' | 'impressions' | 'clicks' | 'conversions' | 'ctr' | 'cpa' | 'roas';

const metrics: { key: MetricKey; label: string; color: string }[] = [
  { key: 'spent', label: 'Spent ($)', color: '#3b82f6' },
  { key: 'impressions', label: 'Impressions', color: '#10b981' },
  { key: 'clicks', label: 'Clicks', color: '#f59e0b' },
  { key: 'conversions', label: 'Conversions', color: '#8b5cf6' },
  { key: 'ctr', label: 'CTR (%)', color: '#ec4899' },
  { key: 'cpa', label: 'CPA ($)', color: '#06b6d4' },
  { key: 'roas', label: 'ROAS (x)', color: '#f97316' },
];

export function TrendChart({ data }: TrendChartProps) {
  const [selectedMetric, setSelectedMetric] = useState<MetricKey>('spent');
  const [startDate, setStartDate] = useState(new Date(data[data.length - 1].date));
  const [endDate, setEndDate] = useState(new Date(data[0].date));

  const selected = metrics.find((m) => m.key === selectedMetric)!;

  // Filter data based on selected date range
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const date = new Date(item.date);
      return isWithinInterval(date, { start: startDate, end: endDate });
    });
  }, [data, startDate, endDate]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-section-title">Performance Trend</CardTitle>
          <DateRangePicker
            startDate={startDate}
            endDate={endDate}
            onDateRangeChange={(start, end) => {
              setStartDate(start);
              setEndDate(end);
            }}
          />
        </div>
        <div className="flex gap-2 mt-4">
          {metrics.map((metric) => (
            <Button
              key={metric.key}
              variant={selectedMetric === metric.key ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedMetric(metric.key)}
              className="text-label"
            >
              {metric.label.split(' ')[0]}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={filteredData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="date"
              tickFormatter={(value) => new Date(value).toLocaleDateString()}
            />
            <YAxis />
            <Tooltip
              labelFormatter={(value) => new Date(String(value)).toLocaleDateString()}
              formatter={(value) => [
                selectedMetric === 'ctr' || selectedMetric === 'roas'
                  ? Number(value).toFixed(2)
                  : Number(value).toLocaleString(),
                selected.label,
              ]}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey={selectedMetric}
              stroke={selected.color}
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
