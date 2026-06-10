export type Platform = 'google' | 'meta';
export type CampaignStatus = 'active' | 'paused' | 'ended';
export type CampaignType = 'search' | 'display' | 'shopping' | 'video' | 'performance-max';
export type AdGroupStatus = 'active' | 'paused' | 'removed';
export type AdStatus = 'active' | 'paused' | 'removed';
export type AdType = 'text' | 'image' | 'video' | 'responsive';
export type ApprovalStatus = 'approved' | 'pending' | 'disapproved' | 'under-review';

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
  // Basic Info
  id: string;
  name: string;
  platform: Platform;
  status: CampaignStatus;
  type: CampaignType;
  budget: number;
  bidStrategy: string;

  // Dates
  startDate: string;
  endDate: string | null;
  createdAt: string;
  updatedAt: string;

  // Performance Metrics
  spent: number;
  impressions: number;
  clicks: number;
  ctr: number;
  avgCpc: number;
  avgCpm: number;
  conversions: number;
  conversionRate: number;
  costPerConversion: number;
  roas: number;

  // Targeting
  objective: string;
  targetAudience: string;
  locations: string[];

  // Other
  labels: string[];
  creatives: Creative[];
  dailyStats: DailyStats[];
  adGroups: AdGroup[];
}

export interface AdGroup {
  // Basic Info
  id: string;
  name: string;
  campaignId: string;
  campaignName: string;
  status: AdGroupStatus;
  defaultBid: number;
  bidStrategy: string;

  // Performance Metrics
  spent: number;
  impressions: number;
  clicks: number;
  ctr: number;
  avgCpc: number;
  conversions: number;
  conversionRate: number;
  costPerConversion: number;
  roas: number;

  // Other
  labels: string[];
  ads: Ad[];
}

export interface Ad {
  // Basic Info
  id: string;
  adGroupId: string;
  adGroupName: string;
  campaignId: string;
  campaignName: string;
  type: AdType;
  status: AdStatus;
  approvalStatus: ApprovalStatus;

  // Creative Content
  headline: string;
  description: string;
  displayUrl: string;
  finalUrl: string;

  // Performance Metrics
  spent: number;
  impressions: number;
  clicks: number;
  ctr: number;
  avgCpc: number;
  conversions: number;
  conversionRate: number;
  costPerConversion: number;
}
