'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Check, ChevronDown } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

interface StatusOption {
  value: string;
  label: string;
  platform?: 'google' | 'meta';
}

interface StatusMultiSelectProps {
  selectedStatuses: string[];
  onStatusChange: (value: string[]) => void;
  statusOptions: StatusOption[];
  label?: string;
  placeholder?: string;
  selectedPlatform?: 'google' | 'meta' | 'all';
}

export function StatusMultiSelect({
  selectedStatuses,
  onStatusChange,
  statusOptions,
  label = 'Status',
  placeholder = 'Select statuses',
  selectedPlatform = 'all',
}: StatusMultiSelectProps) {
  const [open, setOpen] = useState(false);

  const handleToggle = (value: string) => {
    if (selectedStatuses.includes(value)) {
      onStatusChange(selectedStatuses.filter((s) => s !== value));
    } else {
      onStatusChange([...selectedStatuses, value]);
    }
  };

  const getDisplayText = () => {
    if (selectedStatuses.length === 0) {
      return placeholder;
    }
    if (selectedStatuses.length === 1) {
      return statusOptions.find((s) => s.value === selectedStatuses[0])?.label || placeholder;
    }
    return `${selectedStatuses.length} statuses selected`;
  };

  // Group statuses by platform - always show all platforms
  const googleStatuses = statusOptions.filter(s => s.platform === 'google');
  const metaStatuses = statusOptions.filter(s => s.platform === 'meta');

  // Always show both platforms (independent of platform filter)
  const shouldShowGoogle = googleStatuses.length > 0;
  const shouldShowMeta = metaStatuses.length > 0;

  return (
    <div className="space-y-2">
      <Label className="text-label">{label}</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="w-full justify-between text-body h-9 px-3 py-2"
          >
            <span className="truncate">{getDisplayText()}</span>
            <ChevronDown className="h-4 w-4 opacity-50 ml-2" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[200px] p-0" align="start">
          <div className="max-h-[300px] overflow-y-auto">
            {/* Google Ads Section */}
            {shouldShowGoogle && googleStatuses.length > 0 && (
              <div className="p-2">
                <div className="text-xs font-semibold text-muted-foreground mb-2 px-1">
                  Google Ads
                </div>
                <div className="space-y-0.5">
                  {googleStatuses.map((option) => (
                    <div
                      key={option.value}
                      className="flex items-center gap-2 px-2 py-1.5 hover:bg-accent rounded-md cursor-pointer"
                      onClick={() => handleToggle(option.value)}
                    >
                      <div className={`w-4 h-4 border rounded flex items-center justify-center flex-shrink-0 ${
                        selectedStatuses.includes(option.value)
                          ? 'bg-primary border-primary'
                          : 'border-input'
                      }`}>
                        {selectedStatuses.includes(option.value) && (
                          <Check className="w-3 h-3 text-primary-foreground" strokeWidth={3} />
                        )}
                      </div>
                      <span className="text-body flex-1">{option.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Meta Ads Section */}
            {shouldShowMeta && metaStatuses.length > 0 && (
              <div className={`p-2 ${shouldShowGoogle ? 'border-t mt-2' : ''}`}>
                <div className="text-xs font-semibold text-muted-foreground mb-2 px-1">
                  Meta Ads
                </div>
                <div className="space-y-0.5">
                  {metaStatuses.map((option) => (
                    <div
                      key={option.value}
                      className="flex items-center gap-2 px-2 py-1.5 hover:bg-accent rounded-md cursor-pointer"
                      onClick={() => handleToggle(option.value)}
                    >
                      <div className={`w-4 h-4 border rounded flex items-center justify-center flex-shrink-0 ${
                        selectedStatuses.includes(option.value)
                          ? 'bg-primary border-primary'
                          : 'border-input'
                      }`}>
                        {selectedStatuses.includes(option.value) && (
                          <Check className="w-3 h-3 text-primary-foreground" strokeWidth={3} />
                        )}
                      </div>
                      <span className="text-body flex-1">{option.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
