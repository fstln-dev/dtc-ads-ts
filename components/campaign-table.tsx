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
import { GoogleLogo, MetaLogo } from '@/components/platform-logos';
import { AlertBadge } from '@/components/alert-badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface CampaignTableProps {
  campaigns: Campaign[];
}

interface Column {
  key: string;
  label: string;
  align?: 'left' | 'right';
}

const columns: Column[] = [
  // Basic Info
  { key: 'name', label: 'Campaign', align: 'left' },
  { key: 'status', label: 'Status', align: 'left' },

  // Location
  { key: 'locations', label: 'Location', align: 'left' },

  // Budget & Spending
  { key: 'budget', label: 'Budget', align: 'right' },
  { key: 'spent', label: 'Spent', align: 'right' },

  // Key Metrics
  { key: 'impressions', label: 'Impr.', align: 'right' },
  { key: 'clicks', label: 'Clicks', align: 'right' },
  { key: 'conversions', label: 'Conv.', align: 'right' },

  // Efficiency Metrics
  { key: 'ctr', label: 'CTR', align: 'right' },
  { key: 'roas', label: 'ROAS', align: 'right' },
];

const statusColors: Record<Campaign['status'], string> = {
  // Google Ads statuses
  enabled: 'bg-green-100 text-green-800 hover:bg-green-200',
  paused: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200',
  removed: 'bg-gray-100 text-gray-800 hover:bg-gray-200',
  // Meta Ads statuses
  active: 'bg-green-100 text-green-800 hover:bg-green-200',
  archived: 'bg-gray-100 text-gray-800 hover:bg-gray-200',
  // Legacy status (for backward compatibility)
  ended: 'bg-gray-100 text-gray-800 hover:bg-gray-200',
};

export function CampaignTable({ campaigns }: CampaignTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((col) => (
              <TableHead
                key={col.key}
                className={`text-table-header ${col.align === 'right' ? 'text-right' : ''}`}
              >
                {col.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {campaigns.map((campaign) => (
            <TableRow key={campaign.id}>
              {columns.map((col) => (
                <TableCell
                  key={col.key}
                  className={col.align === 'right' ? 'text-right' : ''}
                >
                  {renderCellContent(campaign, col.key)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
 </div>
  );
}

function renderCellContent(campaign: Campaign, columnKey: string) {
  switch (columnKey) {
    case 'name':
      return (
        <div className="flex items-center gap-2">
          {campaign.platform === 'google' ? <GoogleLogo /> : <MetaLogo />}
          <Link
            href={`/campaigns/${campaign.id}`}
            className="text-body font-medium hover:underline text-primary hover:underline"
          >
            {campaign.name}
          </Link>
          {/* Demo alert badge */}
          {Math.random() > 0.5 && (
            <AlertBadge
              alerts={[
                {
                  type: 'Budget Overspend',
                  message: 'Today\'s spend exceeded budget by 120%',
                  date: '2025-01-10',
                },
              ]}
            />
          )}
        </div>
      );

    case 'type':
      return (
        <span className="text-xs">
          {campaign.type}
        </span>
      );

    case 'status':
      return (
        <Badge className={statusColors[campaign.status]}>
          {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
        </Badge>
      );

    case 'objective':
      return (
        <span className="text-xs">
          {campaign.objective}
        </span>
      );

    case 'bidStrategy':
      return (
        <span className="text-xs">
          {campaign.bidStrategy}
        </span>
      );

    case 'budget':
      return `$${campaign.budget.toLocaleString()}`;

    case 'spent':
      return `$${campaign.spent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    case 'impressions':
      return campaign.impressions.toLocaleString();

    case 'clicks':
      return campaign.clicks.toLocaleString();

    case 'conversions':
      return campaign.conversions.toLocaleString();

    case 'ctr':
      return `${campaign.ctr.toFixed(2)}%`;

    case 'cpa':
      return `$${campaign.costPerConversion.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    case 'avgCpc':
      return `$${campaign.avgCpc.toFixed(2)}`;

    case 'avgCpm':
      return `$${campaign.avgCpm.toFixed(2)}`;

    case 'conversionRate':
      return `${campaign.conversionRate.toFixed(2)}%`;

    case 'roas':
      return `${campaign.roas.toFixed(2)}x`;

    case 'startDate':
      return (
        <span className="text-xs">
          {new Date(campaign.startDate).toLocaleDateString()}
        </span>
      );

    case 'endDate':
      return campaign.endDate ? (
        <span className="text-xs">
          {new Date(campaign.endDate).toLocaleDateString()}
        </span>
      ) : (
        <span className="text-xs text-muted-foreground">-</span>
      );

    case 'createdAt':
      return (
        <span className="text-xs">
          {new Date(campaign.createdAt).toLocaleDateString()}
        </span>
      );

    case 'updatedAt':
      return (
        <span className="text-xs">
          {new Date(campaign.updatedAt).toLocaleDateString()}
        </span>
      );

    case 'locations':
      if (campaign.locations.length === 0) {
        return <span className="text-xs text-muted-foreground">Global</span>;
      }

      const visibleLocations = campaign.locations.slice(0, 3);
      const hasMore = campaign.locations.length > 3;

      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex gap-1 flex-wrap max-w-[300px] cursor-pointer">
                {visibleLocations.map((location) => (
                  <Badge key={location} variant="outline" className="text-[10px]">
                    {location}
                  </Badge>
                ))}
                {hasMore && (
                  <Badge variant="secondary" className="text-[10px]">
                    +{campaign.locations.length - 3}
                  </Badge>
                )}
              </div>
            </TooltipTrigger>
            <TooltipContent
              side="bottom"
              align="start"
              className="bg-background border text-foreground shadow-lg max-w-md"
            >
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">
                  All Locations ({campaign.locations.length})
                </p>
                <div className="flex flex-wrap gap-1">
                  {campaign.locations.map((location) => (
                    <Badge key={location} variant="outline" className="text-[10px]">
                      {location}
                    </Badge>
                  ))}
                </div>
              </div>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );

    case 'labels':
      return (
        <div className="flex gap-1 flex-wrap">
          {campaign.labels.length > 0 ? (
            campaign.labels.map((label) => (
              <Badge key={label} variant="outline" className="text-[10px]">
                {label}
              </Badge>
            ))
          ) : (
            <span className="text-xs text-muted-foreground">-</span>
          )}
        </div>
      );

    default:
      return null;
  }
}

// Export columns for use in other components
export { columns };
