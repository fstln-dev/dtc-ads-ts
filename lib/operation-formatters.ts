// lib/operation-formatters.ts
// Helper functions to format operation data for user-friendly display

import { PlatformOperation } from './types-operations';
import { getOperationTimestamp, getOperationUserEmail, getOperationUserName } from './operation-helpers';

// ============================================
// Time Formatting
// ============================================

export function formatOperationTime(timestamp: string): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

export function formatOperationDate(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const compareDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  if (compareDate.getTime() === today.getTime()) {
    return 'Today';
  }
  if (compareDate.getTime() === yesterday.getTime()) {
    return 'Yesterday';
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

export function formatOperationDateTime(timestamp: string): string {
  const date = new Date(timestamp);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

// ============================================
// User Formatting
// ============================================

export function formatOperationUser(operation: PlatformOperation): string {
  const name = getOperationUserName(operation);
  const email = getOperationUserEmail(operation);

  if (name) {
    return name;
  }
  if (email) {
    return email.split('@')[0]; // Show only username part of email
  }
  return 'Unknown';
}

// ============================================
// Operation Type Formatting
// ============================================

export function formatOperationType(operation: PlatformOperation): string {
  if (operation.platform === 'google') {
    const op = operation as any;
    const type = op.resource_change_operation;
    switch (type) {
      case 'CREATE': return 'Created';
      case 'UPDATE': return 'Updated';
      case 'DELETE': return 'Deleted';
      default: return type;
    }
  } else {
    const op = operation as any;
    const eventType = op.event_type || '';
    if (eventType.includes('create')) return 'Created';
    if (eventType.includes('update')) return 'Updated';
    if (eventType.includes('delete')) return 'Deleted';
    return op.category || eventType;
  }
}

export function getOperationTypeVariant(operation: PlatformOperation): 'default' | 'destructive' | 'secondary' {
  if (operation.platform === 'google') {
    const op = operation as any;
    if (op.resource_change_operation === 'CREATE') return 'default';
    if (op.resource_change_operation === 'DELETE') return 'destructive';
    return 'secondary';
  } else {
    const op = operation as any;
    const eventType = op.event_type || '';
    if (eventType.includes('create')) return 'default';
    if (eventType.includes('delete')) return 'destructive';
    return 'secondary';
  }
}

// ============================================
// Resource Type Formatting
// ============================================

export function formatResourceType(resourceType: string): string {
  // Convert resource types to readable format
  const typeMap: Record<string, string> = {
    'CAMPAIGN': 'Campaign',
    'AD_GROUP': 'Ad Set',
    'AD_GROUP_AD': 'Ad',
    'AD': 'Ad',
    'CAMPAIGN_BUDGET': 'Budget',
    'AD_GROUP_CRITERION': 'Targeting',
    'CAMPAIGN_CRITERION': 'Targeting',
    'ad_set': 'Ad Set',
    'ad': 'Ad',
    'campaign': 'Campaign',
  };

  return typeMap[resourceType] || resourceType;
}

// ============================================
// Field Path Formatting (Google Ads)
// ============================================

export function formatFieldPath(path: string): string {
  // Convert field paths like "campaign.status" to readable labels
  const fieldMap: Record<string, string> = {
    'campaign.name': 'Name',
    'campaign.status': 'Status',
    'campaign.campaign_budget.amount_micros': 'Budget',
    'campaign.bidding_strategy': 'Bidding Strategy',
    'campaign.start_date': 'Start Date',
    'campaign.end_date': 'End Date',
    'ad_group.name': 'Name',
    'ad_group.status': 'Status',
    'ad_group.cpc_bid_micros': 'Max CPC Bid',
    'ad_group.target_cpa_micros': 'Target CPA',
    'ad_group_ad.ad.name': 'Ad Name',
    'ad_group_ad.ad.status': 'Status',
  };

  return fieldMap[path] || path.split('.').pop() || path;
}

// ============================================
// Value Formatting
// ============================================

export function formatFieldValue(value: any): string {
  if (value === null || value === undefined) {
    return '—';
  }

  if (typeof value === 'boolean') {
    return value ? 'Enabled' : 'Disabled';
  }

  if (typeof value === 'number') {
    // Check if it's a micro amount (Google Ads currency)
    if (value > 1000000) {
      return `$${(value / 1000000).toFixed(2)}`;
    }
    return value.toLocaleString();
  }

  if (typeof value === 'string') {
    // Format status values
    if (value === 'ENABLED' || value === 'ACTIVE') return 'Active';
    if (value === 'PAUSED') return 'Paused';
    if (value === 'REMOVED' || value === 'ARCHIVED' || value === 'DELETED') return 'Deleted';

    // Return as-is for other strings
    return value;
  }

  return String(value);
}

// ============================================
// Operation Summary Generation
// ============================================

export function getOperationSummary(operation: PlatformOperation): string {
  const action = formatOperationType(operation);
  const resourceType = getResourceType(operation);
  const resourceName = getResourceName(operation);
  const changes = formatChangedFields(operation);

  // For Google operations with multiple field changes, show count
  if (operation.platform === 'google' && changes.length > 1) {
    if (resourceName) {
      return `${action} ${resourceType}: ${resourceName} (${changes.length} fields)`;
    }
    return `${action} ${resourceType} (${changes.length} fields)`;
  }

  // For Meta operations (usually single field) and single-field Google ops
  if (resourceName) {
    return `${action} ${resourceType}: ${resourceName}`;
  }
  return `${action} ${resourceType}`;
}

function getResourceType(operation: PlatformOperation): string {
  if (operation.platform === 'google') {
    const op = operation as any;
    return formatResourceType(op.change_resource_type);
  } else {
    const op = operation as any;
    return formatResourceType(op.category);
  }
}

function getResourceName(operation: PlatformOperation): string {
  if (operation.platform === 'google') {
    const op = operation as any;
    return op.display_name || op.new_resource?.campaign?.name || '';
  } else {
    const op = operation as any;
    return op.display_name || '';
  }
}

// ============================================
// Changed Fields Formatting
// ============================================

export interface FormattedFieldChange {
  label: string;
  oldValue: string;
  newValue: string;
}

export function formatChangedFields(operation: PlatformOperation): FormattedFieldChange[] {
  if (operation.platform === 'google') {
    return formatGoogleChangedFields(operation as any);
  } else {
    return formatMetaChangedFields(operation as any);
  }
}

function formatGoogleChangedFields(operation: any): FormattedFieldChange[] {
  const changes: FormattedFieldChange[] = [];

  if (!operation.changed_fields?.paths) {
    return changes;
  }

  operation.changed_fields.paths.forEach((path: string) => {
    const label = formatFieldPath(path);

    // Try to get old and new values from resources
    let oldValue = '';
    let newValue = '';

    // Navigate the field path to extract values
    const pathParts = path.split('.');
    if (pathParts[0] === 'campaign') {
      const field = pathParts[1];
      if (field.includes('budget')) {
        oldValue = formatFieldValue(operation.old_resource?.campaign?.campaign_budget?.amount_micros);
        newValue = formatFieldValue(operation.new_resource?.campaign?.campaign_budget?.amount_micros);
      } else {
        oldValue = formatFieldValue((operation.old_resource?.campaign as any)?.[field]);
        newValue = formatFieldValue((operation.new_resource?.campaign as any)?.[field]);
      }
    }

    changes.push({ label, oldValue, newValue });
  });

  return changes;
}

function formatMetaChangedFields(operation: any): FormattedFieldChange[] {
  const changes: FormattedFieldChange[] = [];

  if (!operation.extra_info || typeof operation.extra_info !== 'object') {
    return changes;
  }

  // Meta operations typically change only one field at a time
  // Each event_type is specific to a single field change
  const eventType = operation.event_type || '';

  if (eventType.includes('name')) {
    changes.push({
      label: 'Name',
      oldValue: formatFieldValue((operation.extra_info as any).old_name),
      newValue: formatFieldValue((operation.extra_info as any).new_name),
    });
  } else if (eventType.includes('status')) {
    changes.push({
      label: 'Status',
      oldValue: formatFieldValue((operation.extra_info as any).old_status),
      newValue: formatFieldValue((operation.extra_info as any).new_status),
    });
  } else if (eventType.includes('budget')) {
    changes.push({
      label: 'Budget',
      oldValue: formatFieldValue((operation.extra_info as any).old_budget),
      newValue: formatFieldValue((operation.extra_info as any).new_budget),
    });
  }

  return changes;
}
