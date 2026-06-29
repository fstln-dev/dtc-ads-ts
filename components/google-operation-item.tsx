'use client';

import { GoogleOperation } from '@/lib/types-operations';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

interface GoogleOperationItemProps {
  operation: GoogleOperation;
}

export function GoogleOperationItem({ operation }: GoogleOperationItemProps) {
  const getOperationVariant = (op: string) => {
    switch (op) {
      case 'CREATE': return 'default';
      case 'DELETE': return 'destructive';
      default: return 'secondary';
    }
  };

  const getClientVariant = (client: string) => {
    return client === 'GOOGLE_ADS_API' ? 'outline' : 'default';
  };

  return (
    <Card className="p-4 space-y-3">
      {/* Header */}
      <div className="flex justify-between items-start gap-2">
        <div className="flex gap-2 flex-wrap">
          <Badge variant={getOperationVariant(operation.resource_change_operation)}>
            {operation.resource_change_operation}
          </Badge>
          <Badge variant="outline" className="text-xs">
            {operation.change_resource_type}
          </Badge>
        </div>
        <Badge variant={getClientVariant(operation.client_type)} className="text-xs">
          {operation.client_type === 'GOOGLE_ADS_API' ? 'API' : 'Manual'}
        </Badge>
      </div>

      {/* Time & User */}
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">{operation.change_date_time}</span>
        <span className="text-muted-foreground">{operation.user_email}</span>
      </div>

      {/* Resource Name */}
      {operation.display_name && (
        <div className="text-sm">
          <span className="text-muted-foreground">Resource: </span>
          <span className="font-medium">{operation.display_name}</span>
        </div>
      )}

      {/* Changed Fields */}
      <div className="space-y-1">
        <div className="text-sm font-medium">Changed Fields:</div>
        {operation.changed_fields.paths.map((path, idx) => (
          <div key={idx} className="text-sm pl-4 text-muted-foreground">
            • {path}
          </div>
        ))}
      </div>
    </Card>
  );
}
