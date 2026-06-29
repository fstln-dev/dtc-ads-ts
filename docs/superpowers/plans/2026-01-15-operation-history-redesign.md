# Operation History Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign operation history to align with real Google Ads and Meta Ads API field structures, implementing a sidebar UI interaction.

**Architecture:** Platform-specific data types with original field names preserved. UI layer provides unified styling while displaying raw platform data. No abstraction or mapping at data layer.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS, shadcn/ui

---

## File Structure

### New Files to Create

```
lib/types-operations.ts                 # Platform operation type definitions
lib/mock-operations.ts                  # Updated mock data generator
components/operation-history-sidebar/  # Sidebar component directory
  ├── index.tsx                         # Main sidebar component
  ├── header.tsx                        # Header with close button
  ├── filters.tsx                       # Filter controls
  ├── list.tsx                          # Operation list with grouping
  ├── google-operation-item.tsx         # Google operation display
  └── meta-operation-item.tsx          # Meta operation display
components/operation-history-button.tsx # Entry button component
```

### Files to Modify

```
app/campaigns/[id]/page.tsx            # Add operation history button
lib/mock-data.ts                        # Update/remove old operation generation
components/operation-history.tsx       # Deprecate or mark as legacy
```

### Files to Delete (Optional Cleanup)

```
components/operation-history.tsx        # Can remove after migration complete
```

---

## Task 1: Create Platform-Specific Type Definitions

**Files:**
- Create: `lib/types-operations.ts`

- [ ] **Step 1: Write type definitions file**

```typescript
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
```

- [ ] **Step 2: Commit type definitions**

```bash
git add lib/types-operations.ts
git commit -m "feat(types): add platform-specific operation types

- Add GoogleOperation with original Google Ads API fields
- Add MetaOperation with original Meta Ads API fields
- Preserve platform-specific field names and values
- Add UI filter and grouping types

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 2: Create Mock Operation Data Generator

**Files:**
- Create: `lib/mock-operations.ts`

- [ ] **Step 1: Write Google operations generator**

```typescript
// lib/mock-operations.ts

import { GoogleOperation, GoogleResourceChangeOperation, GoogleChangeResourceType, GoogleClientType } from './types-operations';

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
      change_resource_name: `customers/1234567890/campaigns/${campaignId.split('-')[1]}`,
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
  const paths: string[][] = {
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

function generateGoogleCampaign(seed: string): any {
  const statuses = ['ENABLED', 'PAUSED', 'REMOVED'];
  const names = ['Summer Sale 2025', 'Winter Campaign', 'Brand Awareness'];

  return {
    name: seededPick(seed, names),
    status: seededPick(`${seed}-status`, statuses),
    campaign_budget: {
      amount_micros: seededRandomInt(`${seed}-budget`, 50, 200) * 1000000,
    },
  };
}
```

- [ ] **Step 2: Write Meta operations generator**

```typescript
// Add to lib/mock-operations.ts after Google generator

import { MetaOperation, MetaEventType, MetaCategory } from './types-operations';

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
```

- [ ] **Step 3: Add export for unified generator**

```typescript
// Add to end of lib/mock-operations.ts

import { PlatformOperation } from './types-operations';

export function generateMockOperations(campaignId: string, campaignName: string, platform: 'google' | 'meta', count: number = 10): PlatformOperation[] {
  if (platform === 'google') {
    return generateGoogleOperations(campaignId, campaignName, count);
  } else {
    return generateMetaOperations(campaignId, campaignName, count);
  }
}
```

- [ ] **Step 4: Commit mock operations generator**

```bash
git add lib/mock-operations.ts
git commit -m "feat(mock): add platform-specific operation generators

- Add Google operations generator with real API fields
- Add Meta operations generator with real API fields
- Preserve original field names and values
- Add unified generateMockOperations helper

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 3: Create Google Operation Item Component

**Files:**
- Create: `components/google-operation-item.tsx`

- [ ] **Step 1: Write Google operation item component**

```typescript
// components/google-operation-item.tsx

'use client';

import { GoogleOperation } from '@/lib/types-operations';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

interface GoogleOperationItemProps {
  operation: GoogleOperation;
}

export function GoogleOperationItem({ operation }: GoogleOperationItemProps) {
  const getOperationVariant = (op: string) => {
    switch (op) {
      case 'CREATE': return 'default';
      case 'DELETE': return 'destructive';
      default: return 'secondary';
    }
  };

  const getClientVariant = (client: string) => {
    return client === 'GOOGLE_ADS_API' ? 'outline' : 'default';
  };

  return (
    <Card className="p-4 space-y-3">
      {/* Header */}
      <div className="flex justify-between items-start gap-2">
        <div className="flex gap-2 flex-wrap">
          <Badge variant={getOperationVariant(operation.resource_change_operation)}>
            {operation.resource_change_operation}
          </Badge>
          <Badge variant="outline" className="text-xs">
            {operation.change_resource_type}
          </Badge>
        </div>
        <Badge variant={getClientVariant(operation.client_type)} className="text-xs">
          {operation.client_type === 'GOOGLE_ADS_API' ? 'API' : 'Manual'}
        </Badge>
      </div>

      {/* Time & User */}
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">{operation.change_date_time}</span>
        <span className="text-muted-foreground">{operation.user_email}</span>
      </div>

      {/* Resource Name */}
      {operation.display_name && (
        <div className="text-sm">
          <span className="text-muted-foreground">Resource: </span>
          <span className="font-medium">{operation.display_name}</span>
        </div>
      )}

      {/* Changed Fields */}
      <div className="space-y-1">
        <div className="text-sm font-medium">Changed Fields:</div>
        {operation.changed_fields.paths.map((path, idx) => (
          <div key={idx} className="text-sm pl-4 text-muted-foreground">
            • {path}
          </div>
        ))}
      </div>
    </Card>
  );
}
```

- [ ] **Step 2: Commit Google operation item**

```bash
git add components/google-operation-item.tsx
git commit -m "feat(ui): add Google operation item component

- Display original Google Ads API fields
- Show operation type, resource type, client type
- Display changed field paths
- Use unified styling with badges and cards

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 4: Create Meta Operation Item Component

**Files:**
- Create: `components/meta-operation-item.tsx`

- [ ] **Step 1: Write Meta operation item component**

```typescript
// components/meta-operation-item.tsx

'use client';

import { MetaOperation } from '@/lib/types-operations';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

interface MetaOperationItemProps {
  operation: MetaOperation;
}

export function MetaOperationItem({ operation }: MetaOperationItemProps) {
  const getCategoryVariant = (category: string) => {
    switch (category) {
      case 'CAMPAIGN': return 'default';
      case 'AD_SET': return 'secondary';
      case 'AD': return 'outline';
      default: return 'outline';
    }
  };

  const formatEventTime = (timestamp: string) => {
    return timestamp.replace('T', ' ').replace(/\+\d{4}$/, '');
  };

  return (
    <Card className="p-4 space-y-3">
      {/* Header */}
      <div className="flex justify-between items-start gap-2">
        <Badge variant={getCategoryVariant(operation.category)} className="text-xs">
          {operation.category}
        </Badge>
        <span className="text-sm text-muted-foreground">{operation.event_type}</span>
      </div>

      {/* Time & User */}
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">{formatEventTime(operation.event_time)}</span>
        <span className="text-muted-foreground">{operation.actor_name}</span>
      </div>

      {/* Actor Info */}
      <div className="text-sm">
        <span className="text-muted-foreground">Actor ID: </span>
        <span>{operation.actor_id}</span>
      </div>

      {/* Extra Info */}
      {operation.extra_info && typeof operation.extra_info === 'object' && Object.keys(operation.extra_info).length > 0 && (
        <div className="space-y-1">
          <div className="text-sm font-medium">Extra Info:</div>
          {Object.entries(operation.extra_info).map(([key, value]) => (
            <div key={key} className="text-sm pl-4 text-muted-foreground">
              • {key}: {String(value)}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
```

- [ ] **Step 2: Commit Meta operation item**

```bash
git add components/meta-operation-item.tsx
git commit -m "feat(ui): add Meta operation item component

- Display original Meta Ads API fields
- Show category, event type, actor info
- Display extra_info object contents
- Use unified styling with badges and cards

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 5: Create Operation List Component

**Files:**
- Create: `components/operation-history-sidebar/list.tsx`

- [ ] **Step 1: Write operation list component**

```typescript
// components/operation-history-sidebar/list.tsx

'use client';

import { PlatformOperation } from '@/lib/types-operations';
import { GoogleOperationItem } from '@/components/google-operation-item';
import { MetaOperationItem } from '@/components/meta-operation-item';

interface OperationListProps {
  operations: PlatformOperation[];
}

export function OperationList({ operations }: OperationListProps) {
  if (operations.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No operations found
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {operations.map((operation) => (
        <div key={operation.id}>
          {operation.platform === 'google' ? (
            <GoogleOperationItem operation={operation} />
          ) : (
            <MetaOperationItem operation={operation} />
          )}
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Commit operation list**

```bash
git add components/operation-history-sidebar/list.tsx
git commit -m "feat(ui): add operation list component

- Render platform-specific operation items
- Handle empty state
- Use unified styling for both platforms

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 6: Create Sidebar Filter Component

**Files:**
- Create: `components/operation-history-sidebar/filters.tsx'

- [ ] **Step 1: Write filter controls component**

```typescript
// components/operation-history-sidebar/filters.tsx

'use client';

import { OperationFilters } from '@/lib/types-operations';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface OperationFiltersProps {
  filters: OperationFilters;
  onFiltersChange: (filters: OperationFilters) => void;
}

export function OperationFilters({ filters, onFiltersChange }: OperationFiltersProps) {
  return (
    <div className="flex gap-2">
      {/* Date Range */}
      <Select
        value={filters.dateRange}
        onValueChange={(value) => onFiltersChange({ ...filters, dateRange: value as any })}
      >
        <SelectTrigger className="w-[140px]">
          <SelectValue placeholder="Date range" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="today">Today</SelectItem>
          <SelectItem value="yesterday">Yesterday</SelectItem>
          <SelectItem value="7d">Last 7 days</SelectItem>
          <SelectItem value="30d">Last 30 days</SelectItem>
        </SelectContent>
      </Select>

      {/* Platform */}
      <Select
        value={filters.platform}
        onValueChange={(value) => onFiltersChange({ ...filters, platform: value as any })}
      >
        <SelectTrigger className="w-[140px]">
          <SelectValue placeholder="Platform" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Platforms</SelectItem>
          <SelectItem value="google">Google Ads</SelectItem>
          <SelectItem value="meta">Meta Ads</SelectItem>
        </SelectContent>
      </Select>

      {/* Operation Type */}
      <Select
        value={filters.operationType}
        onValueChange={(value) => onFiltersChange({ ...filters, operationType: value as any })}
      >
        <SelectTrigger className="w-[140px]">
          <SelectValue placeholder="Type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Types</SelectItem>
          <SelectItem value="CREATE">Create</SelectItem>
          <SelectItem value="UPDATE">Update</SelectItem>
          <SelectItem value="DELETE">Delete</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
```

- [ ] **Step 2: Commit filter controls**

```bash
git add components/operation-history-sidebar/filters.tsx
git commit -m "feat(ui): add operation filter controls

- Add date range, platform, and operation type filters
- Use shadcn Select components
- Support filter updates via callback

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 7: Create Sidebar Header Component

**Files:**
- Create: `components/operation-history-sidebar/header.tsx`

- [ ] **Step 1: Write sidebar header component**

```typescript
// components/operation-history-sidebar/header.tsx

'use client';

import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SidebarHeaderProps {
  onClose: () => void;
}

export function SidebarHeader({ onClose }: SidebarHeaderProps) {
  return (
    <div className="flex items-center justify-between p-4 border-b">
      <h2 className="text-lg font-semibold">Operation History</h2>
      <Button variant="ghost" size="icon" onClick={onClose}>
        <X className="h-4 w-4" />
      </Button>
    </div>
  );
}
```

- [ ] **Step 2: Commit sidebar header**

```bash
git add components/operation-history-sidebar/header.tsx
git commit -m "feat(ui): add sidebar header component

- Simple header with title and close button
- Use X icon for close action

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 8: Create Main Sidebar Component

**Files:**
- Create: `components/operation-history-sidebar/index.tsx`

- [ ] **Step 1: Write main sidebar component**

```typescript
// components/operation-history-sidebar/index.tsx

'use client';

import { useState, useEffect } from 'react';
import { PlatformOperation, OperationFilters } from '@/lib/types-operations';
import { generateMockOperations } from '@/lib/mock-operations';
import { SidebarHeader } from './header';
import { OperationFilters as FilterControls } from './filters';
import { OperationList } from './list';
import { Card } from '@/components/ui/card';

interface OperationHistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  campaignId: string;
  campaignName: string;
  platform: 'google' | 'meta';
}

export function OperationHistorySidebar({
  isOpen,
  onClose,
  campaignId,
  campaignName,
  platform,
}: OperationHistorySidebarProps) {
  const [operations, setOperations] = useState<PlatformOperation[]>([]);
  const [filters, setFilters] = useState<OperationFilters>({
    dateRange: '7d',
    platform: 'all',
    operationType: 'all',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      // Simulate API call
      setTimeout(() => {
        const mockOps = generateMockOperations(campaignId, campaignName, platform, 20);
        setOperations(mockOps);
        setLoading(false);
      }, 300);
    }
  }, [isOpen, campaignId, campaignName, platform, filters]);

  // Apply filters
  const filteredOperations = operations.filter((op) => {
    if (filters.platform !== 'all' && op.platform !== filters.platform) {
      return false;
    }
    if (filters.operationType !== 'all') {
      if (op.platform === 'google' && op.resource_change_operation !== filters.operationType) {
        return false;
      }
    }
    return true;
  });

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={onClose}
      />

      {/* Sidebar */}
      <div
        className={`
          fixed top-0 right-0 h-full bg-white shadow-xl z-50
          transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}
          w-[500px] max-md:w-full
        `}
      >
        <SidebarHeader onClose={onClose} />

        {/* Filters */}
        <div className="p-4 border-b">
          <FilterControls filters={filters} onFiltersChange={setFilters} />
        </div>

        {/* Operations List */}
        <div className="overflow-y-auto h-[calc(100vh-180px)] p-4">
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : (
            <OperationList operations={filteredOperations} />
          )}
        </div>
      </div>
    </>
  );
}
```

- [ ] **Step 2: Commit main sidebar component**

```bash
git add components/operation-history-sidebar/index.tsx
git commit -m "feat(ui): add main sidebar component

- Combine header, filters, and list into sidebar
- Add slide-in animation with backdrop
- Implement filter logic
- Add loading state
- Responsive width (500px desktop, full mobile)

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 9: Create Operation History Button

**Files:**
- Create: `components/operation-history-button.tsx`

- [ ] **Step 1: Write operation history button component**

```typescript
// components/operation-history-button.tsx

'use client';

import { Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface OperationHistoryButtonProps {
  onClick: () => void;
  hasRecentOperations?: boolean;
  recentCount?: number;
}

export function OperationHistoryButton({
  onClick,
  hasRecentOperations = false,
  recentCount = 0,
}: OperationHistoryButtonProps) {
  return (
    <Button variant="outline" onClick={onClick} className="gap-2">
      <Clock className="h-4 w-4" />
      Operation History
      {hasRecentOperations && recentCount > 0 && (
        <Badge variant="default" className="ml-1">
          {recentCount}
        </Badge>
      )}
    </Button>
  );
}
```

- [ ] **Step 2: Commit operation history button**

```bash
git add components/operation-history-button.tsx
git commit -m "feat(ui): add operation history entry button

- Button with clock icon
- Optional badge for recent operations count
- Outline variant for secondary action

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 10: Integrate Sidebar into Campaign Detail Page

**Files:**
- Modify: `app/campaigns/[id]/page.tsx`

- [ ] **Step 1: Add sidebar state and button to campaign page**

First, read the current campaign page to understand its structure:

```bash
# Read the file to see current implementation
cat app/campaigns/[id]/page.tsx
```

- [ ] **Step 2: Add imports and state**

```typescript
// Add to top of app/campaigns/[id]/page.tsx

import { useState } from 'react';
import { OperationHistorySidebar } from '@/components/operation-history-sidebar';
import { OperationHistoryButton } from '@/components/operation-history-button';
```

- [ ] **Step 3: Add state inside component**

```typescript
// Add inside the campaign detail component
const [sidebarOpen, setSidebarOpen] = useState(false);
```

- [ ] **Step 4: Add button to header section**

```typescript
// Add in the header area where other actions are
<div className="flex items-center gap-2">
  {/* existing buttons */}
  <OperationHistoryButton
    onClick={() => setSidebarOpen(true)}
    hasRecentOperations={campaign.operationHistory?.length > 0}
    recentCount={campaign.operationHistory?.length || 0}
  />
</div>
```

- [ ] **Step 5: Add sidebar component**

```typescript
// Add at the bottom of the component, before closing tags
<OperationHistorySidebar
  isOpen={sidebarOpen}
  onClose={() => setSidebarOpen(false)}
  campaignId={campaign.id}
  campaignName={campaign.name}
  platform={campaign.platform}
/>
```

- [ ] **Step 6: Commit integration**

```bash
git add app/campaigns/[id]/page.tsx
git commit -m "feat(integration): add operation history sidebar to campaign page

- Add operation history button to page header
- Add sidebar state management
- Integrate sidebar component with campaign data
- Pass campaign ID, name, and platform to sidebar

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 11: Update Existing Mock Data Generation

**Files:**
- Modify: `lib/mock-data.ts`

- [ ] **Step 1: Update mock-data imports**

```typescript
// Add to lib/mock-data.ts imports
import { PlatformOperation, GoogleOperation, MetaOperation } from './types-operations';
import { generateMockOperations } from './mock-operations';
```

- [ ] **Step 2: Update Campaign interface operationHistory type**

```typescript
// In lib/mock-data.ts, update the Campaign interface operationHistory type
operationHistory: PlatformOperation[];  // Changed from Operation[]
```

- [ ] **Step 3: Update generateOperationHistory function**

```typescript
// Replace the existing generateOperationHistory function with:
function generateOperationHistory(campaignId: string, campaignStartDate: string, platform: 'google' | 'meta'): PlatformOperation[] {
  const campaignName = `Campaign ${campaignId.split('-')[1]}`;
  return generateMockOperations(campaignId, campaignName, platform, 10);
}
```

- [ ] **Step 4: Update campaign generation call**

```typescript
// In generateCampaign function, update the operationHistory call:
operationHistory: generateOperationHistory(id, startDate, platform),
```

- [ ] **Step 5: Test mock data generation**

```bash
# Run TypeScript check
npx tsc --noEmit

# Or run dev server to verify
npm run dev
```

- [ ] **Step 6: Commit mock data updates**

```bash
git add lib/mock-data.ts
git commit -m "refactor(mock): update mock data to use platform-specific operations

- Import PlatformOperation types
- Use new generateMockOperations function
- Update Campaign operationHistory type
- Pass platform to operation generator

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 12: Deprecate Old Operation History Component

**Files:**
- Modify: `components/operation-history.tsx`

- [ ] **Step 1: Add deprecation notice**

```typescript
// Add to top of components/operation-history.tsx

/**
 * @deprecated Use OperationHistorySidebar instead
 * This component is kept for backward compatibility during migration
 */
```

- [ ] **Step 2: Commit deprecation notice**

```bash
git add components/operation-history.tsx
git commit -m "chore: deprecate old operation history component

- Add deprecation notice
- Keep for backward compatibility during migration
- Use OperationHistorySidebar instead

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 13: Add TypeScript Exports

**Files:**
- Modify: `lib/types-operations.ts`

- [ ] **Step 1: Export types for use in other files**

Ensure all types are properly exported from `lib/types-operations.ts`. The file should already have all exports from Task 1.

- [ ] **Step 2: Verify TypeScript compilation**

```bash
npx tsc --noEmit
```

Expected: No errors

- [ ] **Step 3: Commit exports (if any changes needed)**

```bash
git add lib/types-operations.ts
git commit -m "chore(types): ensure all types are exported

- Verify type exports for component imports
- Add any missing exports

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 14: Final Testing and Verification

**Files:**
- Test: Manual testing in browser

- [ ] **Step 1: Start dev server**

```bash
npm run dev
```

- [ ] **Step 2: Navigate to campaign detail page**

Open browser to: `http://localhost:3000/campaigns/campaign-1`

- [ ] **Step 3: Verify operation history button is visible**

Expected: Button with clock icon and "Operation History" text in page header

- [ ] **Step 4: Click operation history button**

Expected:
- Sidebar slides in from right
- Backdrop appears
- Operations load and display

- [ ] **Step 5: Verify Google operations display correctly**

Expected for Google campaigns:
- Shows change_date_time
- Shows user_email
- Shows client_type
- Shows changed_fields paths
- Shows original field names (ENABLED, PAUSED, etc.)

- [ ] **Step 6: Verify Meta operations display correctly**

Expected for Meta campaigns:
- Shows event_time
- Shows actor_name
- Shows category
- Shows extra_info
- Shows original field names (ACTIVE, PAUSED, etc.)

- [ ] **Step 7: Test filters work**

Expected: Changing date range, platform, or operation type filters the operations list

- [ ] **Step 8: Test close functionality**

Expected:
- Click × button closes sidebar
- Click backdrop closes sidebar
- Pressing ESC closes sidebar
- Animation is smooth

- [ ] **Step 9: Test responsive design**

Resize browser window to test:
- Desktop (>1024px): 500px sidebar
- Tablet (768-1024px): Should show responsive layout
- Mobile (<768px): Full-width sidebar

- [ ] **Step 10: Check for TypeScript errors**

```bash
npx tsc --noEmit
```

Expected: No errors

- [ ] **Step 11: Commit final fixes (if any)**

```bash
git add .
git commit -m "fix: address issues from final testing

- Fix any issues found during manual testing
- Ensure all functionality works as expected
- Verify responsive design

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Task 15: Documentation and Cleanup

**Files:**
- Create/Update: README files

- [ ] **Step 1: Update project README (if needed)**

Add a note about the operation history redesign if relevant to the project documentation.

- [ ] **Step 2: Commit documentation updates**

```bash
git add README.md README_DEMO.md docs/
git commit -m "docs: update documentation for operation history redesign

- Document new sidebar interaction
- Note platform-specific data structures
- Update component usage examples

Co-Authored-By: Claude Sonnet 4.5 <noreply@anthropic.com>"
```

---

## Success Criteria Verification

After completing all tasks, verify:

- ✅ All files created/modified as specified
- ✅ No TypeScript compilation errors
- ✅ Dev server runs without errors
- ✅ Operation history button visible on campaign pages
- ✅ Sidebar opens/closes with smooth animation
- ✅ Google operations display with original fields
- ✅ Meta operations display with original fields
- ✅ Filters work correctly
- ✅ Responsive design works on mobile/tablet/desktop
- ✅ No console errors in browser

---

## Next Steps

After implementation:

1. **Optional cleanup**: Remove old `components/operation-history.tsx` if no longer needed
2. **Performance testing**: Test with 1000+ operations to verify performance
3. **Accessibility audit**: Ensure keyboard navigation and ARIA labels are complete
4. **Future enhancements**: Consider adding export, operation comparison, or real-time updates (see spec Section 8)
