'use client';

import { PlatformOperation } from '@/lib/types-operations';
import { UnifiedOperationItem } from '@/components/unified-operation-item';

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

  return (
    <div className="space-y-4">
      {operations.map((operation) => (
        <UnifiedOperationItem key={operation.id} operation={operation} />
      ))}
    </div>
  );
}
