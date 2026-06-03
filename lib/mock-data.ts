import { Campaign, Platform, CampaignStatus, DailyStats, Creative } from './types';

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

function generateCampaign(id: number, platform: Platform): Campaign {
  const status: CampaignStatus[] = ['active', 'paused', 'ended'];
  const objectives = ['Conversions', 'Traffic', 'Awareness', 'Leads'];
  const bidStrategies = ['Lowest Cost', 'Target Cost', 'Bid Cap'];
  const locationsList = [
    ['United States', 'Canada'],
    ['United Kingdom', 'Germany', 'France'],
    ['Australia', 'New Zealand'],
    ['Japan', 'South Korea'],
  ];

  const startDate = randomDate(new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), new Date(Date.now() - 10 * 24 * 60 * 60 * 1000));
  const statusValue = status[Math.floor(Math.random() * status.length)];
  const isEnded = statusValue === 'ended';
  const endDate = isEnded ? randomDate(new Date(startDate), new Date()) : null;

  const impressions = Math.floor(Math.random() * 500000) + 10000;
  const clicks = Math.floor(impressions * (Math.random() * 0.08 + 0.01));
  const spent = clicks * (Math.random() * 3 + 0.5);
  const conversions = Math.floor(clicks * (Math.random() * 0.25 + 0.02));

  return {
    id: `campaign-${id}`,
    name: `${platform === 'google' ? 'Google' : 'Meta'} - Campaign ${id}`,
    platform,
    status: statusValue,
    budget: Math.floor(Math.random() * 2000) + 100,
    spent: Math.round(spent * 100) / 100,
    impressions,
    clicks,
    conversions,
    ctr: Math.round((clicks / impressions) * 1000) / 10,
    cpa: conversions > 0 ? Math.round((spent / conversions) * 100) / 100 : 0,
    roas: conversions > 0 ? Math.round((conversions * 50 / spent) * 100) / 100 : 0,
    startDate,
    endDate: endDate,
    objective: objectives[Math.floor(Math.random() * objectives.length)],
    targetAudience: `Users aged ${Math.floor(Math.random() * 30) + 18}-${Math.floor(Math.random() * 30) + 35}, interested in shopping, technology`,
    locations: locationsList[Math.floor(Math.random() * locationsList.length)],
    bidStrategy: bidStrategies[Math.floor(Math.random() * bidStrategies.length)],
    creatives: generateCreatives(Math.floor(Math.random() * 3) + 1),
    dailyStats: generateDailyStats(startDate, 30),
  };
}

export function generateMockCampaigns(count: number = 40): Campaign[] {
  const campaigns: Campaign[] = [];

  for (let i = 1; i <= count; i++) {
    const platform: Platform = i % 2 === 0 ? 'google' : 'meta';
    campaigns.push(generateCampaign(i, platform));
  }

  return campaigns.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
}

export const mockCampaigns = generateMockCampaigns(40);
