'use client';

import { useState, useMemo } from 'react';
import { mockAds, mockCampaigns } from '@/lib/mock-data';
import { Ad } from '@/lib/types';
import { AdTable } from '@/components/ad-table';
import { AdFilterPanel } from '@/components/ad-filter-panel';
import { Separator } from "@/components/ui/separator"

export default function AdsPage() {
  const [selectedCampaigns, setSelectedCampaigns] = useState<string[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<Ad['status'][]>([]);
  const [selectedApproval, setSelectedApproval] = useState<'all' | Ad['approvalStatus']>('all');

  const filteredAds = useMemo(() => {
    return mockAds.filter((ad) => {
      const campaignMatch = selectedCampaigns.length === 0 || selectedCampaigns.includes(ad.campaignId);
      const statusMatch = selectedStatus.length === 0 || selectedStatus.includes(ad.status);
      const approvalMatch = selectedApproval === 'all' || ad.approvalStatus === selectedApproval;
      return campaignMatch && statusMatch && approvalMatch;
    });
  }, [selectedCampaigns, selectedStatus, selectedApproval]);

  // Get unique campaigns for filter
  const uniqueCampaigns = useMemo(() => {
    const campaigns = Array.from(new Set(mockAds.map(ad => ad.campaignId)))
      .map(id => mockCampaigns.find(c => c.id === id))
      .filter(Boolean);
    return campaigns.sort((a, b) => a!.name.localeCompare(b!.name));
  }, []);

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-page-title">Ads</h2>
          <p className="text-page-subtitle text-muted-foreground">
            Manage and monitor your advertising ads
          </p>
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        <AdFilterPanel
          selectedCampaigns={selectedCampaigns}
          onCampaignChange={setSelectedCampaigns}
          selectedStatus={selectedStatus}
          onStatusChange={setSelectedStatus}
          selectedApproval={selectedApproval}
          onApprovalChange={setSelectedApproval}
          totalAds={mockAds.length}
          filteredAds={filteredAds.length}
          campaigns={uniqueCampaigns.map(c => ({ id: c!.id, name: c!.name }))}
        />
        <AdTable ads={filteredAds} />
      </div>
    </div>
  );
}
