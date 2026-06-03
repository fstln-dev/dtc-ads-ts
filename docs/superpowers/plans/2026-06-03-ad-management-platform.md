# Ad Management Platform Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a high-fidelity prototype of a cross-channel advertising management platform for Google and Meta ads with campaign listing and detail views.

**Architecture:** Single-page application using Next.js 14+ App Router with shadcn/ui components. Left sidebar navigation with main content area displaying campaign data tables and detail pages with charts. Mock data simulates real API responses.

**Tech Stack:** Next.js 14+ (App Router), TypeScript, Tailwind CSS, shadcn/ui, Recharts (for charts), Lucide React (icons)

---

## File Structure

### New Project Files
```
ad-management-platform/
├── app/
│   ├── layout.tsx              # Root layout with sidebar navigation
│   ├── page.tsx                # Home page (redirect to /campaigns)
│   ├── campaigns/
│   │   ├── page.tsx            # Campaign listing page
│   │   └── [id]/
│   │       └── page.tsx        # Campaign detail page
│   └── globals.css             # Global styles
├── components/
│   ├── sidebar.tsx             # Sidebar navigation component
│   ├── campaign-table.tsx      # Campaign data table
│   ├── campaign-filters.tsx    # Filter controls
│   ├── metric-cards.tsx       # Top metric cards
│   ├── trend-chart.tsx        # Line chart for trends
│   ├── campaign-details.tsx   # Campaign detail sections
│   └── creative-card.tsx      # Ad creative preview card
├── lib/
│   ├── mock-data.ts           # Mock campaign data generator
│   └── types.ts               # TypeScript interfaces
├── public/
│   └── images/                # Placeholder images for creatives
├── next.config.js            # Next.js configuration
├── tailwind.config.ts        # Tailwind configuration
├── tsconfig.json             # TypeScript configuration
├── package.json              # Dependencies
└── docs/
    └── superpowers/
        └── plans/
            └── 2026-06-03-ad-management-platform.md
```

---

## Task 1: Initialize Next.js Project with Dependencies

**Files:**
- Create: `package.json`
- Create: `next.config.js`
- Create: `tsconfig.json`
- Create: `tailwind.config.ts`
- Create: `app/globals.css`

- [ ] **Step 1: Initialize Next.js project**

Run in project directory `/Users/lx/ad-management-platform`:

```bash
npx create-next-app@latest . --typescript --tailwind --app --no-src-dir --import-alias "@/*" --no-git
```

Expected: Creates base Next.js project structure

- [ ] **Step 2: Install additional dependencies**

```bash
npm install recharts lucide-react date-fns clsx tailwind-merge
npm install -D @types/node
```

Expected: Packages installed successfully

- [ ] **Step 3: Initialize shadcn/ui**

```bash
npx shadcn@latest init --yes --defaults
```

Expected: Creates `components.json` and configures shadcn/ui

- [ ] **Step 4: Install required shadcn/ui components**

```bash
npx shadcn@latest add button card table badge select input separator scroll-area skeleton tooltip
```

Expected: Component files created in `components/ui/`

- [ ] **Step 5: Commit initial setup**

```bash
git add .
git commit -m "feat: initialize Next.js project with shadcn/ui"
```

Expected: Clean commit with base project structure

---

## Task 2: Define TypeScript Types

**Files:**
- Create: `lib/types.ts`

- [ ] **Step 1: Create type definitions**

```typescript
// lib/types.ts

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
```

Expected: File created with all type definitions

- [ ] **Step 2: Commit types**

```bash
git add lib/types.ts
git commit -m "feat: define TypeScript types for campaigns"
```

Expected: Commit successful

---

## Task 3: Create Mock Data Generator

**Files:**
- Create: `lib/mock-data.ts`

- [ ] **Step 1: Create mock data generator**

```typescript
// lib/mock-data.ts
import { Campaign, Platform, CampaignStatus, DailyStats, Creative } from './types';

function randomDate(start: Date, end: Date): string {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime())).toISOString().split('T')[0];
}

function generateDailyStats(startDate: string, days: number): DailyStats[] {
  const stats: DailyStats[] = [];
  const start = new Date(startDate);

  for (let i = 0; i < days; i++) {
    const date = new Date(start);
    date.setDate(date.getDate() + i);

    const impressions = Math.floor(Math.random() * 50000) + 1000;
    const clicks = Math.floor(impressions * (Math.random() * 0.1 + 0.01));
    const spent = clicks * (Math.random() * 2 + 0.5);
    const conversions = Math.floor(clicks * (Math.random() * 0.3 + 0.05));

    stats.push({
      date: date.toISOString().split('T')[0],
      spent: Math.round(spent * 100) / 100,
      impressions,
      clicks,
      conversions,
      ctr: Math.round((clicks / impressions) * 1000) / 10,
      cpa: conversions > 0 ? Math.round((spent / conversions) * 100) / 100 : 0,
      roas: conversions > 0 ? Math.round((conversions * 50 / spent) * 100) / 100 : 0,
    });
  }

  return stats;
}

function generateCreatives(count: number): Creative[] {
  const creatives: Creative[] = [];
  const images = [
    'https://placehold.co/400x400/e2e8f0/64748b?text=Ad+1',
    'https://placehold.co/400x400/e2e8f0/64748b?text=Ad+2',
    'https://placehold.co/400x400/e2e8f0/64748b?text=Ad+3',
  ];

  for (let i = 0; i < count; i++) {
    creatives.push({
      id: `creative-${i}`,
      type: 'image',
      imageUrl: images[i % images.length],
      previewText: `Preview text ${i + 1}`,
      headline: `Headline ${i + 1} - Limited Time Offer`,
      description: `Description text for ad creative ${i + 1}. Shop now and save big!`,
    });
  }

  return creatives;
}

function generateCampaign(id: number, platform: Platform): Campaign {
  const status: CampaignStatus[] = ['active', 'paused', 'ended'];
  const objectives = ['Conversions', 'Traffic', 'Awareness', 'Leads'];
  const bidStrategies = ['Lowest Cost', 'Target Cost', 'Bid Cap'];
  const locationsList = [
    ['United States', 'Canada'],
    ['United Kingdom', 'Germany', 'France'],
    ['Australia', 'New Zealand'],
    ['Japan', 'South Korea'],
  ];

  const startDate = randomDate(new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), new Date(Date.now() - 10 * 24 * 60 * 60 * 1000));
  const statusValue = status[Math.floor(Math.random() * status.length)];
  const isEnded = statusValue === 'ended';
  const endDate = isEnded ? randomDate(new Date(startDate), new Date()) : null;

  const impressions = Math.floor(Math.random() * 500000) + 10000;
  const clicks = Math.floor(impressions * (Math.random() * 0.08 + 0.01));
  const spent = clicks * (Math.random() * 3 + 0.5);
  const conversions = Math.floor(clicks * (Math.random() * 0.25 + 0.02));

  return {
    id: `campaign-${id}`,
    name: `${platform === 'google' ? 'Google' : 'Meta'} - Campaign ${id}`,
    platform,
    status: statusValue,
    budget: Math.floor(Math.random() * 2000) + 100,
    spent: Math.round(spent * 100) / 100,
    impressions,
    clicks,
    conversions,
    ctr: Math.round((clicks / impressions) * 1000) / 10,
    cpa: conversions > 0 ? Math.round((spent / conversions) * 100) / 100 : 0,
    roas: conversions > 0 ? Math.round((conversions * 50 / spent) * 100) / 100 : 0,
    startDate,
    endDate: endDate,
    objective: objectives[Math.floor(Math.random() * objectives.length)],
    targetAudience: `Users aged ${Math.floor(Math.random() * 30) + 18}-${Math.floor(Math.random() * 30) + 35}, interested in shopping, technology`,
    locations: locationsList[Math.floor(Math.random() * locationsList.length)],
    bidStrategy: bidStrategies[Math.floor(Math.random() * bidStrategies.length)],
    creatives: generateCreatives(Math.floor(Math.random() * 3) + 1),
    dailyStats: generateDailyStats(startDate, 30),
  };
}

export function generateMockCampaigns(count: number = 40): Campaign[] {
  const campaigns: Campaign[] = [];

  for (let i = 1; i <= count; i++) {
    const platform: Platform = i % 2 === 0 ? 'google' : 'meta';
    campaigns.push(generateCampaign(i, platform));
  }

  return campaigns.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
}

export const mockCampaigns = generateMockCampaigns(40);
```

Expected: Mock data generator created

- [ ] **Step 2: Commit mock data**

```bash
git add lib/mock-data.ts
git commit -m "feat: add mock campaign data generator"
```

Expected: Commit successful

---

## Task 4: Create Sidebar Navigation Component

**Files:**
- Create: `components/sidebar.tsx`

- [ ] **Step 1: Create sidebar component**

```typescript
// components/sidebar.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Megaphone, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Campaigns', href: '/campaigns', icon: Megaphone },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex h-screen w-64 flex-col bg-gray-900">
      <div className="flex h-16 items-center px-6">
        <h1 className="text-xl font-bold text-white">Ad Manager</h1>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navigation.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-gray-800 text-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
```

Expected: Sidebar component created with navigation

- [ ] **Step 2: Commit sidebar**

```bash
git add components/sidebar.tsx
git commit -m "feat: add sidebar navigation component"
```

Expected: Commit successful

---

## Task 5: Create Root Layout

**Files:**
- Create: `app/layout.tsx`

- [ ] **Step 1: Create root layout**

```typescript
// app/layout.tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Sidebar } from '@/components/sidebar';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Ad Management Platform',
  description: 'Cross-channel advertising management for Google and Meta',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="flex">
          <Sidebar />
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
```

Expected: Root layout created with sidebar

- [ ] **Step 2: Commit layout**

```bash
git add app/layout.tsx
git commit -m "feat: add root layout with sidebar"
```

Expected: Commit successful

---

## Task 6: Create Home Page

**Files:**
- Create: `app/page.tsx`

- [ ] **Step 1: Create redirect page**

```typescript
// app/page.tsx
import { redirect } from 'next/navigation';

export default function HomePage() {
  redirect('/campaigns');
}
```

Expected: Home page redirects to campaigns

- [ ] **Step 2: Commit home page**

```bash
git add app/page.tsx
git commit -m "feat: add home page redirect"
```

Expected: Commit successful

---

## Task 7: Create Campaign Filters Component

**Files:**
- Create: `components/campaign-filters.tsx`

- [ ] **Step 1: Create filters component**

```typescript
// components/campaign-filters.tsx
'use client';

import { Platform, CampaignStatus } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface CampaignFiltersProps {
  selectedPlatform: Platform | 'all';
  selectedStatus: CampaignStatus | 'all';
  onPlatformChange: (platform: Platform | 'all') => void;
  onStatusChange: (status: CampaignStatus | 'all') => void;
}

const platforms: { value: Platform | 'all'; label: string }[] = [
  { value: 'all', label: 'All Platforms' },
  { value: 'google', label: 'Google' },
  { value: 'meta', label: 'Meta' },
];

const statuses: { value: CampaignStatus | 'all'; label: string; color: string }[] = [
  { value: 'all', label: 'All Status', color: 'default' },
  { value: 'active', label: 'Active', color: 'bg-green-100 text-green-800 hover:bg-green-200' },
  { value: 'paused', label: 'Paused', color: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200' },
  { value: 'ended', label: 'Ended', color: 'bg-gray-100 text-gray-800 hover:bg-gray-200' },
];

export function CampaignFilters({
  selectedPlatform,
  selectedStatus,
  onPlatformChange,
  onStatusChange,
}: CampaignFiltersProps) {
  return (
    <div className="flex flex-wrap gap-4">
      <div className="flex gap-2">
        <span className="text-sm font-medium text-gray-700 self-center">Platform:</span>
        {platforms.map((platform) => (
          <Button
            key={platform.value}
            variant={selectedPlatform === platform.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => onPlatformChange(platform.value)}
          >
            {platform.label}
          </Button>
        ))}
      </div>

      <div className="flex gap-2">
        <span className="text-sm font-medium text-gray-700 self-center">Status:</span>
        {statuses.map((status) => (
          <Button
            key={status.value}
            variant={selectedStatus === status.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => onStatusChange(status.value)}
            className={selectedStatus === status.value && status.value !== 'all' ? status.color : ''}
          >
            {status.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
```

Expected: Filters component created

- [ ] **Step 2: Commit filters**

```bash
git add components/campaign-filters.tsx
git commit -m "feat: add campaign filters component"
```

Expected: Commit successful

---

## Task 8: Create Campaign Table Component

**Files:**
- Create: `components/campaign-table.tsx`

- [ ] **Step 1: Create table component**

```typescript
// components/campaign-table.tsx
'use client';

import Link from 'next/link';
import { Campaign } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface CampaignTableProps {
  campaigns: Campaign[];
}

const statusColors: Record<Campaign['status'], string> = {
  active: 'bg-green-100 text-green-800 hover:bg-green-200',
  paused: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200',
  ended: 'bg-gray-100 text-gray-800 hover:bg-gray-200',
};

const platformIcons: Record<Campaign['platform'], string> = {
  google: '🔵',
  meta: '📘',
};

export function CampaignTable({ campaigns }: CampaignTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Campaign Name</TableHead>
            <TableHead>Platform</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Budget</TableHead>
            <TableHead className="text-right">Spent</TableHead>
            <TableHead className="text-right">Impressions</TableHead>
            <TableHead className="text-right">Clicks</TableHead>
            <TableHead className="text-right">CTR</TableHead>
            <TableHead className="text-right">Conversions</TableHead>
            <TableHead className="text-right">CPA</TableHead>
            <TableHead className="text-right">ROAS</TableHead>
            <TableHead>Date Range</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {campaigns.map((campaign) => (
            <TableRow key={campaign.id}>
              <TableCell className="font-medium">
                <Link
                  href={`/campaigns/${campaign.id}`}
                  className="text-blue-600 hover:text-blue-800 hover:underline"
                >
                  {campaign.name}
                </Link>
              </TableCell>
              <TableCell>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger>
                      <span className="text-2xl">{platformIcons[campaign.platform]}</span>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="capitalize">{campaign.platform}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </TableCell>
              <TableCell>
                <Badge className={statusColors[campaign.status]}>
                  {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                </Badge>
              </TableCell>
              <TableCell className="text-right">${campaign.budget}</TableCell>
              <TableCell className="text-right">${campaign.spent.toFixed(2)}</TableCell>
              <TableCell className="text-right">{campaign.impressions.toLocaleString()}</TableCell>
              <TableCell className="text-right">{campaign.clicks.toLocaleString()}</TableCell>
              <TableCell className="text-right">{campaign.ctr}%</TableCell>
              <TableCell className="text-right">{campaign.conversions}</TableCell>
              <TableCell className="text-right">${campaign.cpa.toFixed(2)}</TableCell>
              <TableCell className="text-right">{campaign.roas}x</TableCell>
              <TableCell className="text-sm">
                {new Date(campaign.startDate).toLocaleDateString()}
                {campaign.endDate && ` - ${new Date(campaign.endDate).toLocaleDateString()}`}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
```

Expected: Table component created with all fields

- [ ] **Step 2: Commit table**

```bash
git add components/campaign-table.tsx
git commit -m "feat: add campaign table component"
```

Expected: Commit successful

---

## Task 9: Create Campaigns Page

**Files:**
- Create: `app/campaigns/page.tsx`

- [ ] **Step 1: Create campaigns listing page**

```typescript
// app/campaigns/page.tsx
'use client';

import { useState, useMemo } from 'react';
import { mockCampaigns } from '@/lib/mock-data';
import { Campaign, Platform, CampaignStatus } from '@/lib/types';
import { CampaignFilters } from '@/components/campaign-filters';
import { CampaignTable } from '@/components/campaign-table';

export default function CampaignsPage() {
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | 'all'>('all');
  const [selectedStatus, setSelectedStatus] = useState<CampaignStatus | 'all'>('all');

  const filteredCampaigns = useMemo(() => {
    return mockCampaigns.filter((campaign) => {
      const platformMatch = selectedPlatform === 'all' || campaign.platform === selectedPlatform;
      const statusMatch = selectedStatus === 'all' || campaign.status === selectedStatus;
      return platformMatch && statusMatch;
    });
  }, [selectedPlatform, selectedStatus]);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Campaigns</h1>
        <p className="mt-2 text-sm text-gray-600">
          Manage and monitor your Google and Meta advertising campaigns
        </p>
      </div>

      <div className="mb-6">
        <CampaignFilters
          selectedPlatform={selectedPlatform}
          selectedStatus={selectedStatus}
          onPlatformChange={setSelectedPlatform}
          onStatusChange={setSelectedStatus}
        />
      </div>

      <div className="mb-4 text-sm text-gray-600">
        Showing {filteredCampaigns.length} of {mockCampaigns.length} campaigns
      </div>

      <CampaignTable campaigns={filteredCampaigns} />
    </div>
  );
}
```

Expected: Campaigns page created with filtering

- [ ] **Step 2: Commit campaigns page**

```bash
git add app/campaigns/page.tsx
git commit -m "feat: add campaigns listing page with filters"
```

Expected: Commit successful

---

## Task 10: Create Metric Cards Component

**Files:**
- Create: `components/metric-cards.tsx`

- [ ] **Step 1: Create metric cards component**

```typescript
// components/metric-cards.tsx
import { Card, CardContent } from '@/components/ui/card';
import { Campaign } from '@/lib/types';

interface MetricCardsProps {
  campaign: Campaign;
}

interface Metric {
  label: string;
  value: string | number;
  format?: 'currency' | 'number' | 'percentage' | 'multiplier';
}

export function MetricCards({ campaign }: MetricCardsProps) {
  const metrics: Metric[] = [
    { label: 'Spent', value: campaign.spent, format: 'currency' },
    { label: 'Impressions', value: campaign.impressions, format: 'number' },
    { label: 'Clicks', value: campaign.clicks, format: 'number' },
    { label: 'Conversions', value: campaign.conversions, format: 'number' },
    { label: 'CTR', value: campaign.ctr, format: 'percentage' },
    { label: 'CPA', value: campaign.cpa, format: 'currency' },
    { label: 'ROAS', value: campaign.roas, format: 'multiplier' },
  ];

  const formatValue = (value: number | string, format?: Metric['format']): string => {
    if (typeof value === 'string') return value;

    switch (format) {
      case 'currency':
        return `$${value.toFixed(2)}`;
      case 'number':
        return value.toLocaleString();
      case 'percentage':
        return `${value}%`;
      case 'multiplier':
        return `${value}x`;
      default:
        return String(value);
    }
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {metrics.map((metric) => (
        <Card key={metric.label}>
          <CardContent className="p-6">
            <div className="text-sm font-medium text-gray-600">{metric.label}</div>
            <div className="mt-2 text-3xl font-bold text-gray-900">
              {formatValue(metric.value, metric.format)}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
```

Expected: Metric cards component created

- [ ] **Step 2: Commit metric cards**

```bash
git add components/metric-cards.tsx
git commit -m "feat: add metric cards component"
```

Expected: Commit successful

---

## Task 11: Create Trend Chart Component

**Files:**
- Create: `components/trend-chart.tsx`

- [ ] **Step 1: Create trend chart component**

```typescript
// components/trend-chart.tsx
'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { DailyStats } from '@/lib/types';

interface TrendChartProps {
  data: DailyStats[];
}

type MetricKey = 'spent' | 'impressions' | 'clicks' | 'conversions' | 'ctr' | 'cpa' | 'roas';

const metrics: { key: MetricKey; label: string; color: string }[] = [
  { key: 'spent', label: 'Spent ($)', color: '#3b82f6' },
  { key: 'impressions', label: 'Impressions', color: '#10b981' },
  { key: 'clicks', label: 'Clicks', color: '#f59e0b' },
  { key: 'conversions', label: 'Conversions', color: '#8b5cf6' },
  { key: 'ctr', label: 'CTR (%)', color: '#ec4899' },
  { key: 'cpa', label: 'CPA ($)', color: '#06b6d4' },
  { key: 'roas', label: 'ROAS (x)', color: '#f97316' },
];

export function TrendChart({ data }: TrendChartProps) {
  const [selectedMetric, setSelectedMetric] = useState<MetricKey>('spent');

  const selected = metrics.find((m) => m.key === selectedMetric)!;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Performance Trend</CardTitle>
          <div className="flex gap-2">
            {metrics.map((metric) => (
              <Button
                key={metric.key}
                variant={selectedMetric === metric.key ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedMetric(metric.key)}
              >
                {metric.label.split(' ')[0]}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="date"
              tickFormatter={(value) => new Date(value).toLocaleDateString()}
            />
            <YAxis />
            <Tooltip
              labelFormatter={(value) => new Date(value).toLocaleDateString()}
              formatter={(value: number) => [
                selectedMetric === 'ctr' || selectedMetric === 'roas'
                  ? value.toFixed(2)
                  : value.toLocaleString(),
                selected.label,
              ]}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey={selectedMetric}
              stroke={selected.color}
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
```

Expected: Trend chart component created

- [ ] **Step 2: Commit trend chart**

```bash
git add components/trend-chart.tsx
git commit -m "feat: add trend chart component with metric switching"
```

Expected: Commit successful

---

## Task 12: Create Campaign Details Component

**Files:**
- Create: `components/campaign-details.tsx`

- [ ] **Step 1: Create campaign details component**

```typescript
// components/campaign-details.tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Campaign } from '@/lib/types';

interface CampaignDetailsProps {
  campaign: Campaign;
}

export function CampaignDetails({ campaign }: CampaignDetailsProps) {
  const statusColors: Record<Campaign['status'], string> = {
    active: 'bg-green-100 text-green-800',
    paused: 'bg-yellow-100 text-yellow-800',
    ended: 'bg-gray-100 text-gray-800',
  };

  const platformIcons: Record<Campaign['platform'], { icon: string; name: string }> = {
    google: { icon: '🔵', name: 'Google Ads' },
    meta: { icon: '📘', name: 'Meta Ads' },
  };

  const platform = platformIcons[campaign.platform];

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-600">Platform</span>
            <div className="flex items-center gap-2">
              <span className="text-2xl">{platform.icon}</span>
              <span className="text-sm">{platform.name}</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-600">Status</span>
            <Badge className={statusColors[campaign.status]}>
              {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-600">Budget</span>
            <span className="text-sm font-medium">${campaign.budget}/day</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-600">Objective</span>
            <span className="text-sm">{campaign.objective}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-600">Bid Strategy</span>
            <span className="text-sm">{campaign.bidStrategy}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-600">Date Range</span>
            <span className="text-sm">
              {new Date(campaign.startDate).toLocaleDateString()}
              {campaign.endDate && ` - ${new Date(campaign.endDate).toLocaleDateString()}`}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Audience & Targeting</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <span className="text-sm font-medium text-gray-600 block mb-2">Target Audience</span>
            <p className="text-sm">{campaign.targetAudience}</p>
          </div>

          <div>
            <span className="text-sm font-medium text-gray-600 block mb-2">Locations</span>
            <div className="flex flex-wrap gap-2">
              {campaign.locations.map((location) => (
                <Badge key={location} variant="outline">
                  {location}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
```

Expected: Campaign details component created

- [ ] **Step 2: Commit campaign details**

```bash
git add components/campaign-details.tsx
git commit -m "feat: add campaign details component"
```

Expected: Commit successful

---

## Task 13: Create Creative Card Component

**Files:**
- Create: `components/creative-card.tsx`

- [ ] **Step 1: Create creative card component**

```typescript
// components/creative-card.tsx
import { Card, CardContent } from '@/components/ui/card';
import { Creative } from '@/lib/types';

interface CreativeCardProps {
  creative: Creative;
}

export function CreativeCard({ creative }: CreativeCardProps) {
  return (
    <Card className="overflow-hidden">
      <div className="aspect-square bg-gray-100">
        <img
          src={creative.imageUrl}
          alt={creative.headline}
          className="h-full w-full object-cover"
        />
      </div>
      <CardContent className="p-4">
        <p className="text-xs text-gray-600 mb-2">{creative.previewText}</p>
        <h4 className="font-semibold text-sm mb-1">{creative.headline}</h4>
        <p className="text-xs text-gray-600 line-clamp-2">{creative.description}</p>
      </CardContent>
    </Card>
  );
}
```

Expected: Creative card component created

- [ ] **Step 2: Commit creative card**

```bash
git add components/creative-card.tsx
git commit -m "feat: add creative card component"
```

Expected: Commit successful

---

## Task 14: Create Campaign Detail Page

**Files:**
- Create: `app/campaigns/[id]/page.tsx`

- [ ] **Step 1: Create campaign detail page**

```typescript
// app/campaigns/[id]/page.tsx
'use client';

import { use } from 'react';
import Link from 'next/link';
import { mockCampaigns } from '@/lib/mock-data';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MetricCards } from '@/components/metric-cards';
import { TrendChart } from '@/components/trend-chart';
import { CampaignDetails } from '@/components/campaign-details';
import { CreativeCard } from '@/components/creative-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function CampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const campaign = mockCampaigns.find((c) => c.id === id);

  if (!campaign) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-gray-900">Campaign not found</h1>
        <Link href="/campaigns">
          <Button className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Campaigns
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <Link href="/campaigns">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Campaigns
          </Button>
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">{campaign.name}</h1>
        <p className="mt-2 text-sm text-gray-600">
          Campaign ID: {campaign.id}
        </p>
      </div>

      <div className="mb-8">
        <MetricCards campaign={campaign} />
      </div>

      <div className="mb-8">
        <TrendChart data={campaign.dailyStats} />
      </div>

      <div className="mb-8">
        <CampaignDetails campaign={campaign} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ad Creatives</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {campaign.creatives.map((creative) => (
              <CreativeCard key={creative.id} creative={creative} />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
```

Expected: Campaign detail page created

- [ ] **Step 2: Commit campaign detail page**

```bash
git add app/campaigns/[id]/page.tsx
git commit -m "feat: add campaign detail page"
```

Expected: Commit successful

---

## Task 15: Create Utilities File

**Files:**
- Create: `lib/utils.ts`

- [ ] **Step 1: Create utilities file**

```typescript
// lib/utils.ts
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

Expected: Utilities file created for className merging

- [ ] **Step 2: Commit utilities**

```bash
git add lib/utils.ts
git commit -m "feat: add utilities for className merging"
```

Expected: Commit successful

---

## Task 16: Test the Application

**Files:**
- None (test only)

- [ ] **Step 1: Start development server**

```bash
npm run dev
```

Expected: Server starts on http://localhost:3000

- [ ] **Step 2: Verify campaigns page**

Open http://localhost:3000/campaigns in browser

Expected:
- See campaigns list with all fields
- Platform and status filters work
- Campaign names are clickable links
- Platform icons displayed correctly

- [ ] **Step 3: Verify campaign detail page**

Click on any campaign name

Expected:
- See campaign detail page
- Metric cards display correctly
- Trend chart shows data
- Basic information and audience sections display
- Ad creatives show placeholder images
- Back button returns to campaigns list

- [ ] **Step 4: Verify responsive design**

Resize browser window to different sizes

Expected:
- Sidebar remains fixed on desktop
- Layout adjusts on smaller screens
- Cards stack appropriately on mobile

- [ ] **Step 5: Test chart metric switching**

On detail page, click different metric buttons

Expected:
- Chart updates to show selected metric
- Color changes appropriately
- Legend updates

- [ ] **Step 6: Final commit**

```bash
git add .
git commit -m "test: verify application functionality"
```

Expected: All tests pass successfully

---

## Task 17: Production Build Test

**Files:**
- None (test only)

- [ ] **Step 1: Build production version**

```bash
npm run build
```

Expected: Build completes without errors

- [ ] **Step 2: Start production server**

```bash
npm start
```

Expected: Production server starts on http://localhost:3000

- [ ] **Step 3: Verify production build**

Open http://localhost:3000/campaigns in browser

Expected:
- Application loads correctly
- All features work as in development
- Performance is good

- [ ] **Step 4: Commit build verification**

```bash
git add .
git commit -m "test: verify production build"
```

Expected: Production build verified

---

## Summary

This implementation plan creates a complete high-fidelity prototype of an ad management platform with:

- **Campaign listing page** with filtering by platform and status
- **Campaign detail page** with metrics, charts, and creative previews
- **Responsive design** with sidebar navigation
- **Mock data** simulating real Google and Meta campaigns
- **High-quality UI** using shadcn/ui components

All commits are atomic and testable. The application can be incrementally built and verified task by task.
