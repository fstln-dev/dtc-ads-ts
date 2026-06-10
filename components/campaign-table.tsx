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

interface CampaignTableProps {
  campaigns: Campaign[];
}

const statusColors: Record<Campaign['status'], string> = {
  active: 'bg-green-100 text-green-800 hover:bg-green-200',
  paused: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200',
  ended: 'bg-gray-100 text-gray-800 hover:bg-gray-200',
};

// Google Ads Logo (Official "G" logo)
const GoogleLogo = () => (
  <svg width="20" height="20" viewBox="0 0 48 48" className="inline-block">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
  </svg>
);

// Meta/Facebook Logo
const MetaLogo = () => (
  <svg width="20" height="20" viewBox="0 0 40 40" className="inline-block">
    <path fill="#0668E1" d="M40 20C40 8.954 31.046 0 20 0S0 8.954 0 20c0 9.983 7.314 18.256 16.875 19.703V25.781h-5.078V20h5.078v-4.18c0-5.008 2.98-7.777 7.543-7.777 2.195 0 4.492.39 4.492.39v4.922h-2.531c-2.5 0-3.281 1.55-3.281 3.14V20h5.625l-.9 5.781h-4.725v13.922C32.686 38.256 40 29.983 40 20z"/>
  </svg>
);

export function CampaignTable({ campaigns }: CampaignTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-table-header">Campaign</TableHead>
            <TableHead className="text-table-header">Status</TableHead>
            <TableHead className="text-table-header text-right">Budget</TableHead>
            <TableHead className="text-table-header text-right">Spent</TableHead>
            <TableHead className="text-table-header text-right">Clicks</TableHead>
            <TableHead className="text-table-header text-right">Conversions</TableHead>
            <TableHead className="text-table-header text-right">CPA</TableHead>
            <TableHead className="text-table-header text-right">ROAS</TableHead>
            <TableHead className="text-table-header">Created</TableHead>
            <TableHead className="text-table-header">Updated</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {campaigns.map((campaign) => (
            <TableRow key={campaign.id}>
              <TableCell>
                <div className="flex items-center gap-2">
                  {campaign.platform === 'google' ? <GoogleLogo /> : <MetaLogo />}
                  <Link
                    href={`/campaigns/${campaign.id}`}
                    className="text-body font-medium hover:underline text-primary hover:underline"
                  >
                    {campaign.name}
                  </Link>
                </div>
              </TableCell>
              <TableCell>
                <Badge className={statusColors[campaign.status]}>
                  {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                </Badge>
              </TableCell>
              <TableCell className="text-right">${campaign.budget.toLocaleString()}</TableCell>
              <TableCell className="text-right">${campaign.spent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
              <TableCell className="text-right">{campaign.clicks.toLocaleString()}</TableCell>
              <TableCell className="text-right">{campaign.conversions.toLocaleString()}</TableCell>
              <TableCell className="text-right">${campaign.costPerConversion.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</TableCell>
              <TableCell className="text-right">{campaign.roas.toFixed(2)}x</TableCell>
              <TableCell className="text-meta">
                {new Date(campaign.createdAt).toLocaleDateString()}
              </TableCell>
              <TableCell className="text-meta">
                {new Date(campaign.updatedAt).toLocaleDateString()}
                <span className="ml-1 text-muted-foreground">{new Date(campaign.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
