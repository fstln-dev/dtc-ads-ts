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
    const fieldPaths = generateGoogleFieldPaths(seed, resourceType);

    let oldResource: GoogleChangedResource;
    let newResource: GoogleChangedResource;

    if (operationType === 'CREATE') {
      // For CREATE, only new_resource exists
      oldResource = {};
      newResource = {
        campaign: generateGoogleCampaign(`${seed}-new`),
      };
    } else if (operationType === 'DELETE') {
      // For DELETE, only old_resource exists
      oldResource = {
        campaign: generateGoogleCampaign(`${seed}-old`),
      };
      newResource = {};
    } else {
      // For UPDATE, generate paired old/new with meaningful differences
      const pair = generateGoogleUpdatePair(seed, fieldPaths);
      oldResource = { campaign: pair.old };
      newResource = { campaign: pair.new };
    }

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
        paths: fieldPaths,
      },
      old_resource: oldResource,
      new_resource: newResource,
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
  // Google Ads often changes multiple fields in a single operation
  const paths: Record<string, string[][]> = {
    'CAMPAIGN': [
      // Single field changes
      ['campaign.status'],
      ['campaign.name'],
      ['campaign.campaign_budget.amount_micros'],
      // Multi-field changes (more common in real Google Ads operations)
      ['campaign.status', 'campaign.campaign_budget.amount_micros'],
      ['campaign.name', 'campaign.status'],
      ['campaign.name', 'campaign.campaign_budget.amount_micros'],
      ['campaign.status', 'campaign.name', 'campaign.campaign_budget.amount_micros'],
    ],
    'AD_GROUP': [
      ['ad_group.status'],
      ['ad_group.name'],
      ['ad_group.cpc_bid_micros'],
      ['ad_group.status', 'ad_group.cpc_bid_micros'],
      ['ad_group.name', 'ad_group.status'],
    ],
    'CAMPAIGN_BUDGET': [
      ['campaign_budget.amount_micros'],
    ],
  };

  const availablePaths = paths[resourceType] || paths['CAMPAIGN'];
  return availablePaths[seededRandomInt(seed, 0, availablePaths.length - 1)];
}

function generateGoogleCampaign(seed: string, forceStatus?: string): GoogleCampaign {
  const statuses: Array<'ENABLED' | 'PAUSED' | 'REMOVED'> = ['ENABLED', 'PAUSED', 'REMOVED'];
  const names = ['Summer Sale 2025', 'Winter Campaign', 'Brand Awareness', 'Q1 Promotion', 'Spring Sale'];

  return {
    name: seededPick(seed, names),
    status: forceStatus as any || seededPick(`${seed}-status`, statuses),
    campaign_budget: {
      amount_micros: seededRandomInt(`${seed}-budget`, 50, 200) * 1000000,
    },
  };
}

// Generate paired old/new values for UPDATE operations
function generateGoogleUpdatePair(seed: string, fieldPaths: string[]): { old: GoogleCampaign, new: GoogleCampaign } {
  const statuses: Array<'ENABLED' | 'PAUSED' | 'REMOVED'> = ['ENABLED', 'PAUSED', 'REMOVED'];
  const names = ['Summer Sale 2025', 'Winter Campaign', 'Brand Awareness', 'Q1 Promotion', 'Spring Sale'];

  const oldCampaign: GoogleCampaign = {
    name: seededPick(`${seed}-old-name`, names),
    status: seededPick(`${seed}-old-status`, statuses),
    campaign_budget: {
      amount_micros: seededRandomInt(`${seed}-old-budget`, 50, 150) * 1000000,
    },
  };

  // Determine which fields changed
  const hasStatusChange = fieldPaths.some(p => p.includes('status'));
  const hasNameChange = fieldPaths.some(p => p.includes('name'));
  const hasBudgetChange = fieldPaths.some(p => p.includes('budget'));

  const newCampaign: GoogleCampaign = {
    name: hasNameChange ? seededPick(`${seed}-new-name`, names.filter(n => n !== oldCampaign.name)) : oldCampaign.name,
    status: hasStatusChange ? seededPick(`${seed}-new-status`, statuses.filter(s => s !== oldCampaign.status)) : oldCampaign.status,
    campaign_budget: {
      amount_micros: hasBudgetChange
        ? seededRandomInt(`${seed}-new-budget`, (oldCampaign.campaign_budget?.amount_micros || 100000000) / 1000000 + 10, 250) * 1000000
        : oldCampaign.campaign_budget?.amount_micros || 100000000,
    },
  };

  return { old: oldCampaign, new: newCampaign };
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
    const names = ['Summer Sale 2025', 'Winter Campaign', 'Brand Campaign', 'Q1 Promotion', 'Spring Sale'];
    const oldName = seededPick(`${seed}-old`, names);
    // Ensure new name is different from old name
    const newName = seededPick(`${seed}-new`, names.filter(n => n !== oldName));
    return {
      old_name: oldName,
      new_name: newName,
    };
  }

  if (eventType.includes('status')) {
    const statuses = ['ACTIVE', 'PAUSED', 'ARCHIVED'];
    const oldStatus = seededPick(`${seed}-old`, statuses);
    // Ensure new status is different from old status
    const newStatus = seededPick(`${seed}-new`, statuses.filter(s => s !== oldStatus));
    return {
      old_status: oldStatus,
      new_status: newStatus,
    };
  }

  if (eventType.includes('budget')) {
    const oldBudget = seededRandomInt(`${seed}-old`, 50, 100);
    // Ensure new budget is different from old budget
    const newBudget = seededRandomInt(`${seed}-new`, oldBudget + 10, 200);
    return {
      old_budget: oldBudget,
      new_budget: newBudget,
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
