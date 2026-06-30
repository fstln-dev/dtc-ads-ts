'use client';

import { type OperationFilters } from '@/lib/types-operations';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState, useEffect } from 'react';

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

  const handleDateRangeChange = (value: string) => {
    const now = new Date();
    let newStartDate: Date | undefined;
    let newEndDate: Date | undefined;

    switch (value) {
      case 'today':
        newStartDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        newEndDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        setStartDate(newStartDate.toISOString().split('T')[0]);
        setEndDate(newEndDate.toISOString().split('T')[0]);
        break;
      case 'yesterday':
        newStartDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        newEndDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        setStartDate(newStartDate.toISOString().split('T')[0]);
        setEndDate(newEndDate.toISOString().split('T')[0]);
        break;
      case '7d':
        newStartDate = new Date(now);
        newStartDate.setDate(newStartDate.getDate() - 7);
        setStartDate(newStartDate.toISOString().split('T')[0]);
        setEndDate(now.toISOString().split('T')[0]);
        break;
      case '30d':
        newStartDate = new Date(now);
        newStartDate.setDate(newStartDate.getDate() - 30);
        setStartDate(newStartDate.toISOString().split('T')[0]);
        setEndDate(now.toISOString().split('T')[0]);
        break;
      case 'custom':
        // Don't set dates, just switch to custom mode
        break;
    }

    onFiltersChange({
      ...filters,
      dateRange: value as any,
      startDate: newStartDate,
      endDate: newEndDate,
    });
  };

  const handleStartDateChange = (value: string) => {
    setStartDate(value);
    const date = value ? new Date(value) : undefined;
    onFiltersChange({ ...filters, startDate: date, dateRange: 'custom' });
  };

  const handleEndDateChange = (value: string) => {
    setEndDate(value);
    const date = value ? new Date(value) : undefined;
    if (date) {
      date.setHours(23, 59, 59, 999);
    }
    onFiltersChange({ ...filters, endDate: date, dateRange: 'custom' });
  };

  const clearDates = () => {
    setStartDate('');
    setEndDate('');
    onFiltersChange({
      ...filters,
      startDate: undefined,
      endDate: undefined,
      dateRange: '7d',
    });
  };

  // Determine if we're showing custom date inputs
  const showCustomDates = filters.dateRange === 'custom' || startDate || endDate;

  return (
    <div className="space-y-3">
      {/* Date range selector */}
      <div className="flex gap-2">
        <Select value={filters.dateRange} onValueChange={handleDateRangeChange}>
          <SelectTrigger className="flex-1">
            <SelectValue placeholder="Select date range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="yesterday">Yesterday</SelectItem>
            <SelectItem value="7d">Last 7 days</SelectItem>
            <SelectItem value="30d">Last 30 days</SelectItem>
            <SelectItem value="custom">Custom range</SelectItem>
          </SelectContent>
        </Select>

        {showCustomDates && (
          <button
            onClick={clearDates}
            className="text-xs text-muted-foreground hover:text-foreground px-2"
          >
            Clear
          </button>
        )}
      </div>

      {/* Custom date inputs - shown when custom is selected or dates are set */}
      {showCustomDates && (
        <div className="flex items-center gap-2">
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
                className="absolute right-6 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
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
                className="absolute right-6 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
              >
                ×
              </button>
            )}
          </div>
        </div>
      )}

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
