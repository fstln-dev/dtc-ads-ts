'use client';

import { Platform, CampaignStatus } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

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
    <div className="flex items-center justify-between">
      <div className="flex flex-wrap gap-2">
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

      <div className="flex flex-wrap gap-2">
        {statuses.map((status) => (
          <Button
            key={status.value}
            variant={selectedStatus === status.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => onStatusChange(status.value)}
          >
            {status.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
