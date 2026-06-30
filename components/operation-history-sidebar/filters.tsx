'use client';

import { type OperationFilters } from '@/lib/types-operations';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';
import { Calendar } from 'lucide-react';

interface OperationFiltersProps {
  filters: OperationFilters;
  onFiltersChange: (filters: OperationFilters) => void;
}

export function OperationFilters({ filters, onFiltersChange }: OperationFiltersProps) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Initialize date inputs when filters change
  useEffect(() => {
    if (filters.startDate) {
      setStartDate(filters.startDate.toISOString().split('T')[0]);
    } else {
      setStartDate('');
    }

    if (filters.endDate) {
      setEndDate(filters.endDate.toISOString().split('T')[0]);
    } else {
      setEndDate('');
    }
  }, [filters.startDate, filters.endDate]);

  const handleStartDateChange = (value: string) => {
    setStartDate(value);
    const date = value ? new Date(value) : undefined;
    onFiltersChange({ ...filters, startDate: date, dateRange: 'custom' });
  };

  const handleEndDateChange = (value: string) => {
    setEndDate(value);
    const date = value ? new Date(value) : undefined;
    if (date) {
      // Set to end of day
      date.setHours(23, 59, 59, 999);
    }
    onFiltersChange({ ...filters, endDate: date, dateRange: 'custom' });
  };

  const handleQuickSelect = (range: 'today' | 'yesterday' | '7d' | '30d') => {
    const now = new Date();
    let startDate: Date;
    let endDate = new Date();

    switch (range) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        break;
      case 'yesterday':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case '7d':
        startDate = new Date(now);
        startDate.setDate(startDate.getDate() - 7);
        break;
      case '30d':
        startDate = new Date(now);
        startDate.setDate(startDate.getDate() - 30);
        break;
    }

    setStartDate(startDate.toISOString().split('T')[0]);
    setEndDate(endDate.toISOString().split('T')[0]);
    onFiltersChange({ ...filters, startDate, endDate, dateRange: range });
  };

  const clearCustomDates = () => {
    setStartDate('');
    setEndDate('');
    onFiltersChange({ ...filters, startDate: undefined, endDate: undefined, dateRange: '7d' });
  };

  return (
    <div className="space-y-3">
      {/* Quick select buttons */}
      <div className="flex gap-2 flex-wrap">
        <Button
          variant={filters.dateRange === 'today' ? 'default' : 'outline'}
          size="sm"
          onClick={() => handleQuickSelect('today')}
          className="h-8 px-3 text-xs"
        >
          Today
        </Button>
        <Button
          variant={filters.dateRange === 'yesterday' ? 'default' : 'outline'}
          size="sm"
          onClick={() => handleQuickSelect('yesterday')}
          className="h-8 px-3 text-xs"
        >
          Yesterday
        </Button>
        <Button
          variant={filters.dateRange === '7d' ? 'default' : 'outline'}
          size="sm"
          onClick={() => handleQuickSelect('7d')}
          className="h-8 px-3 text-xs"
        >
          Last 7 days
        </Button>
        <Button
          variant={filters.dateRange === '30d' ? 'default' : 'outline'}
          size="sm"
          onClick={() => handleQuickSelect('30d')}
          className="h-8 px-3 text-xs"
        >
          Last 30 days
        </Button>
      </div>

      {/* Custom date range */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 flex-1">
          <div className="relative flex-1">
            <input
              type="date"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 pr-8 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              value={startDate}
              onChange={(e) => handleStartDateChange(e.target.value)}
            />
            {startDate && (
              <button
                onClick={() => handleStartDateChange('')}
                className="absolute right-6 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                ×
              </button>
            )}
          </div>
          <span className="text-muted-foreground">-</span>
          <div className="relative flex-1">
            <input
              type="date"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 pr-8 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              value={endDate}
              onChange={(e) => handleEndDateChange(e.target.value)}
            />
            {endDate && (
              <button
                onClick={() => handleEndDateChange('')}
                className="absolute right-6 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                ×
              </button>
            )}
          </div>
        </div>
        {(startDate || endDate) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearCustomDates}
            className="h-9 px-2 text-xs text-muted-foreground"
          >
            Clear
          </Button>
        )}
      </div>

      {/* Operation type filter */}
      <Select
        value={filters.operationType}
        onValueChange={(value) => onFiltersChange({ ...filters, operationType: value as any })}
      >
        <SelectTrigger className="w-full h-9">
          <SelectValue placeholder="All operation types" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Types</SelectItem>
          <SelectItem value="CREATE">Create</SelectItem>
          <SelectItem value="UPDATE">Update</SelectItem>
          <SelectItem value="DELETE">Delete</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
