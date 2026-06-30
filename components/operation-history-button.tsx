'use client';

import { Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface OperationHistoryButtonProps {
  onClick: () => void;
}

export function OperationHistoryButton({
  onClick,
}: OperationHistoryButtonProps) {
  return (
    <Button variant="outline" onClick={onClick} className="gap-2">
      <Clock className="h-4 w-4" />
      Operation History
    </Button>
  );
}
