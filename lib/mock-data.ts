import { Campaign, AdGroup, Ad, Platform, CampaignStatus, CampaignType, AdGroupStatus, AdStatus, AdType, ApprovalStatus, DailyStats, Creative } from './types';

function randomDate(start: Date, end: Date): string {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime())).toISOString().split('T')[0];
}

function generateDailyStats(startDate: string, days: number): DailyStats[] {
  const stats: DailyStats[] = [];
  const start = new Date(startDate);

  for (let i = 0; i < days; i++) {
    const date = new Date(start);
    date.setDate(date.getDate() + i);

    const impressions = Math.floor(Math.random() * 50000) + 1000;
    const clicks = Math.floor(impressions * (Math.random() * 0.1 + 0.01));
    const spent = clicks * (Math.random() * 2 + 0.5);
    const conversions = Math.floor(clicks * (Math.random() * 0.3 + 0.05));

    stats.push({
      date: date.toISOString().split('T')[0],
      spent: Math.round(spent * 100) / 100,
      impressions,
      clicks,
      conversions,
      ctr: Math.round((clicks / impressions) * 1000) / 10,
      cpa: conversions > 0 ? Math.round((spent / conversions) * 100) / 100 : 0,
      roas: conversions > 0 ? Math.round((conversions * 50 / spent) * 100) / 100 : 0,
    });
  }

  return stats;
}

function generateCreatives(count: number): Creative[] {
  const creatives: Creative[] = [];
  const images = [
    'https://placehold.co/400x400/e2e8f0/64748b?text=Ad+1',
    'https://placehold.co/400x400/e2e8f0/64748b?text=Ad+2',
    'https://placehold.co/400x400/e2e8f0/64748b?text=Ad+3',
  ];

  for (let i = 0; i < count; i++) {
    creatives.push({
      id: `creative-${i}`,
      type: 'image',
      imageUrl: images[i % images.length],
      previewText: `Preview text ${i + 1}`,
      headline: `Headline ${i + 1} - Limited Time Offer`,
      description: `Description text for ad creative ${i + 1}. Shop now and save big!`,
    });
  }

  return creatives;
}

// Generate Ads for an AdGroup
function generateAds(adGroupId: string, campaignId: string, campaignName: string, count: number): Ad[] {
  const ads: Ad[] = [];
  const statuses: AdStatus[] = ['active', 'paused', 'removed'];
  const approvalStatuses: ApprovalStatus[] = ['approved', 'pending', 'disapproved'];
  const adTypes: AdType[] = ['text', 'image', 'video', 'responsive'];

  for (let i = 0; i < count; i++) {
    const impressions = Math.floor(Math.random() * 50000) + 1000;
    const clicks = Math.floor(impressions * (Math.random() * 0.08 + 0.01));
    const spent = clicks * (Math.random() * 2 + 0.5);
    const conversions = Math.floor(clicks * (Math.random() * 0.25 + 0.02));

    ads.push({
      id: `ad-${adGroupId}-${i}`,
      adGroupId,
      adGroupName: `Ad Group ${adGroupId}`,
      campaignId,
      campaignName,
      type: adTypes[Math.floor(Math.random() * adTypes.length)],
      status: statuses[Math.floor(Math.random() * statuses.length)],
      approvalStatus: approvalStatuses[Math.floor(Math.random() * approvalStatuses.length)],
      headline: `Special Offer - Save ${Math.floor(Math.random() * 30) + 10}% Today`,
      description: `Don't miss out on our amazing deals. Shop now and get free shipping on orders over $50.`,
      displayUrl: 'www.example.com',
      finalUrl: 'https://www.example.com/promo',
      spent: Math.round(spent * 100) / 100,
      impressions,
      clicks,
      ctr: Math.round((clicks / impressions) * 1000) / 10,
      avgCpc: clicks > 0 ? Math.round((spent / clicks) * 100) / 100 : 0,
      conversions,
      conversionRate: clicks > 0 ? Math.round((conversions / clicks) * 1000) / 10 : 0,
      costPerConversion: conversions > 0 ? Math.round((spent / conversions) * 100) / 100 : 0,
    });
  }

  return ads;
}

// Generate AdGroups for a Campaign
function generateAdGroups(campaign: Campaign, count: number): AdGroup[] {
  const adGroups: AdGroup[] = [];
  const statuses: AdGroupStatus[] = ['active', 'paused', 'removed'];
  const bidStrategies = ['Maximize Clicks', 'Maximize Conversions', 'Manual CPC', 'Target CPA'];

  for (let i = 0; i < count; i++) {
    const impressions = Math.floor(Math.random() * 500000) + 10000;
    const clicks = Math.floor(impressions * (Math.random() * 0.08 + 0.01));
    const spent = clicks * (Math.random() * 3 + 0.5);
    const conversions = Math.floor(clicks * (Math.random() * 0.25 + 0.02));

    const adGroupId = `adgroup-${campaign.id}-${i}`;

    const adGroup: AdGroup = {
      id: adGroupId,
      name: `${campaign.name} - Ad Group ${i + 1}`,
      campaignId: campaign.id,
      campaignName: campaign.name,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      defaultBid: Math.round((Math.random() * 5 + 0.5) * 100) / 100,
      bidStrategy: bidStrategies[Math.floor(Math.random() * bidStrategies.length)],
      spent: Math.round(spent * 100) / 100,
      impressions,
      clicks,
      ctr: Math.round((clicks / impressions) * 1000) / 10,
      avgCpc: clicks > 0 ? Math.round((spent / clicks) * 100) / 100 : 0,
      conversions,
      conversionRate: clicks > 0 ? Math.round((conversions / clicks) * 1000) / 10 : 0,
      costPerConversion: conversions > 0 ? Math.round((spent / conversions) * 100) / 100 : 0,
      roas: conversions > 0 ? Math.round((conversions * 50 / spent) * 100) / 100 : 0,
      labels: [],
      ads: generateAds(adGroupId, campaign.id, campaign.name, Math.floor(Math.random() * 5) + 2),
    };

    adGroups.push(adGroup);
  }

  return adGroups;
}

function generateCampaign(id: number, platform: Platform): Campaign {
  const statuses: CampaignStatus[] = ['active', 'paused', 'ended'];
  const types: CampaignType[] = ['search', 'display', 'shopping', 'video', 'performance-max'];
  const objectives = ['Conversions', 'Traffic', 'Awareness', 'Leads'];
  const bidStrategies = ['Maximize Clicks', 'Maximize Conversions', 'Manual CPC', 'Target CPA', 'Target ROAS'];
  const locationsList = [
    ['United States', 'Canada'],
    ['United Kingdom', 'Germany', 'France'],
    ['Australia', 'New Zealand'],
    ['Japan', 'South Korea'],
  ];
  const labelsList = [
    ['Brand', 'High Priority'],
    ['Prospecting', 'Q1'],
    ['Retargeting', 'Holiday'],
    ['Testing'],
  ];

  const startDate = randomDate(new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), new Date(Date.now() - 10 * 24 * 60 * 60 * 1000));
  const createdAtDate = new Date(new Date(startDate).getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000); // Created 0-7 days before start
  const createdAt = createdAtDate.toISOString().split('T')[0];
  const updatedAtDate = new Date(Math.max(createdAtDate.getTime(), new Date().getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000));
  const updatedAt = updatedAtDate.toISOString();
  const statusValue = statuses[Math.floor(Math.random() * statuses.length)];
  const isEnded = statusValue === 'ended';
  const endDate = isEnded ? randomDate(new Date(startDate), new Date()) : null;

  const impressions = Math.floor(Math.random() * 500000) + 10000;
  const clicks = Math.floor(impressions * (Math.random() * 0.08 + 0.01));
  const spent = clicks * (Math.random() * 3 + 0.5);
  const conversions = Math.floor(clicks * (Math.random() * 0.25 + 0.02));

  const campaign: Campaign = {
    id: `campaign-${id}`,
    name: `${types[Math.floor(Math.random() * types.length)].charAt(0).toUpperCase() + types[Math.floor(Math.random() * types.length)].slice(1)} Campaign ${id}`,
    platform,
    status: statusValue,
    type: types[Math.floor(Math.random() * types.length)],
    budget: Math.floor(Math.random() * 2000) + 100,
    bidStrategy: bidStrategies[Math.floor(Math.random() * bidStrategies.length)],
    startDate,
    endDate,
    createdAt,
    updatedAt,
    spent: Math.round(spent * 100) / 100,
    impressions,
    clicks,
    ctr: Math.round((clicks / impressions) * 1000) / 10,
    avgCpc: clicks > 0 ? Math.round((spent / clicks) * 100) / 100 : 0,
    avgCpm: impressions > 0 ? Math.round((spent / impressions) * 1000) / 1000 : 0,
    conversions,
    conversionRate: clicks > 0 ? Math.round((conversions / clicks) * 1000) / 10 : 0,
    costPerConversion: conversions > 0 ? Math.round((spent / conversions) * 100) / 100 : 0,
    roas: conversions > 0 ? Math.round((conversions * 50 / spent) * 100) / 100 : 0,
    objective: objectives[Math.floor(Math.random() * objectives.length)],
    targetAudience: `Users aged ${Math.floor(Math.random() * 30) + 18}-${Math.floor(Math.random() * 30) + 35}, interested in shopping, technology`,
    locations: locationsList[Math.floor(Math.random() * locationsList.length)],
    labels: labelsList[Math.floor(Math.random() * labelsList.length)],
    creatives: generateCreatives(Math.floor(Math.random() * 3) + 1),
    dailyStats: generateDailyStats(startDate, 30),
    adGroups: [],
  };

  // Generate AdGroups for this campaign
  campaign.adGroups = generateAdGroups(campaign, Math.floor(Math.random() * 4) + 2);

  return campaign;
}

export function generateMockCampaigns(count: number = 40): Campaign[] {
  const campaigns: Campaign[] = [];

  for (let i = 1; i <= count; i++) {
    const platform: Platform = i % 2 === 0 ? 'google' : 'meta';
    campaigns.push(generateCampaign(i, platform));
  }

  return campaigns.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
}

// Flatten all AdGroups from all campaigns
export function getAllAdGroups(campaigns: Campaign[]): AdGroup[] {
  const adGroups: AdGroup[] = [];
  campaigns.forEach(campaign => {
    adGroups.push(...campaign.adGroups);
  });
  return adGroups.sort((a, b) => a.name.localeCompare(b.name));
}

// Flatten all Ads from all campaigns
export function getAllAds(campaigns: Campaign[]): Ad[] {
  const ads: Ad[] = [];
  campaigns.forEach(campaign => {
    campaign.adGroups.forEach(adGroup => {
      ads.push(...adGroup.ads);
    });
  });
  return ads.sort((a, b) => a.id.localeCompare(b.id));
}

export const mockCampaigns = generateMockCampaigns(40);
export const mockAdGroups = getAllAdGroups(mockCampaigns);
export const mockAds = getAllAds(mockCampaigns);
