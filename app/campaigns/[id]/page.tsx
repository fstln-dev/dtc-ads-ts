import { mockCampaigns } from '@/lib/mock-data';
import { CampaignDetailPageClient } from './campaign-detail-client';

// Generate static params for all campaigns
export async function generateStaticParams() {
  return mockCampaigns.map((campaign) => ({
    id: campaign.id,
  }));
}

export default function CampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <CampaignDetailPageClient params={params} />;
}
