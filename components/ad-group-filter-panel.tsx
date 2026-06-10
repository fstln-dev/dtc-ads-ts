'use client';

import { useState } from 'react';
import { AdGroup, Platform } from '@/lib/types';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Filter, X, Check } from 'lucide-react';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Checkbox } from '@/components/ui/checkbox';

interface AdGroupFilterPanelProps {
  selectedPlatform: Platform | 'all';
  onPlatformChange: (value: Platform | 'all') => void;
  selectedCampaign: string;
  onCampaignChange: (value: string) => void;
  selectedStatus: AdGroup['status'][];
  onStatusChange: (value: AdGroup['status'][]) => void;
  totalAdGroups: number;
  filteredAdGroups: number;
  campaigns: { id: string; name: string }[];
}

const platforms: { value: Platform | 'all'; label: string }[] = [
  { value: 'all', label: 'All Platforms' },
  { value: 'google', label: 'Google' },
  { value: 'meta', label: 'Meta' },
];

const statuses: { value: AdGroup['status']; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'removed', label: 'Removed' },
];

export function AdGroupFilterPanel({
  selectedPlatform,
  onPlatformChange,
  selectedCampaign,
  onCampaignChange,
  selectedStatus,
  onStatusChange,
  totalAdGroups,
  filteredAdGroups,
  campaigns,
}: AdGroupFilterPanelProps) {
  const [campaignSearchOpen, setCampaignSearchOpen] = useState(false);
  const [campaignSearchQuery, setCampaignSearchQuery] = useState('');

  const hasActiveFilters = selectedPlatform !== 'all' || selectedCampaign !== 'all' || selectedStatus.length > 0;

  const clearAllFilters = () => {
    onPlatformChange('all');
    onCampaignChange('all');
    onStatusChange([]);
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (selectedPlatform !== 'all') count++;
    if (selectedCampaign !== 'all') count++;
    if (selectedStatus.length > 0) count++;
    return count;
  };

  const handleStatusToggle = (status: AdGroup['status']) => {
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
                  <Label htmlFor="campaign" className="text-label">Campaign</Label>
                  <Popover open={campaignSearchOpen} onOpenChange={setCampaignSearchOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full justify-start"
                      >
                        {selectedCampaign === 'all'
                          ? 'Select campaign'
                          : campaigns.find((c) => c.id === selectedCampaign)?.name}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[280px] p-0" align="start">
                      <Command>
                        <CommandInput
                          placeholder="Search campaign..."
                          value={campaignSearchQuery}
                          onValueChange={setCampaignSearchQuery}
                        />
                        <CommandList>
                          <CommandEmpty>No campaign found.</CommandEmpty>
                          <CommandGroup>
                            <CommandItem
                              value="all"
                              onSelect={() => {
                                onCampaignChange('all');
                                setCampaignSearchOpen(false);
                                setCampaignSearchQuery('');
                              }}
                            >
                              <Check
                                className={`mr-2 h-4 w-4 ${
                                  selectedCampaign === 'all' ? 'opacity-100' : 'opacity-0'
                                }`}
                              />
                              All Campaigns
                            </CommandItem>
                            {campaigns
                              .filter((c) =>
                                c.name.toLowerCase().includes(campaignSearchQuery.toLowerCase())
                              )
                              .map((campaign) => (
                                <CommandItem
                                  key={campaign.id}
                                  value={campaign.id}
                                  onSelect={() => {
                                    onCampaignChange(campaign.id);
                                    setCampaignSearchOpen(false);
                                    setCampaignSearchQuery('');
                                  }}
                                >
                                  <Check
                                    className={`mr-2 h-4 w-4 ${
                                      selectedCampaign === campaign.id ? 'opacity-100' : 'opacity-0'
                                    }`}
                                  />
                                  {campaign.name}
                                </CommandItem>
                              ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label className="text-label">Status</Label>
                  <div className="space-y-2">
                    {statuses.map((status) => (
                      <div key={status.value} className="flex items-center space-x-2">
                        <Checkbox
                          id={`adgroup-status-${status.value}`}
                          checked={selectedStatus.includes(status.value)}
                          onCheckedChange={() => handleStatusToggle(status.value)}
                        />
                        <Label
                          htmlFor={`adgroup-status-${status.value}`}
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
                    {selectedPlatform !== 'all' && (
                      <Badge variant="secondary" className="gap-1">
                        Platform: {platforms.find(p => p.value === selectedPlatform)?.label}
                        <button
                          onClick={() => onPlatformChange('all')}
                          className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    )}
                    {selectedCampaign !== 'all' && (
                      <Badge variant="secondary" className="gap-1">
                        Campaign: {campaigns.find(c => c.id === selectedCampaign)?.name.substring(0, 20)}...
                        <button
                          onClick={() => onCampaignChange('all')}
                          className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    )}
                    {selectedStatus.length > 0 && (
                      <Badge variant="secondary" className="gap-1">
                        Status: {selectedStatus.map(s => statuses.find(st => st.value === s)?.label).join(', ')}
                        <button
                          onClick={() => onStatusChange([])}
                          className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    )}
                  </div>
                </div>
              )}
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <div className="text-meta text-muted-foreground">
        {filteredAdGroups} of {totalAdGroups} ad groups
      </div>
    </div>
  );
}
