import { PlatformOperation } from './types-operations';

export type Platform = 'google' | 'meta';
export type CampaignStatus = 'active' | 'paused' | 'ended' | 'enabled' | 'removed' | 'archived';
export type CampaignType = 'search' | 'display' | 'shopping' | 'video' | 'performance-max';
export type AdGroupStatus = 'active' | 'paused' | 'removed';
export type AdStatus = 'active' | 'paused' | 'removed';
export type AdType = 'text' | 'image' | 'video' | 'responsive';
export type ApprovalStatus = 'approved' | 'pending' | 'disapproved' | 'under-review';

export interface Alert {
  id: string;
  type: string;
  message: string;
  date: string; // 异动实际发生的时间
  detectedAt: string; // 监测到异动的时间
  severity: 'high' | 'medium' | 'low';
  status: 'pending' | 'resolved';
}

export interface Operation {
  id: string;
  changeDateTime: string;        // ISO 8601 format with time
  changeResourceType: string;   // e.g., "campaign", "ad_group", "ad", "keyword", "audience", "creative"
  resourceType: string;          // Same as changeResourceType for consistency
  resourceName: string;          // e.g., "Summer Sale Campaign 2025"
  resourceId: string;            // Resource identifier
  changedFields: ChangedField[]; // List of fields that were changed
  userEmail: string;            // Email of user who made the change
  userName?: string;            // Display name of user
}

export interface ChangedField {
  fieldName: string;             // e.g., "status", "budget", "bid_strategy"
  oldValue?: string | number | boolean;
  newValue: string | number | boolean;
  displayName?: string;          // Human-readable field name
}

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

  // Platform-Specific Fields
  accountId?: string;           // Google: "123-456-7890", Meta: "act_1234567890"
  timezone?: string;             // e.g., "GMT+8 (Pacific Time)"
  adSchedule?: string;           // Google only: "Mon-Fri: 9AM-6PM"
  goals?: string;                // Google only: e.g., "Maximize Conversions"
  languages?: string[];          // Array of languages
  advantagePlusBudget?: string; // Meta only: "On" or "Off"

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
  operationHistory: PlatformOperation[];
  alerts: Alert[];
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
  adSetName: string;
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
