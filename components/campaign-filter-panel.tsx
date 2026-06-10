'use client';

import { Platform, CampaignStatus } from '@/lib/types';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Filter, X, Search } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { ActiveFilterBadge } from '@/components/active-filter-badge';

interface CampaignFilterPanelProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedPlatform: Platform | 'all';
  onPlatformChange: (value: Platform | 'all') => void;
  selectedStatus: CampaignStatus[];
  onStatusChange: (value: CampaignStatus[]) => void;
  totalCampaigns: number;
  filteredCampaigns: number;
  campaigns: { id: string; name: string }[];
  selectedCampaigns: string[];
  onCampaignChange: (value: string[]) => void;
}

const platforms: { value: Platform | 'all'; label: string }[] = [
  { value: 'all', label: 'All Platforms' },
  { value: 'google', label: 'Google' },
  { value: 'meta', label: 'Meta' },
];

const statuses: { value: CampaignStatus; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'ended', label: 'Ended' },
];

export function CampaignFilterPanel({
  searchQuery,
  onSearchChange,
  selectedPlatform,
  onPlatformChange,
  selectedStatus,
  onStatusChange,
  totalCampaigns,
  filteredCampaigns,
  campaigns,
  selectedCampaigns,
  onCampaignChange,
}: CampaignFilterPanelProps) {
  const hasActiveFilters = searchQuery !== '' || selectedPlatform !== 'all' || selectedStatus.length > 0 || selectedCampaigns.length > 0;

  const clearAllFilters = () => {
    onSearchChange('');
    onPlatformChange('all');
    onStatusChange([]);
    onCampaignChange([]);
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (searchQuery !== '') count++;
    if (selectedPlatform !== 'all') count++;
    if (selectedStatus.length > 0) count++;
    if (selectedCampaigns.length > 0) count++;
    return count;
  };

  const handleStatusToggle = (status: CampaignStatus) => {
    if (selectedStatus.includes(status)) {
      onStatusChange(selectedStatus.filter(s => s !== status));
    } else {
      onStatusChange([...selectedStatus, status]);
    }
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
          <PopoverContent className="w-80" align="start">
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
                <div className="space-y-2">
                  <Label htmlFor="search" className="text-label">Search</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="search"
                      placeholder="Search campaign name..."
                      value={searchQuery}
                      onChange={(e) => onSearchChange(e.target.value)}
                      className="pl-9 text-body"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-label">Campaign</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full justify-start text-body"
                      >
                        {selectedCampaigns.length === 0
                          ? 'Select campaigns'
                          : selectedCampaigns.length === 1
                          ? campaigns.find((c) => c.id === selectedCampaigns[0])?.name
                          : `${selectedCampaigns.length} campaigns selected`}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[280px] p-0" align="start">
                      <div className="p-3 max-h-[300px] overflow-y-auto">
                        {campaigns.map((campaign) => (
                          <div
                            key={campaign.id}
                            className="flex items-center gap-2 px-2 py-2 hover:bg-accent rounded-md cursor-pointer"
                            onClick={() => {
                              if (selectedCampaigns.includes(campaign.id)) {
                                onCampaignChange(selectedCampaigns.filter((id) => id !== campaign.id));
                              } else {
                                onCampaignChange([...selectedCampaigns, campaign.id]);
                              }
                            }}
                          >
                            <div className={`w-4 h-4 border rounded flex items-center justify-center flex-shrink-0 ${
                              selectedCampaigns.includes(campaign.id)
                                ? 'bg-primary border-primary'
                                : 'border-input'
                            }`}>
                              {selectedCampaigns.includes(campaign.id) && (
                                <svg className="w-3 h-3 text-primary-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                  <polyline points="20 6 9 17 4 12" />
                                </svg>
                              )}
                            </div>
                            <span className="text-body">{campaign.name}</span>
                          </div>
                        ))}
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="platform" className="text-label">Platform</Label>
                  <Select
                    value={selectedPlatform}
                    onValueChange={(value) => onPlatformChange(value as Platform | 'all')}
                  >
                    <SelectTrigger id="platform">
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

                <div className="space-y-2">
                  <Label className="text-label">Status</Label>
                  <div className="space-y-2">
                    {statuses.map((status) => (
                      <div key={status.value} className="flex items-center space-x-2">
                        <Checkbox
                          id={`status-${status.value}`}
                          checked={selectedStatus.includes(status.value)}
                          onCheckedChange={() => handleStatusToggle(status.value)}
                        />
                        <Label
                          htmlFor={`status-${status.value}`}
                          className="text-body cursor-pointer"
                        >
                          {status.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {hasActiveFilters && (
                <div className="pt-2 border-t">
                  <div className="flex flex-wrap gap-2">
                    {searchQuery && (
                      <ActiveFilterBadge
                        label="Search"
                        value={searchQuery}
                        onClear={() => onSearchChange('')}
                      />
                    )}
                    {selectedCampaigns.length > 0 && (
                      <ActiveFilterBadge
                        label={`Campaign${selectedCampaigns.length > 1 ? 's' : ''}`}
                        value={selectedCampaigns.length.toString()}
                        onClear={() => onCampaignChange([])}
                      />
                    )}
                    {selectedPlatform !== 'all' && (
                      <ActiveFilterBadge
                        label="Platform"
                        value={platforms.find(p => p.value === selectedPlatform)?.label}
                        onClear={() => onPlatformChange('all')}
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

      <div className="text-meta text-muted-foreground">
        {filteredCampaigns} of {totalCampaigns} campaigns
      </div>
    </div>
  );
}
