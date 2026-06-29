// lib/mock-operations.ts

import {
  GoogleOperation,
  GoogleResourceChangeOperation,
  GoogleChangeResourceType,
  GoogleClientType,
  MetaOperation,
  MetaEventType,
  MetaCategory,
  PlatformOperation,
  GoogleCampaign,
  GoogleChangedResource,
} from './types-operations';

// ============================================
// Seeded Random Utilities
// ============================================

function stringToHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

function seededRandom(seed: string): number {
  const hash = stringToHash(seed);
  return (hash % 10000) / 10000;
}

function seededRandomInt(seed: string, min: number, max: number): number {
  const random = seededRandom(seed);
  return Math.floor(min + (random * (max - min + 1)));
}

function seededPick<T>(seed: string, array: T[]): T {
  const index = seededRandomInt(seed, 0, array.length - 1);
  return array[index];
}

function generateTimestamp(seed: string, daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(seededRandomInt(`${seed}-hour`, 8, 18), seededRandomInt(`${seed}-minute`, 0, 59), 0);
  return date.toISOString().replace('T', ' ').replace(/\.\d{3}Z$/, '');
}

// ============================================
// Google Operations Generator
// ============================================

export function generateGoogleOperations(campaignId: string, campaignName: string, count: number = 10): GoogleOperation[] {
  const operations: GoogleOperation[] = [];
  const users = [
    'alice.chen@company.com',
    'bob.smith@company.com',
    'carol.wang@company.com',
  ];

  const resourceTypes: GoogleChangeResourceType[] = ['CAMPAIGN', 'AD_GROUP', 'CAMPAIGN_BUDGET'];
  const operationsList: GoogleResourceChangeOperation[] = ['CREATE', 'UPDATE', 'DELETE'];
  const clientTypes: GoogleClientType[] = ['GOOGLE_ADS_API', 'GOOGLE_ADS_WEB_CLIENT'];

  for (let i = 0; i < count; i++) {
    const seed = `google-op-${campaignId}-${i}`;
    const daysAgo = seededRandomInt(seed, 0, 29);
    const resourceType = seededPick(`${seed}-resource`, resourceTypes);
    const operationType = seededPick(`${seed}-op`, operationsList);

    const operation: GoogleOperation = {
      id: `google-op-${campaignId}-${i}`,
      platform: 'google',
      resource_name: `customers/1234567890/changeEvents/${i}`,
      change_date_time: generateTimestamp(seed, daysAgo),
      change_resource_name: `customers/1234567890/campaigns/${campaignId.split('-')[1] || i}`,
      change_resource_type: resourceType,
      resource_change_operation: operationType,
      user_email: seededPick(`${seed}-user`, users),
      client_type: seededPick(`${seed}-client`, clientTypes),
      changed_fields: {
        paths: generateGoogleFieldPaths(seed, resourceType),
      },
      old_resource: {
        campaign: generateGoogleCampaign(`${seed}-old`),
      },
      new_resource: {
        campaign: generateGoogleCampaign(`${seed}-new`),
      },
      display_name: campaignName,
      batch_id: seededRandomInt(`${seed}-batch`, 0, 1) ? `batch-${daysAgo}` : undefined,
    };

    operations.push(operation);
  }

  return operations.sort((a, b) =>
    new Date(b.change_date_time).getTime() - new Date(a.change_date_time).getTime()
  );
}

function generateGoogleFieldPaths(seed: string, resourceType: GoogleChangeResourceType): string[] {
  const paths: Record<string, string[][]> = {
    'CAMPAIGN': [
      ['campaign.status'],
      ['campaign.name'],
      ['campaign.campaign_budget.amount_micros'],
      ['campaign.status', 'campaign.name'],
    ],
    'AD_GROUP': [
      ['ad_group.status'],
      ['ad_group.name'],
      ['ad_group.cpc_bid_micros'],
    ],
    'CAMPAIGN_BUDGET': [
      ['campaign_budget.amount_micros'],
    ],
  };

  const availablePaths = paths[resourceType] || paths['CAMPAIGN'];
  const count = seededRandomInt(seed, 1, availablePaths.length);
  return availablePaths[seededRandomInt(seed, 0, availablePaths.length - 1)];
}

function generateGoogleCampaign(seed: string): GoogleCampaign {
  const statuses: Array<'ENABLED' | 'PAUSED' | 'REMOVED'> = ['ENABLED', 'PAUSED', 'REMOVED'];
  const names = ['Summer Sale 2025', 'Winter Campaign', 'Brand Awareness'];

  return {
    name: seededPick(seed, names),
    status: seededPick(`${seed}-status`, statuses),
    campaign_budget: {
      amount_micros: seededRandomInt(`${seed}-budget`, 50, 200) * 1000000,
    },
  };
}

// ============================================
// Meta Operations Generator
// ============================================

export function generateMetaOperations(campaignId: string, campaignName: string, count: number = 10): MetaOperation[] {
  const operations: MetaOperation[] = [];
  const users = [
    { id: '1234567890', name: 'Alice Chen' },
    { id: '9876543210', name: 'Bob Smith' },
    { id: '5555555555', name: 'Carol Wang' },
  ];

  const eventTypes: MetaEventType[] = [
    'create_campaign',
    'update_campaign_name',
    'update_campaign_run_status',
    'create_ad_set',
    'update_ad_set_budget',
    'create_ad',
    'update_ad_creative',
  ];
  const categories: MetaCategory[] = ['CAMPAIGN', 'AD_SET', 'AD', 'BUDGET', 'TARGETING'];

  for (let i = 0; i < count; i++) {
    const seed = `meta-op-${campaignId}-${i}`;
    const daysAgo = seededRandomInt(seed, 0, 29);
    const eventType = seededPick(`${seed}-event`, eventTypes);

    const operation: MetaOperation = {
      id: `meta-op-${campaignId}-${i}`,
      platform: 'meta',
      event_time: generateMetaTimestamp(seed, daysAgo),
      event_type: eventType,
      actor_id: seededPick(`${seed}-user`, users).id,
      actor_name: seededPick(`${seed}-user`, users).name,
      category: seededPick(`${seed}-category`, categories),
      extra_info: generateMetaExtraInfo(seed, eventType),
      display_name: campaignName,
      batch_id: seededRandomInt(`${seed}-batch`, 0, 1) ? `batch-${daysAgo}` : undefined,
    };

    operations.push(operation);
  }

  return operations.sort((a, b) =>
    new Date(b.event_time).getTime() - new Date(a.event_time).getTime()
  );
}

function generateMetaTimestamp(seed: string, daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(seededRandomInt(`${seed}-hour`, 8, 18), seededRandomInt(`${seed}-minute`, 0, 59), 0);
  return date.toISOString();
}

function generateMetaExtraInfo(seed: string, eventType: MetaEventType): any {
  if (eventType.includes('name')) {
    const names = ['Summer Sale 2025', 'Winter Campaign', 'Brand Campaign'];
    return {
      old_name: seededPick(`${seed}-old`, names),
      new_name: seededPick(`${seed}-new`, names),
    };
  }

  if (eventType.includes('status')) {
    const statuses = ['ACTIVE', 'PAUSED', 'ARCHIVED'];
    return {
      old_status: seededPick(`${seed}-old`, statuses),
      new_status: seededPick(`${seed}-new`, statuses),
    };
  }

  if (eventType.includes('budget')) {
    return {
      old_budget: seededRandomInt(`${seed}-old`, 50, 100),
      new_budget: seededRandomInt(`${seed}-new`, 100, 200),
    };
  }

  return {};
}

// ============================================
// Unified Generator
// ============================================

export function generateMockOperations(campaignId: string, campaignName: string, platform: 'google' | 'meta', count: number = 10): PlatformOperation[] {
  if (platform === 'google') {
    return generateGoogleOperations(campaignId, campaignName, count);
  } else {
    return generateMetaOperations(campaignId, campaignName, count);
  }
}
