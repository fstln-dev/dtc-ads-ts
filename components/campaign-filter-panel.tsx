'use client';

import { Platform, CampaignStatus } from '@/lib/types';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Filter } from 'lucide-react';
import { ActiveFilterBadge } from '@/components/active-filter-badge';
import { CampaignMultiSelect } from '@/components/campaign-multi-select';
import { StatusMultiSelect } from '@/components/status-multi-select';
import { CountryMultiSelect } from '@/components/country-multi-select';

interface CampaignFilterPanelProps {
  selectedPlatform: Platform | 'all';
  onPlatformChange: (value: Platform | 'all') => void;
  selectedStatus: string[];
  onStatusChange: (value: string[]) => void;
  totalCampaigns: number;
  filteredCampaigns: number;
  campaigns: { id: string; name: string }[];
  selectedCampaigns: string[];
  onCampaignChange: (value: string[]) => void;
  selectedLocations: string[];
  onLocationChange: (value: string[]) => void;
  locationOptions: { id: string; name: string }[];
}

const platforms: { value: Platform | 'all'; label: string }[] = [
  { value: 'all', label: 'All Platforms' },
  { value: 'google', label: 'Google' },
  { value: 'meta', label: 'Meta' },
];

const statuses: { value: string; label: string; platform?: 'google' | 'meta' }[] = [
  // Google Ads statuses
  { value: 'enabled', label: 'Enabled', platform: 'google' },
  { value: 'paused', label: 'Paused', platform: 'google' },
  { value: 'removed', label: 'Removed', platform: 'google' },
  // Meta Ads statuses
  { value: 'active', label: 'Active', platform: 'meta' },
  { value: 'paused', label: 'Paused', platform: 'meta' },
  { value: 'archived', label: 'Archived', platform: 'meta' },
];

export function CampaignFilterPanel({
  selectedPlatform,
  onPlatformChange,
  selectedStatus,
  onStatusChange,
  totalCampaigns,
  filteredCampaigns,
  campaigns,
  selectedCampaigns,
  onCampaignChange,
  selectedLocations,
  onLocationChange,
  locationOptions,
}: CampaignFilterPanelProps) {
  const hasActiveFilters = selectedPlatform !== 'all' || selectedStatus.length > 0 || selectedCampaigns.length > 0 || selectedLocations.length > 0;

  const clearAllFilters = () => {
    onPlatformChange('all');
    onStatusChange([]);
    onCampaignChange([]);
    onLocationChange([]);
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (selectedPlatform !== 'all') count++;
    if (selectedStatus.length > 0) count++;
    if (selectedCampaigns.length > 0) count++;
    if (selectedLocations.length > 0) count++;
    return count;
  };

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <Filter className="h-4 w-4" />
              Filters
              {hasActiveFilters && (
                <Badge variant="secondary" className="ml-1">
                  {getActiveFilterCount()}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-96" align="start">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-section-title">Filters</h3>
                {hasActiveFilters && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearAllFilters}
                    className="h-8 text-label"
                  >
                    Clear all
                  </Button>
                )}
              </div>

              <div className="space-y-3">
                {/* Platform Filter */}
                <div>
                  <Label className="text-label mb-2">Platform</Label>
                  <div className="flex flex-col gap-1.5">
                    {platforms.map((platform) => (
                      <button
                        key={platform.value}
                        onClick={() => onPlatformChange(platform.value)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-md text-left text-sm transition-colors ${
                          selectedPlatform === platform.value
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted hover:bg-muted/80'
                        }`}
                      >
                        {platform.label}
                      </button>
                    ))}
                  </div>
                </div>

                <CampaignMultiSelect
                  selectedCampaigns={selectedCampaigns}
                  onCampaignChange={onCampaignChange}
                  campaigns={campaigns}
                />

                <CountryMultiSelect
                  selectedCountries={selectedLocations}
                  onCountryChange={onLocationChange}
                  countryOptions={locationOptions}
                  label="Location"
                />

                <StatusMultiSelect
                  selectedStatuses={selectedStatus}
                  onStatusChange={onStatusChange}
                  statusOptions={statuses}
                  selectedPlatform={selectedPlatform}
                />
              </div>

              {hasActiveFilters && (
                <div className="pt-2 border-t">
                  <div className="flex flex-wrap gap-2">
                    {selectedPlatform !== 'all' && (
                      <ActiveFilterBadge
                        label="Platform"
                        value={platforms.find(p => p.value === selectedPlatform)?.label || ''}
                        onClear={() => onPlatformChange('all')}
                      />
                    )}
                    {selectedCampaigns.length > 0 && (
                      <ActiveFilterBadge
                        label={`Campaign${selectedCampaigns.length > 1 ? 's' : ''}`}
                        value={selectedCampaigns.length.toString()}
                        onClear={() => onCampaignChange([])}
                      />
                    )}
                    {selectedLocations.length > 0 && (
                      <ActiveFilterBadge
                        label={`Location${selectedLocations.length > 1 ? 's' : ''}`}
                        value={selectedLocations.length.toString()}
                        onClear={() => onLocationChange([])}
                      />
                    )}
                    {selectedStatus.length > 0 && (
                      <ActiveFilterBadge
                        label="Status"
                        value={selectedStatus.map(s => statuses.find(st => st.value === s)?.label).join(', ')}
                        onClear={() => onStatusChange([])}
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
