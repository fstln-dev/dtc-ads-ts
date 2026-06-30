'use client';

import { Ad } from '@/lib/types';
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

interface AdTableProps {
  ads: Ad[];
}

const statusColors: Record<Ad['status'], string> = {
  active: 'bg-green-100 text-green-800 hover:bg-green-200',
  paused: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200',
  removed: 'bg-red-100 text-red-800 hover:bg-red-200',
};

const approvalColors: Record<Ad['approvalStatus'], string> = {
  approved: 'bg-green-100 text-green-800 hover:bg-green-200',
  pending: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200',
  disapproved: 'bg-red-100 text-red-800 hover:bg-red-200',
  'under-review': 'bg-blue-100 text-blue-800 hover:bg-blue-200',
};

export function AdTable({ ads }: AdTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-table-header">Ad</TableHead>
            <TableHead className="text-table-header">Ad Set</TableHead>
            <TableHead className="text-table-header">Campaign</TableHead>
            <TableHead className="text-table-header">Type</TableHead>
            <TableHead className="text-table-header">Status</TableHead>
            <TableHead className="text-table-header">Approval</TableHead>
            <TableHead className="text-table-header text-right">Impr.</TableHead>
            <TableHead className="text-table-header text-right">Clicks</TableHead>
            <TableHead className="text-table-header text-right">Conv.</TableHead>
            <TableHead className="text-table-header text-right">CPA</TableHead>
            <TableHead className="text-table-header text-right">CTR</TableHead>
            <TableHead className="text-table-header text-right">CPC</TableHead>
            <TableHead className="text-table-header text-right">Conv. Rate</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ads.map((ad) => (
            <TableRow key={ad.id}>
              <TableCell>
                <div className="flex items-center gap-2">
                  <span className="text-body font-medium">{ad.headline}</span>
                </div>
              </TableCell>
              <TableCell className="text-meta">{ad.adSetName}</TableCell>
              <TableCell className="text-meta">{ad.campaignName}</TableCell>
              <TableCell className="text-body capitalize">{ad.type}</TableCell>
              <TableCell>
                <Badge className={statusColors[ad.status]}>
                  {ad.status.charAt(0).toUpperCase() + ad.status.slice(1)}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge className={approvalColors[ad.approvalStatus]}>
                  {ad.approvalStatus.charAt(0).toUpperCase() + ad.approvalStatus.slice(1).replace('-', ' ')}
                </Badge>
              </TableCell>
              <TableCell className="text-body text-right">{ad.impressions.toLocaleString()}</TableCell>
              <TableCell className="text-body text-right">{ad.clicks.toLocaleString()}</TableCell>
              <TableCell className="text-body text-right">{ad.conversions.toLocaleString()}</TableCell>
              <TableCell className="text-body text-right">${ad.costPerConversion.toFixed(2)}</TableCell>
              <TableCell className="text-body text-right">{ad.ctr.toFixed(2)}%</TableCell>
              <TableCell className="text-body text-right">${ad.avgCpc.toFixed(2)}</TableCell>
              <TableCell className="text-body text-right">{ad.conversionRate.toFixed(2)}%</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
