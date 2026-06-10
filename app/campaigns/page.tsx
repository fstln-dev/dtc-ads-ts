'use client';

import { useState, useMemo } from 'react';
import { mockCampaigns } from '@/lib/mock-data';
import { Campaign, Platform, CampaignStatus } from '@/lib/types';
import { CampaignTable } from '@/components/campaign-table';
import { CampaignFilterPanel } from '@/components/campaign-filter-panel';
import { Separator } from "@/components/ui/separator"

export default function CampaignsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | 'all'>('all');
  const [selectedStatus, setSelectedStatus] = useState<CampaignStatus[]>([]);
  const [selectedCampaigns, setSelectedCampaigns] = useState<string[]>([]);

  const filteredCampaigns = useMemo(() => {
    return mockCampaigns.filter((campaign) => {
      const searchMatch = searchQuery === '' || campaign.name.toLowerCase().includes(searchQuery.toLowerCase());
      const platformMatch = selectedPlatform === 'all' || campaign.platform === selectedPlatform;
      const statusMatch = selectedStatus.length === 0 || selectedStatus.includes(campaign.status);
      const campaignMatch = selectedCampaigns.length === 0 || selectedCampaigns.includes(campaign.id);
      return searchMatch && platformMatch && statusMatch && campaignMatch;
    });
  }, [searchQuery, selectedPlatform, selectedStatus, selectedCampaigns]);

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-page-title">Campaigns</h2>
          <p className="text-page-subtitle text-muted-foreground">
            Manage and monitor your Google and Meta advertising campaigns
          </p>
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        <CampaignFilterPanel
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedPlatform={selectedPlatform}
          onPlatformChange={setSelectedPlatform}
          selectedStatus={selectedStatus}
          onStatusChange={setSelectedStatus}
          totalCampaigns={mockCampaigns.length}
          filteredCampaigns={filteredCampaigns.length}
          campaigns={mockCampaigns.map(c => ({ id: c.id, name: c.name }))}
          selectedCampaigns={selectedCampaigns}
          onCampaignChange={setSelectedCampaigns}
        />
        <CampaignTable campaigns={filteredCampaigns} />
      </div>
    </div>
  );
}
