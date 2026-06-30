'use client';

import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Check } from 'lucide-react';

interface Column {
  key: string;
  label: string;
  align?: 'left' | 'right';
}

interface ColumnSelectorProps {
  columns: Column[];
  visibleColumns: string[];
  onColumnToggle: (columnKey: string) => void;
}

export function ColumnSelector({
  columns,
  visibleColumns,
  onColumnToggle,
}: ColumnSelectorProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <span>Columns</span>
          <span className="text-xs text-muted-foreground">
            ({visibleColumns.length}/{columns.length})
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56" align="start">
        <div className="space-y-1">
          {columns.map((column) => (
            <button
              key={column.key}
              onClick={() => onColumnToggle(column.key)}
              className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-accent hover:text-accent-foreground"
            >
              <div
                className={`h-4 w-4 rounded border ${
                  visibleColumns.includes(column.key)
                    ? 'bg-primary border-primary'
                    : 'border-border'
                } flex items-center justify-center`}
              >
                {visibleColumns.includes(column.key) && (
                  <Check className="h-3 w-3 text-primary-foreground" />
                )}
              </div>
              <span className="flex-1 text-left">{column.label}</span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
