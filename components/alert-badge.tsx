'use client';

import { AlertCircle } from 'lucide-react';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';

interface AlertBadgeProps {
  alerts: Array<{
    type: string;
    message: string;
    date: string;
  }>;
}

export function AlertBadge({ alerts }: AlertBadgeProps) {
  if (alerts.length === 0) return null;

  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <div className="relative cursor-pointer inline-flex">
          <AlertCircle className="h-4 w-4 text-red-500" />
          <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center font-bold">
            {alerts.length}
          </span>
        </div>
      </HoverCardTrigger>
      <HoverCardContent className="w-80" side="bottom">
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-red-600">
            Unresolved Alerts ({alerts.length})
          </h4>
          <div className="space-y-2">
            {alerts.map((alert, index) => (
              <div key={index} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-foreground">{alert.type}</span>
                  <span className="text-[10px] text-muted-foreground">{alert.date}</span>
                </div>
                <p className="text-xs text-muted-foreground">{alert.message}</p>
              </div>
            ))}
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}
