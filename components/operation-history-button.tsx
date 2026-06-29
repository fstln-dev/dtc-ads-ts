'use client';

import { Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface OperationHistoryButtonProps {
  onClick: () => void;
  hasRecentOperations?: boolean;
  recentCount?: number;
}

export function OperationHistoryButton({
  onClick,
  hasRecentOperations = false,
  recentCount = 0,
}: OperationHistoryButtonProps) {
  return (
    <Button variant="outline" onClick={onClick} className="gap-2">
      <Clock className="h-4 w-4" />
      Operation History
      {hasRecentOperations && recentCount > 0 && (
        <Badge variant="default" className="ml-1">
          {recentCount}
        </Badge>
      )}
    </Button>
  );
}
