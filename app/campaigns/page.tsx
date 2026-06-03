'use client';

import { useState, useMemo } from 'react';
import { mockCampaigns } from '@/lib/mock-data';
import { Campaign, Platform, CampaignStatus } from '@/lib/types';
import { CampaignFilters } from '@/components/campaign-filters';
import { CampaignTable } from '@/components/campaign-table';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"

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
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">Dashboard</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Campaigns</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <div className="flex items-center space-x-2">
          <div className="text-sm text-muted-foreground">
            {filteredCampaigns.length} of {mockCampaigns.length} campaigns
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Campaigns</h2>
          <p className="text-muted-foreground">
            Manage and monitor your Google and Meta advertising campaigns
          </p>
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        <CampaignFilters
          selectedPlatform={selectedPlatform}
          selectedStatus={selectedStatus}
          onPlatformChange={setSelectedPlatform}
          onStatusChange={setSelectedStatus}
        />
        <CampaignTable campaigns={filteredCampaigns} />
      </div>
    </div>
  );
}
