'use client';

import { type OperationFilters } from '@/lib/types-operations';
import { useState, useEffect } from 'react';

interface OperationFiltersProps {
  filters: OperationFilters;
  onFiltersChange: (filters: OperationFilters) => void;
}

export function OperationFilters({ filters, onFiltersChange }: OperationFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedPreset, setSelectedPreset] = useState('7d');

  const presets = [
    { label: 'Today', value: 'today' },
    { label: 'Yesterday', value: 'yesterday' },
    { label: 'Last 7 days', value: '7d' },
    { label: 'Last 30 days', value: '30d' },
    { label: 'Custom', value: 'custom' },
  ];

  useEffect(() => {
    if (filters.startDate) {
      setStartDate(filters.startDate.toISOString().split('T')[0]);
    }
    if (filters.endDate) {
      setEndDate(filters.endDate.toISOString().split('T')[0]);
    }
    setSelectedPreset(filters.dateRange);
  }, [filters.startDate, filters.endDate, filters.dateRange]);

  const getDisplayText = () => {
    if (filters.dateRange === 'custom' && startDate && endDate) {
      const start = new Date(startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const end = new Date(endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      return `${start} - ${end}`;
    }
    const preset = presets.find(p => p.value === filters.dateRange);
    return preset?.label || 'Select date range';
  };

  const applyPreset = (preset: string) => {
    setSelectedPreset(preset);
    const now = new Date();
    let start: Date;
    let end: Date;

    switch (preset) {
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
      default:
        return;
    }

    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(end.toISOString().split('T')[0]);

    onFiltersChange({
      ...filters,
      dateRange: preset as any,
      startDate: start,
      endDate: end,
    });
  };

  const applyCustomDates = () => {
    if (!startDate || !endDate) return;

    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    setSelectedPreset('custom');
    onFiltersChange({
      ...filters,
      dateRange: 'custom',
      startDate: start,
      endDate: end,
    });
  };

  return (
    <div className="space-y-3">
      {/* Unified date range picker */}
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full h-9 px-3 rounded-md border border-input bg-background text-left text-sm shadow-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring flex items-center justify-between"
        >
          <span>{getDisplayText()}</span>
          <svg className="w-4 h-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {isOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
            <div className="absolute top-full mt-1 w-full bg-background border rounded-md shadow-lg z-20 p-3 space-y-3">
              {/* Presets */}
              <div className="space-y-1">
                <div className="text-xs font-medium text-muted-foreground mb-2">Quick select</div>
                {presets.map(preset => (
                  <button
                    key={preset.value}
                    onClick={() => {
                      applyPreset(preset.value);
                      if (preset.value !== 'custom') {
                        setIsOpen(false);
                      }
                    }}
                    className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-accent transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Custom date range */}
              <div className="space-y-2 pt-2 border-t">
                <div className="text-xs font-medium text-muted-foreground">Custom range</div>
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    className="flex-1 h-9 px-2 rounded-md border border-input bg-transparent text-sm"
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      setSelectedPreset('custom');
                    }}
                  />
                  <span className="text-muted-foreground">→</span>
                  <input
                    type="date"
                    className="flex-1 h-9 px-2 rounded-md border border-input bg-transparent text-sm"
                    value={endDate}
                    onChange={(e) => {
                      setEndDate(e.target.value);
                      setSelectedPreset('custom');
                    }}
                  />
                </div>
                <button
                  onClick={() => {
                    applyCustomDates();
                    setIsOpen(false);
                  }}
                  disabled={!startDate || !endDate}
                  className="w-full h-8 px-3 text-sm rounded-md bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Apply
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Operation type filter */}
      <select
        value={filters.operationType}
        onChange={(e) => onFiltersChange({ ...filters, operationType: e.target.value })}
        className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        <option value="all">All Types</option>
        <option value="CREATE">Create</option>
        <option value="UPDATE">Update</option>
        <option value="DELETE">Delete</option>
      </select>
    </div>
  );
}
