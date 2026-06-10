'use client';

import { Platform, CampaignStatus } from '@/lib/types';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

interface CampaignFiltersProps {
  selectedPlatform: Platform | 'all';
  selectedStatus: CampaignStatus | 'all';
  onPlatformChange: (platform: Platform | 'all') => void;
  onStatusChange: (status: CampaignStatus | 'all') => void;
}

const platforms: { value: Platform | 'all'; label: string }[] = [
  { value: 'all', label: 'All Platforms' },
  { value: 'google', label: 'Google' },
  { value: 'meta', label: 'Meta' },
];

const statuses: { value: CampaignStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All Status' },
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'ended', label: 'Ended' },
];

export function CampaignFilters({
  selectedPlatform,
  selectedStatus,
  onPlatformChange,
  onStatusChange,
}: CampaignFiltersProps) {
  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2">
        <Label htmlFor="platform-select" className="text-sm font-medium">
          Platform
        </Label>
        <Select
          value={selectedPlatform}
          onValueChange={(value) => onPlatformChange(value as Platform | 'all')}
        >
          <SelectTrigger id="platform-select" className="w-[180px]">
            <SelectValue placeholder="Select platform" />
          </SelectTrigger>
          <SelectContent>
            {platforms.map((platform) => (
              <SelectItem key={platform.value} value={platform.value}>
                {platform.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <Label htmlFor="status-select" className="text-sm font-medium">
          Status
        </Label>
        <Select
          value={selectedStatus}
          onValueChange={(value) => onStatusChange(value as CampaignStatus | 'all')}
        >
          <SelectTrigger id="status-select" className="w-[180px]">
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            {statuses.map((status) => (
              <SelectItem key={status.value} value={status.value}>
                {status.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
