'use client';

import { PlatformOperation } from '@/lib/types-operations';
import { Badge } from '@/components/ui/badge';
import {
  formatOperationTime,
  formatOperationUser,
  formatOperationType,
  getOperationTypeVariant,
  formatResourceType,
  formatChangedFields,
  getOperationSummary,
} from '@/lib/operation-formatters';
import { getOperationTimestamp } from '@/lib/operation-helpers';

interface OperationListProps {
  operations: PlatformOperation[];
}

export function OperationList({ operations }: OperationListProps) {
  if (operations.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No operations found
      </div>
    );
  }

  // Group operations by date
  const groupedOperations = operations.reduce((acc, op) => {
    const timestamp = getOperationTimestamp(op);
    const date = timestamp.split('T')[0];
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(op);
    return acc;
  }, {} as Record<string, PlatformOperation[]>);

  // Sort dates in descending order (newest first)
  const sortedDates = Object.keys(groupedOperations).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  // Format date label
  const formatDateLabel = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const compareDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    if (compareDate.getTime() === today.getTime()) {
      return 'Today';
    }
    if (compareDate.getTime() === yesterday.getTime()) {
      return 'Yesterday';
    }

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {sortedDates.map((date) => (
        <div key={date} className="relative">
          {/* Date Header */}
          <div className="flex items-center gap-3 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-primary ring-4 ring-background" />
              <span className="text-sm font-bold">{formatDateLabel(date)}</span>
            </div>
            <Badge variant="outline" className="text-xs">
              {groupedOperations[date].length} {groupedOperations[date].length === 1 ? 'operation' : 'operations'}
            </Badge>
          </div>

          {/* Timeline for this date */}
          <div className="relative ml-1.5">
            {/* Vertical line */}
            <div className="absolute left-[5px] top-2 bottom-0 w-0.5 bg-border" />

            <div className="space-y-4">
              {groupedOperations[date]
                .sort((a, b) => new Date(getOperationTimestamp(b)).getTime() - new Date(getOperationTimestamp(a)).getTime())
                .map((operation) => (
                  <OperationItem key={operation.id} operation={operation} />
                ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// Individual operation item component
function OperationItem({ operation }: { operation: PlatformOperation }) {
  const time = formatOperationTime(getOperationTimestamp(operation));
  const user = formatOperationUser(operation);
  const typeLabel = formatOperationType(operation);
  const typeVariant = getOperationTypeVariant(operation);
  const summary = getOperationSummary(operation);
  const changes = formatChangedFields(operation);

  // Google Ads operations often change multiple fields
  const isMultiField = operation.platform === 'google' && changes.length > 1;

  return (
    <div className="relative pl-8">
      {/* Time node */}
      <div className="absolute left-[3px] top-2 w-2.5 h-2.5 rounded-full bg-background border-2 border-primary shadow-sm" />

      {/* Operation card */}
      <div className="bg-card rounded-lg border p-3 hover:shadow-md transition-shadow">
        {/* Header: time and action badge */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-muted-foreground">{time}</span>
            <Badge variant={typeVariant} className="text-xs">
              {typeLabel}
            </Badge>
            {isMultiField && (
              <Badge variant="outline" className="text-xs text-muted-foreground">
                {changes.length} fields
              </Badge>
            )}
          </div>
        </div>

        {/* Summary */}
        <div className="text-sm font-medium mb-1">
          {summary}
        </div>

        {/* User */}
        <div className="text-xs text-muted-foreground mb-2">
          by {user}
        </div>

        {/* Changed fields */}
        {changes.length > 0 && (
          <div className="border-t pt-2 mt-2 space-y-1">
            {changes.map((change, idx) => (
              <div key={idx} className="text-xs flex items-start gap-2">
                <span className="text-muted-foreground min-w-[80px]">{change.label}:</span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {change.oldValue && (
                    <>
                      <span className="line-through text-muted-foreground/50">{change.oldValue}</span>
                      <span className="text-primary/60 text-xs">→</span>
                    </>
                  )}
                  <span className="font-medium">{change.newValue}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
