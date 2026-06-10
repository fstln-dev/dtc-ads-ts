'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { mockCampaigns } from '@/lib/mock-data';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MetricCards } from '@/components/metric-cards';
import { TrendChart } from '@/components/trend-chart';
import { CampaignDetails } from '@/components/campaign-details';
import { CreativeCard } from '@/components/creative-card';
import { DateRangePicker } from '@/components/date-range-filter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"

export default function CampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const campaign = mockCampaigns.find((c) => c.id === id);

  const [startDate, setStartDate] = useState(
    new Date(campaign!.dailyStats[campaign!.dailyStats.length - 1].date)
  );
  const [endDate, setEndDate] = useState(
    new Date(campaign!.dailyStats[0].date)
  );

  if (!campaign) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Campaign not found</h1>
          <Link href="/campaigns">
            <Button className="mt-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Campaigns
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex items-center gap-4">
        <Link href="/campaigns">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/">Dashboard</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href="/campaigns">Campaigns</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{campaign.name}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">{campaign.name}</h2>
            <p className="text-muted-foreground">
              Campaign ID: {campaign.id}
            </p>
          </div>
          <DateRangePicker
            startDate={startDate}
            endDate={endDate}
            onDateRangeChange={(start, end) => {
              setStartDate(start);
              setEndDate(end);
            }}
          />
        </div>

        <Separator />

        <div className="grid gap-4">
          <MetricCards
            dailyStats={campaign.dailyStats}
            startDate={startDate}
            endDate={endDate}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <TrendChart
            data={campaign.dailyStats}
            startDate={startDate}
            endDate={endDate}
          />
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
    </div>
  );
}
