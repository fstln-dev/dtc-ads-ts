'use client';

import { PlatformOperation } from '@/lib/types-operations';
import { getOperationTimestamp, getOperationUserEmail, getOperationUserName, getOperationResourceName } from '@/lib/operation-helpers';
import { Badge } from '@/components/ui/badge';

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

  // Format time
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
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
                .map((operation, idx) => (
                  <div key={operation.id} className="relative pl-8">
                    {/* Time node */}
                    <div className="absolute left-[3px] top-2 w-2.5 h-2.5 rounded-full bg-background border-2 border-primary shadow-sm" />

                    {/* Operation card */}
                    <div className="bg-card rounded-lg border p-3 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-muted-foreground">
                            {formatTime(getOperationTimestamp(operation))}
                          </span>
                          {getOperationBadge(operation)}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="text-sm">
                          <span className="text-muted-foreground">by </span>
                          <span className="font-medium">{getOperationUserName(operation) || getOperationUserEmail(operation)}</span>
                        </div>
                        {getOperationResourceName(operation) && (
                          <div className="text-sm">
                            <span className="text-muted-foreground">Resource: </span>
                            <span>{getOperationResourceName(operation)}</span>
                          </div>
                        )}
                        {getOperationDetails(operation)}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// Helper to get operation badge
function getOperationBadge(operation: PlatformOperation) {
  if (operation.platform === 'google') {
    const op = operation as any;
    const variant = op.resource_change_operation === 'CREATE' ? 'default' : op.resource_change_operation === 'DELETE' ? 'destructive' : 'secondary';
    return (
      <Badge variant={variant} className="text-xs">
        {op.resource_change_operation}
      </Badge>
    );
  } else {
    const op = operation as any;
    const type = op.event_type || '';
    const variant = type.includes('create') ? 'default' : type.includes('delete') ? 'destructive' : 'secondary';
    return (
      <Badge variant={variant} className="text-xs">
        {op.category}
      </Badge>
    );
  }
}

// Helper to get operation details
function getOperationDetails(operation: PlatformOperation) {
  if (operation.platform === 'google') {
    const op = operation as any;
    return (
      <div className="text-xs text-muted-foreground space-y-0.5">
        <div>Resource Type: {op.change_resource_type}</div>
        {op.changed_fields?.paths && op.changed_fields.paths.length > 0 && (
          <div className="space-y-0.5">
            <div>Changed Fields:</div>
            {op.changed_fields.paths.map((path: string, idx: number) => (
              <div key={idx} className="pl-2">• {path}</div>
            ))}
          </div>
        )}
      </div>
    );
  } else {
    const op = operation as any;
    return (
      <div className="text-xs text-muted-foreground space-y-0.5">
        <div>Event Type: {op.event_type}</div>
        {op.extra_info && typeof op.extra_info === 'object' && Object.keys(op.extra_info).length > 0 && (
          <div className="space-y-0.5">
            <div>Details:</div>
            {Object.entries(op.extra_info).map(([key, value]) => (
              <div key={key} className="pl-2">• {key}: {String(value)}</div>
            ))}
          </div>
        )}
      </div>
    );
  }
}
