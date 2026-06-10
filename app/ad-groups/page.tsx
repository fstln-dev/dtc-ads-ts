'use client';

import { useState, useMemo } from 'react';
import { mockAdGroups, mockCampaigns } from '@/lib/mock-data';
import { AdGroup, Platform } from '@/lib/types';
import { AdGroupTable } from '@/components/ad-group-table';
import { AdGroupFilterPanel } from '@/components/ad-group-filter-panel';
import { Separator } from "@/components/ui/separator"

export default function AdGroupsPage() {
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | 'all'>('all');
  const [selectedCampaigns, setSelectedCampaigns] = useState<string[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<AdGroup['status'][]>([]);

  const filteredAdGroups = useMemo(() => {
    return mockAdGroups.filter((adGroup) => {
      // Get campaign for this ad group
      const campaign = mockCampaigns.find(c => c.id === adGroup.campaignId);

      const platformMatch = selectedPlatform === 'all' || (campaign && campaign.platform === selectedPlatform);
      const campaignMatch = selectedCampaigns.length === 0 || selectedCampaigns.includes(adGroup.campaignId);
      const statusMatch = selectedStatus.length === 0 || selectedStatus.includes(adGroup.status);
      return platformMatch && campaignMatch && statusMatch;
    });
  }, [selectedPlatform, selectedCampaigns, selectedStatus]);

  // Get unique campaigns for filter
  const uniqueCampaigns = useMemo(() => {
    const campaigns = Array.from(new Set(mockAdGroups.map(ag => ag.campaignId)))
      .map(id => mockCampaigns.find(c => c.id === id))
      .filter(Boolean);
    return campaigns.sort((a, b) => a!.name.localeCompare(b!.name));
  }, []);

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-page-title">Ad Groups</h2>
          <p className="text-page-subtitle text-muted-foreground">
            Manage and monitor your advertising ad groups
          </p>
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        <AdGroupFilterPanel
          selectedPlatform={selectedPlatform}
          onPlatformChange={setSelectedPlatform}
          selectedCampaigns={selectedCampaigns}
          onCampaignChange={setSelectedCampaigns}
          selectedStatus={selectedStatus}
          onStatusChange={setSelectedStatus}
          totalAdGroups={mockAdGroups.length}
          filteredAdGroups={filteredAdGroups.length}
          campaigns={uniqueCampaigns.map(c => ({ id: c!.id, name: c!.name }))}
        />
        <AdGroupTable adGroups={filteredAdGroups} />
      </div>
    </div>
  );
}
