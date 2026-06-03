'use client';

import { Platform, CampaignStatus } from '@/lib/types';
import { Button } from '@/components/ui/button';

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

const statuses: { value: CampaignStatus | 'all'; label: string; color: string }[] = [
  { value: 'all', label: 'All Status', color: 'default' },
  { value: 'active', label: 'Active', color: 'bg-green-100 text-green-800 hover:bg-green-200' },
  { value: 'paused', label: 'Paused', color: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200' },
  { value: 'ended', label: 'Ended', color: 'bg-gray-100 text-gray-800 hover:bg-gray-200' },
];

export function CampaignFilters({
  selectedPlatform,
  selectedStatus,
  onPlatformChange,
  onStatusChange,
}: CampaignFiltersProps) {
  return (
    <div className="flex flex-wrap gap-4">
      <div className="flex gap-2">
        <span className="text-sm font-medium text-gray-700 self-center">Platform:</span>
        {platforms.map((platform) => (
          <Button
            key={platform.value}
            variant={selectedPlatform === platform.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => onPlatformChange(platform.value)}
          >
            {platform.label}
          </Button>
        ))}
      </div>

      <div className="flex gap-2">
        <span className="text-sm font-medium text-gray-700 self-center">Status:</span>
        {statuses.map((status) => (
          <Button
            key={status.value}
            variant={selectedStatus === status.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => onStatusChange(status.value)}
            className={selectedStatus === status.value && status.value !== 'all' ? status.color : ''}
          >
            {status.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
