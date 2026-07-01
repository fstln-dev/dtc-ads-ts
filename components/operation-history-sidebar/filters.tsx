'use client';

import { type OperationFilters } from '@/lib/types-operations';
import { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface OperationFiltersProps {
  filters: OperationFilters;
  onFiltersChange: (filters: OperationFilters) => void;
}

export function OperationFilters({ filters, onFiltersChange }: OperationFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [contentHeight, setContentHeight] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);

  const presets = [
    { label: 'Today', value: 'today' },
    { label: 'Yesterday', value: 'yesterday' },
    { label: 'Last 7 days', value: '7d' },
    { label: 'Last 30 days', value: '30d' },
  ];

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

  // Measure content height when it mounts
  useEffect(() => {
    if (contentRef.current && isOpen) {
      setContentHeight(contentRef.current.scrollHeight);
    }
  }, [isOpen]);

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

    onFiltersChange({
      ...filters,
      dateRange: 'custom',
      startDate: start,
      endDate: end,
    });
  };

  return (
    <div className="space-y-3">
      {/* Unified date range picker with smooth drawer */}
      <div className="border rounded-md overflow-hidden">
        {/* Trigger button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full h-9 px-3 bg-background text-left text-sm hover:bg-accent transition-colors flex items-center justify-between"
        >
          <span>{getDisplayText()}</span>
          {isOpen ? <ChevronUp className="w-4 h-4 opacity-50 transition-transform duration-300" /> : <ChevronDown className="w-4 h-4 opacity-50 transition-transform duration-300" />}
        </button>

        {/* Drawer content with smooth height animation */}
        <div
          ref={contentRef}
          className="overflow-hidden transition-all duration-300 ease-in-out"
          style={{ maxHeight: isOpen ? contentHeight : 0 }}
        >
          <div className="p-3 space-y-3 border-t">
            {/* Quick presets */}
            <div className="space-y-1">
              <div className="text-xs font-medium text-muted-foreground mb-2">Quick select</div>
              <div className="grid grid-cols-2 gap-2">
                {presets.map(preset => (
                  <button
                    key={preset.value}
                    onClick={() => applyPreset(preset.value)}
                    className={`px-3 py-2 text-sm rounded-md border transition-colors ${
                      filters.dateRange === preset.value
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background hover:bg-accent'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom date range */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-muted-foreground">Custom range</div>
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  className="flex-1 h-9 px-2 rounded-md border border-input bg-transparent text-sm"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
                <span className="text-muted-foreground">→</span>
                <input
                  type="date"
                  className="flex-1 h-9 px-2 rounded-md border border-input bg-transparent text-sm"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
              <button
                onClick={applyCustomDates}
                disabled={!startDate || !endDate}
                className="w-full h-8 px-3 text-sm rounded-md bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Apply Custom Range
              </button>
            </div>
          </div>
        </div>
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
