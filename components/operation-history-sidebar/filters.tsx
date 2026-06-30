'use client';

import { type OperationFilters } from '@/lib/types-operations';
import { useState, useEffect } from 'react';

interface OperationFiltersProps {
  filters: OperationFilters;
  onFiltersChange: (filters: OperationFilters) => void;
}

export function OperationFilters({ filters, onFiltersChange }: OperationFiltersProps) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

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

  const handleDateChange = (start: string, end: string) => {
    setStartDate(start);
    setEndDate(end);

    const startDateObj = start ? new Date(start) : undefined;
    const endDateObj = end ? new Date(end) : undefined;
    if (endDateObj) {
      endDateObj.setHours(23, 59, 59, 999);
    }

    // Auto-detect date range based on dates
    let dateRange: 'today' | 'yesterday' | '7d' | '30d' | 'custom' = 'custom';
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const monthAgo = new Date(today);
    monthAgo.setDate(monthAgo.getDate() - 30);

    if (startDateObj && endDateObj) {
      const start = new Date(startDateObj);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDateObj);
      end.setHours(0, 0, 0, 0);

      if (start.getTime() === today.getTime() && end.getTime() === today.getTime()) {
        dateRange = 'today';
      } else if (start.getTime() === yesterday.getTime() && end.getTime() === yesterday.getTime()) {
        dateRange = 'yesterday';
      } else if (start.getTime() === weekAgo.getTime() && end.getTime() === today.getTime()) {
        dateRange = '7d';
      } else if (start.getTime() === monthAgo.getTime() && end.getTime() === today.getTime()) {
        dateRange = '30d';
      }
    }

    onFiltersChange({
      ...filters,
      startDate: startDateObj,
      endDate: endDateObj,
      dateRange,
    });
  };

  const applyQuickFilter = (range: 'today' | 'yesterday' | '7d' | '30d') => {
    const now = new Date();
    let start: Date;
    let end: Date;

    switch (range) {
      case 'today':
        start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        end = new Date(now);
        break;
      case 'yesterday':
        start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        end = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
        break;
      case '7d':
        start = new Date(now);
        start.setDate(start.getDate() - 7);
        end = new Date(now);
        break;
      case '30d':
        start = new Date(now);
        start.setDate(start.getDate() - 30);
        end = new Date(now);
        break;
    }

    handleDateChange(
      start.toISOString().split('T')[0],
      end.toISOString().split('T')[0]
    );
  };

  const clearDates = () => {
    applyQuickFilter('7d');
  };

  return (
    <div className="space-y-3">
      {/* Date range component */}
      <div className="space-y-2">
        <div className="flex gap-1.5 flex-wrap">
          <QuickFilterButton label="Today" onClick={() => applyQuickFilter('today')} />
          <QuickFilterButton label="Yesterday" onClick={() => applyQuickFilter('yesterday')} />
          <QuickFilterButton label="Last 7 days" onClick={() => applyQuickFilter('7d')} />
          <QuickFilterButton label="Last 30 days" onClick={() => applyQuickFilter('30d')} />
        </div>

        <div className="flex items-center gap-2">
          <div className="flex-1">
            <input
              type="date"
              className="w-full h-9 px-3 rounded-md border border-input bg-transparent text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              value={startDate}
              onChange={(e) => handleDateChange(e.target.value, endDate)}
            />
          </div>
          <span className="text-muted-foreground">-</span>
          <div className="flex-1">
            <input
              type="date"
              className="w-full h-9 px-3 rounded-md border border-input bg-transparent text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              value={endDate}
              onChange={(e) => handleDateChange(startDate, e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Operation type filter */}
      <select
        value={filters.operationType}
        onChange={(e) => onFiltersChange({ ...filters, operationType: e.target.value })}
        className="w-full h-9 px-3 rounded-md border border-input bg-transparent text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        <option value="all">All Types</option>
        <option value="CREATE">Create</option>
        <option value="UPDATE">Update</option>
        <option value="DELETE">Delete</option>
      </select>
    </div>
  );
}

function QuickFilterButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-1.5 text-xs rounded-md border border-input bg-background hover:bg-accent transition-colors"
    >
      {label}
    </button>
  );
}
