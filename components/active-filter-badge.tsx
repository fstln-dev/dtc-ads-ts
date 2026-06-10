'use client';

import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

interface ActiveFilterBadgeProps {
  label: string;
  value?: string;
  onClear: () => void;
}

export function ActiveFilterBadge({ label, value, onClear }: ActiveFilterBadgeProps) {
  return (
    <Badge variant="secondary" className="gap-1">
      {label}: {value}
      <button
        onClick={onClear}
        className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
      >
        <X className="h-3 w-3" />
      </button>
    </Badge>
  );
}
