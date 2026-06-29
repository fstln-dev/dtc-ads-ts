'use client';

import { PlatformOperation } from '@/lib/types-operations';
import { GoogleOperationItem } from '@/components/google-operation-item';
import { MetaOperationItem } from '@/components/meta-operation-item';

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
        <div key={operation.id}>
          {operation.platform === 'google' ? (
            <GoogleOperationItem operation={operation} />
          ) : (
            <MetaOperationItem operation={operation} />
          )}
        </div>
      ))}
    </div>
  );
}
