'use client';

import { use } from 'react';
import Link from 'next/link';
import { mockCampaigns } from '@/lib/mock-data';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MetricCards } from '@/components/metric-cards';
import { TrendChart } from '@/components/trend-chart';
import { CampaignDetails } from '@/components/campaign-details';
import { CreativeCard } from '@/components/creative-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function CampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const campaign = mockCampaigns.find((c) => c.id === id);

  if (!campaign) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-gray-900">Campaign not found</h1>
        <Link href="/campaigns">
          <Button className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Campaigns
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <Link href="/campaigns">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Campaigns
          </Button>
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">{campaign.name}</h1>
        <p className="mt-2 text-sm text-gray-600">
          Campaign ID: {campaign.id}
        </p>
      </div>

      <div className="mb-8">
        <MetricCards campaign={campaign} />
      </div>

      <div className="mb-8">
        <TrendChart data={campaign.dailyStats} />
      </div>

      <div className="mb-8">
        <CampaignDetails campaign={campaign} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ad Creatives</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {campaign.creatives.map((creative) => (
              <CreativeCard key={creative.id} creative={creative} />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
