'use client';

import { PlatformOperation } from '@/lib/types-operations';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { getOperationTimestamp, getOperationUserEmail, getOperationUserName, getOperationResourceName } from '@/lib/operation-helpers';

interface UnifiedOperationItemProps {
  operation: PlatformOperation;
}

export function UnifiedOperationItem({ operation }: UnifiedOperationItemProps) {
  const timestamp = getOperationTimestamp(operation);
  const userEmail = getOperationUserEmail(operation);
  const userName = getOperationUserName(operation);
  const resourceName = getOperationResourceName(operation);

  // Format timestamp for display
  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Get operation type badge
  const getOperationBadge = () => {
    if (operation.platform === 'google') {
      const op = operation as any;
      return (
        <Badge variant={op.resource_change_operation === 'CREATE' ? 'default' : op.resource_change_operation === 'DELETE' ? 'destructive' : 'secondary'}>
          {op.resource_change_operation}
        </Badge>
      );
    } else {
      const op = operation as any;
      const type = op.event_type || '';
      const variant = type.includes('create') ? 'default' : type.includes('delete') ? 'destructive' : 'secondary';
      return (
        <Badge variant={variant}>
          {op.category}
        </Badge>
      );
    }
  };

  // Get platform badge
  const platformBadge = operation.platform === 'google' ? 'Google Ads' : 'Meta Ads';

  // Get operation details
  const getOperationDetails = () => {
    if (operation.platform === 'google') {
      const op = operation as any;
      return (
        <div className="space-y-1">
          <div className="text-xs text-muted-foreground">Resource Type</div>
          <div className="text-sm">{op.change_resource_type}</div>
          {op.changed_fields?.paths && op.changed_fields.paths.length > 0 && (
            <>
              <div className="text-xs text-muted-foreground mt-2">Changed Fields</div>
              {op.changed_fields.paths.map((path: string, idx: number) => (
                <div key={idx} className="text-sm pl-2 text-muted-foreground">
                  • {path}
                </div>
              ))}
            </>
          )}
        </div>
      );
    } else {
      const op = operation as any;
      return (
        <div className="space-y-1">
          <div className="text-xs text-muted-foreground">Event Type</div>
          <div className="text-sm">{op.event_type}</div>
          {op.extra_info && typeof op.extra_info === 'object' && Object.keys(op.extra_info).length > 0 && (
            <>
              <div className="text-xs text-muted-foreground mt-2">Details</div>
              {Object.entries(op.extra_info).map(([key, value]) => (
                <div key={key} className="text-sm pl-2 text-muted-foreground">
                  • {key}: {String(value)}
                </div>
              ))}
            </>
          )}
        </div>
      );
    }
  };

  return (
    <Card className="p-4 space-y-3">
      {/* Header with operation type and platform */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {getOperationBadge()}
          <Badge variant="outline" className="text-xs">
            {platformBadge}
          </Badge>
        </div>
        <div className="text-xs text-muted-foreground">
          {formatDate(timestamp)}
        </div>
      </div>

      {/* User info */}
      <div className="text-sm text-muted-foreground">
        by {userName || userEmail}
      </div>

      {/* Resource name */}
      {resourceName && (
        <div className="text-sm">
          <span className="text-muted-foreground">Resource: </span>
          <span className="font-medium">{resourceName}</span>
        </div>
      )}

      {/* Operation details */}
      {getOperationDetails()}
    </Card>
  );
}
