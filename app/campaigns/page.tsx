'use client';

import { useState, useMemo } from 'react';
import { mockCampaigns } from '@/lib/mock-data';
import { Campaign, Platform, CampaignStatus } from '@/lib/types';
import { CampaignFilters } from '@/components/campaign-filters';
import { CampaignTable } from '@/components/campaign-table';

export default function CampaignsPage() {
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | 'all'>('all');
  const [selectedStatus, setSelectedStatus] = useState<CampaignStatus | 'all'>('all');

  const filteredCampaigns = useMemo(() => {
    return mockCampaigns.filter((campaign) => {
      const platformMatch = selectedPlatform === 'all' || campaign.platform === selectedPlatform;
      const statusMatch = selectedStatus === 'all' || campaign.status === selectedStatus;
      return platformMatch && statusMatch;
    });
  }, [selectedPlatform, selectedStatus]);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Campaigns</h1>
        <p className="mt-2 text-sm text-gray-600">
          Manage and monitor your Google and Meta advertising campaigns
        </p>
      </div>

      <div className="mb-6">
        <CampaignFilters
          selectedPlatform={selectedPlatform}
          selectedStatus={selectedStatus}
          onPlatformChange={setSelectedPlatform}
          onStatusChange={setSelectedStatus}
        />
      </div>

      <div className="mb-4 text-sm text-gray-600">
        Showing {filteredCampaigns.length} of {mockCampaigns.length} campaigns
      </div>

      <CampaignTable campaigns={filteredCampaigns} />
    </div>
  );
}
