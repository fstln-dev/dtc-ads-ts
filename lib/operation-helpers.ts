// lib/operation-helpers.ts
// Helper functions to normalize platform-specific operations

import { PlatformOperation, GoogleOperation, MetaOperation } from './types-operations';

/**
 * Get the timestamp from a platform operation
 */
export function getOperationTimestamp(op: PlatformOperation): string {
  if (op.platform === 'google') {
    return (op as GoogleOperation).change_date_time;
  } else {
    return (op as MetaOperation).event_time;
  }
}

/**
 * Get user email from a platform operation
 */
export function getOperationUserEmail(op: PlatformOperation): string {
  if (op.platform === 'google') {
    return (op as GoogleOperation).user_email;
  } else {
    const metaOp = op as MetaOperation;
    return metaOp.actor_email || `${metaOp.actor_id}@facebook.com`;
  }
}

/**
 * Get user name from a platform operation
 */
export function getOperationUserName(op: PlatformOperation): string {
  if (op.platform === 'google') {
    // For Google, extract name from email or use a default
    const email = (op as GoogleOperation).user_email;
    const namePart = email.split('@')[0];
    return namePart
      .split('.')
      .map(part => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  } else {
    return (op as MetaOperation).actor_name;
  }
}

/**
 * Get resource name from a platform operation
 */
export function getOperationResourceName(op: PlatformOperation): string {
  return op.display_name || 'Unknown Resource';
}

/**
 * Get resource type from a platform operation
 */
export function getOperationResourceType(op: PlatformOperation): string {
  if (op.platform === 'google') {
    return (op as GoogleOperation).change_resource_type;
  } else {
    return (op as MetaOperation).category;
  }
}

/**
 * Get changed fields from a platform operation
 */
export function getOperationChangedFields(op: PlatformOperation): any[] {
  if (op.platform === 'google') {
    return (op as GoogleOperation).changed_fields.paths;
  } else {
    const metaOp = op as MetaOperation;
    if (typeof metaOp.extra_info === 'object' && metaOp.extra_info !== null) {
      return Object.entries(metaOp.extra_info).map(([key, value]) => ({
        key,
        value,
      }));
    }
    return [];
  }
}
