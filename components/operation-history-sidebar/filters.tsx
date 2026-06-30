'use client';

import { type OperationFilters } from '@/lib/types-operations';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

interface OperationFiltersProps {
  filters: OperationFilters;
  onFiltersChange: (filters: OperationFilters) => void;
}

export function OperationFilters({ filters, onFiltersChange }: OperationFiltersProps) {
  const [showCustomRange, setShowCustomRange] = useState(false);

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Select
          value={filters.dateRange}
          onValueChange={(value) => {
            const newFilters = { ...filters, dateRange: value as any };
            if (value !== 'custom') {
              delete newFilters.startDate;
              delete newFilters.endDate;
              setShowCustomRange(false);
            } else {
              setShowCustomRange(true);
            }
            onFiltersChange(newFilters);
          }}
        >
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Date range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="yesterday">Yesterday</SelectItem>
            <SelectItem value="7d">Last 7 days</SelectItem>
            <SelectItem value="30d">Last 30 days</SelectItem>
            <SelectItem value="custom">Custom</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.operationType}
          onValueChange={(value) => onFiltersChange({ ...filters, operationType: value as any })}
        >
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="CREATE">Create</SelectItem>
            <SelectItem value="UPDATE">Update</SelectItem>
            <SelectItem value="DELETE">Delete</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {showCustomRange && (
        <div className="flex gap-2 items-center">
          <input
            type="date"
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            value={filters.startDate ? filters.startDate.toISOString().split('T')[0] : ''}
            onChange={(e) => {
              const date = e.target.value ? new Date(e.target.value) : undefined;
              onFiltersChange({ ...filters, startDate: date });
            }}
          />
          <span className="text-sm text-muted-foreground">to</span>
          <input
            type="date"
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            value={filters.endDate ? filters.endDate.toISOString().split('T')[0] : ''}
            onChange={(e) => {
              const date = e.target.value ? new Date(e.target.value) : undefined;
              // Set to end of day
              if (date) {
                date.setHours(23, 59, 59, 999);
              }
              onFiltersChange({ ...filters, endDate: date });
            }}
          />
        </div>
      )}
    </div>
  );
}
