'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

interface Alert {
  id: string;
  type: string;
  message: string;
  date: string;
  detectedAt: string;
  severity: 'high' | 'medium' | 'low';
  status: 'pending' | 'resolved';
}

interface AlertFeedbackDialogProps {
  alert: Alert | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (alertId: string, feedback: 'valid' | 'false_positive' | 'ignored') => void;
}

export function AlertFeedbackDialog({
  alert,
  open,
  onOpenChange,
  onSubmit,
}: AlertFeedbackDialogProps) {
  const [feedback, setFeedback] = useState<'valid' | 'false_positive' | 'ignored'>('valid');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!alert) return null;

  const severityColors = {
    high: 'bg-red-500',
    medium: 'bg-yellow-500',
    low: 'bg-blue-500',
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    onSubmit(alert.id, feedback);
    setIsSubmitting(false);
    onOpenChange(false);
    setFeedback('valid');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-lg">Alert Feedback</DialogTitle>
          <DialogDescription className="text-xs">
            Help us improve alert accuracy by providing feedback
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Alert Summary */}
          <div className={`p-3 rounded-lg border ${
            alert.status === 'pending'
              ? 'bg-red-50 border-red-200'
              : 'bg-gray-50 border-gray-200'
          }`}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-medium">{alert.type}</span>
              {alert.status === 'pending' && (
                <Badge className="text-xs px-1.5 py-0 h-4 bg-red-100 text-red-800 ml-auto">
                  Pending
                </Badge>
              )}
            </div>
            <p className="text-xs text-gray-700">{alert.message}</p>
            <div className="mt-2 text-[10px] text-gray-500">
              Detected: {alert.detectedAt}
            </div>
          </div>

          {/* Feedback Options */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Was this alert helpful?</Label>
            <RadioGroup value={feedback} onValueChange={(value) => setFeedback(value as typeof feedback)}>
              <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-accent cursor-pointer">
                <RadioGroupItem value="valid" id="valid" />
                <Label htmlFor="valid" className="flex-1 cursor-pointer">
                  <div className="font-medium text-sm">Valid Alert</div>
                  <div className="text-xs text-muted-foreground">
                    This alert correctly identified an issue that needed attention
                  </div>
                </Label>
              </div>

              <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-accent cursor-pointer">
                <RadioGroupItem value="false_positive" id="false_positive" />
                <Label htmlFor="false_positive" className="flex-1 cursor-pointer">
                  <div className="font-medium text-sm">False Positive</div>
                  <div className="text-xs text-muted-foreground">
                    This alert was not accurate or relevant
                  </div>
                </Label>
              </div>

              <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-accent cursor-pointer">
                <RadioGroupItem value="ignored" id="ignored" />
                <Label htmlFor="ignored" className="flex-1 cursor-pointer">
                  <div className="font-medium text-sm">Ignored</div>
                  <div className="text-xs text-muted-foreground">
                    I'm aware of this but chose not to take action
                  </div>
                </Label>
              </div>
            </RadioGroup>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
