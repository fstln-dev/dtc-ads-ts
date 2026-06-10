'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';

interface CampaignMultiSelectProps {
  selectedCampaigns: string[];
  onCampaignChange: (value: string[]) => void;
  campaigns: { id: string; name: string }[];
  label?: string;
  placeholder?: string;
}

export function CampaignMultiSelect({
  selectedCampaigns,
  onCampaignChange,
  campaigns,
  label = 'Campaign',
  placeholder = 'Select campaigns',
}: CampaignMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSelect = (campaignId: string) => {
    if (selectedCampaigns.includes(campaignId)) {
      onCampaignChange(selectedCampaigns.filter((id) => id !== campaignId));
    } else {
      onCampaignChange([...selectedCampaigns, campaignId]);
    }
  };

  return (
    <div className="space-y-2">
      <Label className="text-label">{label}</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-start text-body"
          >
            {selectedCampaigns.length === 0
              ? placeholder
              : selectedCampaigns.length === 1
              ? campaigns.find((c) => c.id === selectedCampaigns[0])?.name
              : `${selectedCampaigns.length} campaigns selected`}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[280px] p-0" align="start">
          <Command>
            <CommandInput
              placeholder="Search campaign..."
              value={searchQuery}
              onValueChange={setSearchQuery}
              className="text-body"
            />
            <CommandList>
              <CommandEmpty>No campaign found.</CommandEmpty>
              <CommandGroup>
                {campaigns
                  .filter((c) =>
                    c.name.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map((campaign) => (
                    <CommandItem
                      key={campaign.id}
                      value={campaign.id}
                      onSelect={() => handleSelect(campaign.id)}
                    >
                      <div className="flex items-center gap-2 w-full">
                        <div className={`w-4 h-4 border rounded flex items-center justify-center ${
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
                        <span className="text-body flex-1">{campaign.name}</span>
                      </div>
                    </CommandItem>
                  ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
