'use client';

import { AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface Alert {
  id: string;
  type: string;
  message: string;
  date: string;
  severity: 'high' | 'medium' | 'low';
}

interface AlertSectionProps {
  alerts: Alert[];
  onAlertClick?: (alert: Alert) => void;
}

const severityColors = {
  high: 'bg-red-500',
  medium: 'bg-yellow-500',
  low: 'bg-blue-500',
};

export function AlertSection({ alerts, onAlertClick }: AlertSectionProps) {
  if (alerts.length === 0) return null;

  return (
    <div className="border border-red-200 bg-red-50 rounded-lg p-3">
      <div className="flex items-start gap-3">
        <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-red-900">
              Alerts ({alerts.length})
            </span>
          </div>
          <div className="space-y-1.5">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-center gap-2 text-xs p-1.5 rounded"
              >
                <div className={`h-1.5 w-1.5 rounded-full ${severityColors[alert.severity]}`} />
                <span className="font-medium text-red-900">{alert.type}:</span>
                <span className="text-red-700 flex-1">{alert.message}</span>
                <span className="text-red-600 text-xs">{alert.date}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
