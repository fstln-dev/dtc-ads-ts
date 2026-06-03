export type Platform = 'google' | 'meta';
export type CampaignStatus = 'active' | 'paused' | 'ended';

export interface DailyStats {
  date: string;
  spent: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  cpa: number;
  roas: number;
}

export interface Creative {
  id: string;
  type: 'image' | 'video';
  imageUrl: string;
  previewText: string;
  headline: string;
  description: string;
}

export interface Campaign {
  id: string;
  name: string;
  platform: Platform;
  status: CampaignStatus;
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  cpa: number;
  roas: number;
  startDate: string;
  endDate: string | null;
  objective: string;
  targetAudience: string;
  locations: string[];
  bidStrategy: string;
  creatives: Creative[];
  dailyStats: DailyStats[];
}
