'use client';

/**
 * @deprecated Use OperationHistorySidebar instead
 * This component is kept for backward compatibility during migration
 */

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DateRangePicker } from '@/components/date-range-filter';

interface Operation {
  id: string;
  date: string;
  action: string;
  user: string;
  details: string;
}

interface OperationHistoryProps {
  operations: Operation[];
  initialStartDate?: Date;
  initialEndDate?: Date;
}

interface TimelineNode {
  type: 'date' | 'operation';
  id: string;
  date: Date;
  dateLabel?: string;
  time?: string;
  action?: string;
  user?: string;
  details?: string;
}

export function OperationHistory({ operations, initialStartDate, initialEndDate }: OperationHistoryProps) {
  const [startDate, setStartDate] = useState(initialStartDate);
  const [endDate, setEndDate] = useState(initialEndDate);

  // Filter operations by date range
  let filteredOperations = operations.filter(op => {
    const opDate = new Date(op.date);
    if (startDate && opDate < startDate) return false;
    if (endDate && opDate > endDate) return false;
    return true;
  });

  // If no operations in the selected date range, use the latest ones
  if (filteredOperations.length === 0) {
    filteredOperations = operations.slice(0, 8);
  }

  // Sort by date ascending (oldest first)
  const sortedOperations = filteredOperations.sort((a, b) =>
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  // Limit to 8 operations
  const limitedOperations = sortedOperations.slice(0, 8);

  // Group operations by date
  const groupedOperations = limitedOperations.reduce((groups, op) => {
    const date = new Date(op.date);
    const dateKey = date.toISOString().split('T')[0]; // YYYY-MM-DD

    if (!groups[dateKey]) {
      groups[dateKey] = {
        date: date,
        dateLabel: formatDateLabel(date),
        operations: [],
      };
    }

    groups[dateKey].operations.push({
      id: op.id,
      date: date,
      action: op.action,
      user: op.user,
      details: op.details,
    });

    return groups;
  }, {} as Record<string, {
    date: Date;
    dateLabel: string;
    operations: Array<{
      id: string;
      date: Date;
      action: string;
      user: string;
      details: string;
    }>;
  }>);

  // Create a flat timeline with date nodes and operation nodes
  const timelineNodes: TimelineNode[] = [];

  Object.values(groupedOperations)
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .forEach((group) => {
      // Add date node
      timelineNodes.push({
        type: 'date',
        id: group.date.toISOString().split('T')[0],
        date: group.date,
        dateLabel: group.dateLabel,
      });

      // Add operation nodes for this date (sorted by time descending)
      group.operations
        .sort((a, b) => b.date.getTime() - a.date.getTime())
        .forEach((op) => {
          timelineNodes.push({
            type: 'operation',
            id: op.id,
            date: op.date,
            time: formatTime(op.date),
            action: op.action,
            user: op.user,
            details: op.details,
          });
        });
    });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Operation History</CardTitle>
        </div>
        <div className="pt-2">
          {startDate && endDate && (
            <DateRangePicker
              startDate={startDate}
              endDate={endDate}
              onDateRangeChange={(start, end) => {
                setStartDate(start);
                setEndDate(end);
              }}
            />
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative max-h-[400px] overflow-y-auto pr-2">
          {/* Main timeline line */}
          <div className="absolute left-[4px] top-2 bottom-2 w-px bg-border" />

          <div className="space-y-3 py-2">
            {timelineNodes.map((node) => (
              <div key={node.id} className="relative flex gap-3">
                {/* Timeline dot */}
                <div className="relative flex-shrink-0 z-10 w-3 flex items-center justify-center">
                  {node.type === 'date' ? (
                    <div className="h-3 w-3 rounded-full bg-primary border-2 border-background" />
                  ) : (
                    <div className="h-2 w-2 rounded-full bg-muted-foreground border-2 border-background" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 py-1">
                  {node.type === 'date' ? (
                    <div className="text-label font-semibold text-muted-foreground uppercase tracking-wide">
                      {node.dateLabel}
                    </div>
                  ) : (
                    <div className="space-y-0.5">
                      <div className="font-medium text-body truncate">
                        {node.action}
                      </div>
                      <p className="text-meta text-muted-foreground text-xs">{node.details}</p>
                      <p className="text-label text-muted-foreground text-xs">{node.time}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function formatDateLabel(date: Date): string {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const yesterdayOnly = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());

  if (dateOnly.getTime() === todayOnly.getTime()) {
    return 'Today';
  } else if (dateOnly.getTime() === yesterdayOnly.getTime()) {
    return 'Yesterday';
  } else {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
    });
  }
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}
