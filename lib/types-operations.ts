// lib/types-operations.ts

// ============================================
// Platform Type
// ============================================
export type Platform = 'google' | 'meta';

// ============================================
// Google Ads API Types (Original Fields)
// ============================================

export type GoogleChangeResourceType =
  | 'AD'
  | 'AD_GROUP'
  | 'AD_GROUP_AD'
  | 'AD_GROUP_ASSET'
  | 'AD_GROUP_BID_MODIFIER'
  | 'AD_GROUP_CRITERION'
  | 'AD_GROUP_FEED'
  | 'ASSET'
  | 'ASSET_SET'
  | 'ASSET_SET_ASSET'
  | 'CAMPAIGN'
  | 'CAMPAIGN_ASSET'
  | 'CAMPAIGN_ASSET_SET'
  | 'CAMPAIGN_BUDGET'
  | 'CAMPAIGN_CRITERION'
  | 'CAMPAIGN_FEED'
  | 'CUSTOMER_ASSET'
  | 'FEED'
  | 'FEED_ITEM';

export type GoogleClientType =
  | 'GOOGLE_ADS_API'
  | 'GOOGLE_ADS_WEB_CLIENT'
  | 'UNKNOWN';

export type GoogleResourceChangeOperation =
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE';

export interface GoogleFieldMask {
  paths: string[];
}

export interface GoogleCampaign {
  resource_name?: string;
  id?: string;
  name?: string;
  status?: GoogleCampaignStatus;
  campaign_budget?: GoogleCampaignBudget;
  bidding_strategy?: string;
  start_date?: string;
  end_date?: string;
}

export type GoogleCampaignStatus = 'ENABLED' | 'PAUSED' | 'REMOVED';

export interface GoogleCampaignBudget {
  resource_name?: string;
  amount_micros?: number;
}

export interface GoogleAdGroup {
  resource_name?: string;
  name?: string;
  status?: GoogleCampaignStatus;
  cpc_bid_micros?: number;
  target_cpa_micros?: number;
}

export interface GoogleAdGroupAd {
  ad?: {
    name?: string;
    status?: GoogleCampaignStatus;
    final_urls?: string[];
  };
}

export interface GoogleChangedResource {
  campaign?: GoogleCampaign;
  ad_group?: GoogleAdGroup;
  ad_group_ad?: GoogleAdGroupAd;
}

// ============================================
// Meta Ads API Types (Original Fields)
// ============================================

export type MetaEventType =
  | 'create_campaign'
  | 'update_campaign_name'
  | 'update_campaign_run_status'
  | 'create_ad_set'
  | 'update_ad_set_bidding'
  | 'update_ad_set_target_spec'
  | 'update_ad_set_name'
  | 'update_ad_set_run_status'
  | 'update_ad_set_budget'
  | 'update_ad_set_duration'
  | 'create_ad'
  | 'update_ad_creative'
  | 'update_ad_run_status'
  | 'update_ad_friendly_name'
  | 'ad_review_approved'
  | 'ad_review_declined'
  | 'create_audience'
  | 'delete_audience';

export type MetaCategory =
  | 'ACCOUNT'
  | 'AD'
  | 'AD_KEYWORDS'
  | 'AD_SET'
  | 'AUDIENCE'
  | 'BID'
  | 'BUDGET'
  | 'CAMPAIGN'
  | 'DATE'
  | 'STATUS'
  | 'TARGETING';

export interface MetaExtraInfo {
  old_name?: string;
  new_name?: string;
  old_status?: string;
  new_status?: string;
  old_budget?: number;
  new_budget?: number;
}

// ============================================
// Platform Operation Types
// ============================================

export interface GoogleOperation {
  id: string;
  platform: 'google';

  // Original Google Ads API fields
  resource_name: string;
  change_date_time: string;
  change_resource_name: string;
  change_resource_type: GoogleChangeResourceType;
  resource_change_operation: GoogleResourceChangeOperation;
  user_email: string;
  client_type: GoogleClientType;
  changed_fields: GoogleFieldMask;
  old_resource: GoogleChangedResource;
  new_resource: GoogleChangedResource;

  // Demo display helpers (not real API fields)
  display_name?: string;
  batch_id?: string;
}

export interface MetaOperation {
  id: string;
  platform: 'meta';

  // Original Meta Ads API fields
  event_time: string;
  event_type: MetaEventType;
  actor_id: string;
  actor_name: string;
  actor_email?: string;
  category: MetaCategory;
  extra_info?: MetaExtraInfo | string;

  // Demo display helpers (not real API fields)
  display_name?: string;
  batch_id?: string;
}

export type PlatformOperation = GoogleOperation | MetaOperation;

// ============================================
// UI Filter Types
// ============================================

export interface OperationFilters {
  dateRange: 'today' | 'yesterday' | '7d' | '30d' | 'custom';
  platform: 'all' | 'google' | 'meta';
  operationType: 'all' | string; // string to support platform-specific types
}

export interface OperationGroup {
  dateLabel: string;
  date: Date;
  operations: PlatformOperation[];
}
