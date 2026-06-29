'use client';

import { MetaOperation } from '@/lib/types-operations';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

interface MetaOperationItemProps {
  operation: MetaOperation;
}

export function MetaOperationItem({ operation }: MetaOperationItemProps) {
  const getCategoryVariant = (category: string) => {
    switch (category) {
      case 'CAMPAIGN': return 'default';
      case 'AD_SET': return 'secondary';
      case 'AD': return 'outline';
      default: return 'outline';
    }
  };

  const formatEventTime = (timestamp: string) => {
    return timestamp.replace('T', ' ').replace(/\+\d{4}$/, '');
  };

  return (
    <Card className="p-4 space-y-3">
      <div className="flex justify-between items-start gap-2">
        <Badge variant={getCategoryVariant(operation.category)} className="text-xs">
          {operation.category}
        </Badge>
        <span className="text-sm text-muted-foreground">{operation.event_type}</span>
      </div>

      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">{formatEventTime(operation.event_time)}</span>
        <span className="text-muted-foreground">{operation.actor_name}</span>
      </div>

      <div className="text-sm">
        <span className="text-muted-foreground">Actor ID: </span>
        <span>{operation.actor_id}</span>
      </div>

      {operation.extra_info && typeof operation.extra_info === 'object' && Object.keys(operation.extra_info).length > 0 && (
        <div className="space-y-1">
          <div className="text-sm font-medium">Extra Info:</div>
          {Object.entries(operation.extra_info).map(([key, value]) => (
            <div key={key} className="text-sm pl-4 text-muted-foreground">
              • {key}: {String(value)}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
