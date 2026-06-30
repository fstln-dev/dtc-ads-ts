# Operation History Redesign - Design Specification

**Date:** 2026-01-15
**Status:** Ready for Planning
**Author:** Claude Sonnet

---

## 1. Background and Objectives

### Current State
The ad monitoring platform demo currently displays operation history directly on campaign detail pages using a generic data structure that doesn't reflect real advertising platform APIs.

### Objectives
1. Align demo data fields with real Google Ads API and Meta Ads API field structures
2. Preserve original platform-specific field names and values (no abstraction/mapping)
3. Redesign UI interaction using a sidebar for better space utilization
4. Maintain unified UI styling across platforms while displaying platform-specific data

### Key Design Decisions
- **No platform abstraction** - Each platform uses its own data structure with original field names
- **UI layer only handles styling** - Same component styling, but displays raw platform data
- **Sidebar interaction** - Operation history accessed via button, shown in slide-out sidebar

---

## 2. Real API Field Analysis

### Google Ads API - Change Event Fields

Based on [Google Ads Change Event Documentation](https://developers.google.com/google-ads/api/docs/change-event):

```typescript
{
  resource_name: string;              // "customers/123/changeEvents/456"
  change_date_time: string;           // "2025-01-15 10:30:00"
  change_resource_name: string;       // "customers/123/campaigns/456"
  user_email: string;                 // "user@company.com"
  client_type: enum;                  // "GOOGLE_ADS_API" | "GOOGLE_ADS_WEB_CLIENT"
  change_resource_type: enum;         // "CAMPAIGN" | "AD_GROUP" | "AD_GROUP_AD" | "CAMPAIGN_BUDGET"
  resource_change_operation: enum;   // "CREATE" | "UPDATE" | "DELETE"
  old_resource: object;               // { campaign: {...} } or { ad_group: {...} }
  new_resource: object;               // { campaign: {...} } or { ad_group: {...} }
  changed_fields: {                   // FieldMask object
    paths: string[];                  // ["campaign.status", "campaign.campaign_budget.amount_micros"]
  }
}
```

**Key Characteristics:**
- Time format: `"YYYY-MM-DD HH:MM:SS"`
- Status values: `"ENABLED"`, `"PAUSED"`, `"REMOVED"`
- Currency: Micro units (1 USD = 1,000,000 micros)
- Field paths: Dot notation (e.g., `campaign.campaign_budget.amount_micros`)

### Meta Ads API - Activity Fields

Based on [Meta Ads Activity Documentation](https://developers.facebook.com/docs/graph-api/reference/ad-campaign/activities/):

```typescript
{
  event_time: string;                 // "2025-01-15T10:30:00+0000"
  event_type: string;                 // "create_campaign" | "update_campaign_name"
  actor_id: string;                   // "1234567890"
  actor_name: string;                 // "John Doe"
  category: enum;                     // "CAMPAIGN" | "AD_SET" | "AD" | "BUDGET" | "TARGETING"
  extra_info: string | object;        // Additional details
}
```

**Key Characteristics:**
- Time format: ISO 8601 with timezone (`YYYY-MM-DDTHH:MM:SS+ZZZZ`)
- Status values: `"ACTIVE"`, `"PAUSED"`, `"ARCHIVED"`, `"DELETED"`
- Currency: Standard USD
- Event types: Descriptive strings like `"update_campaign_name"`

---

## 3. Data Structure Design

### Design Principle
Each platform maintains its original data structure. No cross-platform mapping or abstraction at the data layer.

### Google Ads Operation Type

```typescript
// lib/types-operations.ts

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
}

export type GoogleChangeResourceType =
  | 'AD'
  | 'AD_GROUP'
  | 'AD_GROUP_AD'
  | 'CAMPAIGN'
  | 'CAMPAIGN_BUDGET'
  | 'AD_GROUP_CRITERION'
  | 'CAMPAIGN_CRITERION';

export type GoogleResourceChangeOperation =
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE';

export type GoogleClientType =
  | 'GOOGLE_ADS_API'
  | 'GOOGLE_ADS_WEB_CLIENT';

export interface GoogleFieldMask {
  paths: string[];
}

export interface GoogleChangedResource {
  campaign?: {
    resource_name?: string;
    id?: string;
    name?: string;
    status?: 'ENABLED' | 'PAUSED' | 'REMOVED';
    campaign_budget?: {
      amount_micros?: number;
    };
    bidding_strategy?: string;
    start_date?: string;
    end_date?: string;
  };
  ad_group?: {
    resource_name?: string;
    name?: string;
    status?: 'ENABLED' | 'PAUSED' | 'REMOVED';
    cpc_bid_micros?: number;
    target_cpa_micros?: number;
  };
  ad_group_ad?: {
    ad?: {
      name?: string;
      status?: 'ENABLED' | 'PAUSED' | 'REMOVED';
      final_urls?: string[];
    };
  };
}
```

### Meta Ads Operation Type

```typescript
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
  extra_info: MetaExtraInfo;
}

export type MetaEventType =
  | 'create_campaign'
  | 'update_campaign_name'
  | 'update_campaign_run_status'
  | 'create_ad_set'
  | 'update_ad_set_bidding'
  | 'update_ad_set_target_spec'
  | 'update_ad_set_budget'
  | 'create_ad'
  | 'update_ad_creative'
  | 'update_ad_run_status'
  | 'create_audience'
  | 'delete_audience';

export type MetaCategory =
  | 'CAMPAIGN'
  | 'AD_SET'
  | 'AD'
  | 'BUDGET'
  | 'TARGETING'
  | 'BID'
  | 'STATUS';

export type MetaExtraInfo = {
  old_name?: string;
  new_name?: string;
  old_status?: string;
  new_status?: string;
  old_budget?: number;
  new_budget?: number;
} | string;
```

### Union Type

```typescript
export type PlatformOperation = GoogleOperation | MetaOperation;
```

### Demo Display Helpers (Optional)

For demo purposes only, these helper fields can be added to improve UX:

```typescript
// These are NOT real API fields, added for demo display
interface DemoDisplayHelpers {
  display_name?: string;        // Friendly resource name
  batch_id?: string;            // Group simultaneous operations
}
```

---

## 4. UI Sidebar Interaction Design

### 4.1 Entry Point

**Location:** Top-right corner of campaign detail page

**Button Design:**
```typescript
<Button variant="secondary" className="gap-2">
  <ClockIcon className="h-4 w-4" />
  Operation History
  {hasRecentOperations && (
    <Badge variant="danger" className="ml-1">3</Badge>
  )}
</Button>
```

**Visual:**
```
┌──────────────────────────────────────────────────┐
│  Campaign Details                    [🕐 操作历史] │
└──────────────────────────────────────────────────┘
```

### 4.2 Sidebar Layout

**Width:**
- Desktop (>1024px): 500px
- Tablet (768-1024px): 400px
- Mobile (<768px): Full width

**Structure:**
```
┌─────────────────────────────────────────────────┐
│  Operation History                    [×] [🔍] │
├─────────────────────────────────────────────────┤
│  Filters:                                     │
│  [Date ▼] [Platform ▼] [Type ▼]             │
├─────────────────────────────────────────────────┤
│  ┌───────────────────────────────────────────┐ │
│  │ Today - Jan 15                             │ │
│  ├───────────────────────────────────────────┤ │
│  │ 🕐 10:30  Alice Chen                [API] │ │
│  │    Updated Campaign                        │ │
│  │    Resource: Summer Sale Campaign 2025      │ │
│  │    Fields:                                  │ │
│  │    • campaign.status: PAUSED → ENABLED      │ │
│  │    • campaign.campaign_budget...            │ │
│  │                                            │ │
│  │ 🕐 09:15  Bob Smith              [Manual] │ │
│  │    Updated Ad Group                        │ │
│  │    ...                                     │ │
│  └───────────────────────────────────────────┘ │
│                                                │
│  ┌───────────────────────────────────────────┐ │
│  │ Yesterday - Jan 14                          │ │
│  ├───────────────────────────────────────────┤ │
│  │ ...                                        │ │
│  └───────────────────────────────────────────┘ │
│                                                │
│  [Load More...]                                │
└─────────────────────────────────────────────────┘
```

### 4.3 Interaction Behaviors

**Open Sidebar:**
1. User clicks "Operation History" button
2. Sidebar slides in from right (300ms ease-in-out)
3. Backdrop overlay appears (semi-transparent black)
4. Button becomes active/highlighted state
5. Operations data loads (if not cached)

**Close Sidebar:**
1. Click × button
2. OR click backdrop overlay
3. OR press ESC key
4. Sidebar slides out to right (300ms)
5. Backdrop fades out
6. Button returns to normal state

**Loading Data:**
- Initial load: First 50 operations
- Scroll to bottom: Load next 50 (infinite scroll)
- Filter change: Reload data with new filters

**Filters:**
- Date Range: Today / Yesterday / Last 7 Days / Last 30 Days / Custom
- Platform: All / Google Ads / Meta Ads
- Operation Type: All / Create / Update / Delete
- Resource Type: All / Campaign / Ad Group / Ad / Budget

**Search:**
- Search by user name/email
- Search by resource name
- Real-time filtering

### 4.4 Operation Item Display

**Google Operation Item:**
```typescript
<div className="border rounded-lg p-4 space-y-2">
  {/* Header */}
  <div className="flex justify-between items-start">
    <div className="flex gap-2">
      <Badge variant={operationTypeVariant}>{operation.resource_change_operation}</Badge>
      <span className="text-sm text-gray-600">{operation.change_resource_type}</span>
    </div>
    <Badge variant="outline">{operation.client_type}</Badge>
  </div>

  {/* Time & User */}
  <div className="flex justify-between text-sm">
    <span className="text-gray-500">{operation.change_date_time}</span>
    <span className="text-gray-600">{operation.user_email}</span>
  </div>

  {/* Resource */}
  <div className="text-sm">
    <span className="text-gray-500">Resource: </span>
    <span className="font-medium">{operation.change_resource_name}</span>
  </div>

  {/* Changed Fields */}
  <div className="space-y-1">
    <div className="text-sm font-medium">Changed Fields:</div>
    {operation.changed_fields.paths.map(path => (
      <div key={path} className="text-sm pl-4 text-gray-600">
        • {path}
      </div>
    ))}
  </div>
</div>
```

**Meta Operation Item:**
```typescript
<div className="border rounded-lg p-4 space-y-2">
  {/* Header */}
  <div className="flex justify-between items-start">
    <Badge variant="outline">{operation.category}</Badge>
    <span className="text-sm text-gray-600">{operation.event_type}</span>
  </div>

  {/* Time & User */}
  <div className="flex justify-between text-sm">
    <span className="text-gray-500">{operation.event_time}</span>
    <span className="text-gray-600">{operation.actor_name}</span>
  </div>

  {/* Actor Info */}
  <div className="text-sm">
    <span className="text-gray-500">Actor ID: </span>
    <span>{operation.actor_id}</span>
  </div>

  {/* Extra Info */}
  {typeof operation.extra_info === 'object' && (
    <div className="space-y-1">
      <div className="text-sm font-medium">Extra Info:</div>
      {Object.entries(operation.extra_info).map(([key, value]) => (
        <div key={key} className="text-sm pl-4 text-gray-600">
          • {key}: {value}
        </div>
      ))}
    </div>
  )}
</div>
```

### 4.5 Responsive Design

**Breakpoints:**
- Mobile (<768px): Full-width sidebar
- Tablet (768-1024px): 400px sidebar
- Desktop (>1024px): 500px sidebar

**Mobile Adaptations:**
- Sidebar takes 100% width
- Filters stack vertically
- Close button always visible
- Touch-friendly spacing

---

## 5. Implementation Overview

### 5.1 Component Structure

```
components/
├── operation-history-sidebar.tsx       # Main sidebar component
├── operation-history-button.tsx        # Entry button
├── google-operation-item.tsx           # Google operation display
├── meta-operation-item.tsx            # Meta operation display
├── operation-filters.tsx               # Filter controls
└── operation-list.tsx                  # Operation list with grouping
```

### 5.2 Data Flow

```
1. User clicks "Operation History" button
2. OperationHistorySidebar opens
3. useEffect triggers data fetch based on campaignId and filters
4. fetchOperations(campaignId, filters) → PlatformOperation[]
5. Operations grouped by date and displayed
6. User changes filters → refetch → re-render
7. User closes sidebar → state preserved (optional)
```

### 5.3 State Management

```typescript
interface OperationHistoryState {
  isOpen: boolean;
  operations: PlatformOperation[];
  filters: {
    dateRange: string;
    platform: 'all' | 'google' | 'meta';
    operationType: 'all' | 'CREATE' | 'UPDATE' | 'DELETE';
  };
  loading: boolean;
  hasMore: boolean;
}
```

### 5.4 Key Features

**Grouping:**
- Operations grouped by date (Today, Yesterday, Older)
- Date headers visually distinct
- Sorted by time descending within each group

**Filtering:**
- Real-time filter updates
- Filter combination (AND logic)
- Clear filters button

**Loading States:**
- Initial skeleton loading
- Infinite scroll with loading indicator
- Error handling with retry

**Performance:**
- Memoized operation items
- Virtual scrolling for large lists (optional)
- Debounced search input

---

## 6. File Changes Checklist

### New Files

```
lib/types-operations.ts              # Platform operation type definitions
components/operation-history-sidebar.tsx
components/operation-history-button.tsx
components/google-operation-item.tsx
components/meta-operation-item.tsx
components/operation-filters.tsx
components/operation-list.tsx
lib/mock-operations.ts              # Updated mock data generator
```

### Modified Files

```
app/campaigns/[id]/page.tsx         # Add operation history button
lib/mock-data.ts                    # Update operation generation
lib/types.ts                        # May deprecate old Operation type
components/operation-history.tsx    # Deprecate or remove old component
```

### Data Migration

**Old Type (to be deprecated):**
```typescript
interface Operation {
  changeDateTime: string;        // Non-standard field name
  changeResourceType: string;
  resourceName: string;
  changedFields: ChangedField[];
  userEmail: string;
}
```

**New Types (platform-specific):**
- Use `GoogleOperation` for Google campaigns
- Use `MetaOperation` for Meta campaigns
- Union type `PlatformOperation` for handling both

---

## 7. Success Criteria

### Functional Requirements
- ✅ Operation data fields match real API structures
- ✅ Sidebar opens/closes with smooth animation
- ✅ Filters work correctly (date, platform, type)
- ✅ Both Google and Meta operations display with original fields
- ✅ Responsive design works on mobile/tablet/desktop

### Non-Functional Requirements
- ✅ Smooth animations (300ms transitions)
- ✅ No performance degradation with 1000+ operations
- ✅ Accessible (keyboard navigation, ARIA labels)
- ✅ Type safety maintained throughout

### User Experience
- ✅ Intuitive button placement
- ✅ Clear visual hierarchy in sidebar
- ✅ Easy to filter and find operations
- ✅ Platform differences visually clear but not confusing

---

## 8. Future Enhancements (Out of Scope)

- Export operation history (CSV/Excel)
- Operation comparison tool
- Operation undo functionality
- Real-time operation updates via WebSocket
- Operation analytics and insights
- Bulk operation review/approval

---

**End of Design Specification**
