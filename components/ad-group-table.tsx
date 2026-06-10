'use client';

import { AdGroup } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface AdGroupTableProps {
  adGroups: AdGroup[];
}

const statusColors: Record<AdGroup['status'], string> = {
  active: 'bg-green-100 text-green-800 hover:bg-green-200',
  paused: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200',
  removed: 'bg-red-100 text-red-800 hover:bg-red-200',
};

export function AdGroupTable({ adGroups }: AdGroupTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-table-header">Ad Group</TableHead>
            <TableHead className="text-table-header">Campaign</TableHead>
            <TableHead className="text-table-header">Status</TableHead>
            <TableHead className="text-table-header text-right">Default Bid</TableHead>
            <TableHead className="text-table-header text-right">Bid Strategy</TableHead>
            <TableHead className="text-table-header text-right">Spent</TableHead>
            <TableHead className="text-table-header text-right">Impr.</TableHead>
            <TableHead className="text-table-header text-right">Clicks</TableHead>
            <TableHead className="text-table-header text-right">CTR</TableHead>
            <TableHead className="text-table-header text-right">Avg. CPC</TableHead>
            <TableHead className="text-table-header text-right">Conversions</TableHead>
            <TableHead className="text-table-header text-right">Conv. Rate</TableHead>
            <TableHead className="text-table-header text-right">CPA</TableHead>
            <TableHead className="text-table-header text-right">ROAS</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {adGroups.map((adGroup) => (
            <TableRow key={adGroup.id}>
              <TableCell className="text-body font-medium">{adGroup.name}</TableCell>
              <TableCell className="text-meta">{adGroup.campaignName}</TableCell>
              <TableCell>
                <Badge className={statusColors[adGroup.status]}>
                  {adGroup.status.charAt(0).toUpperCase() + adGroup.status.slice(1)}
                </Badge>
              </TableCell>
              <TableCell className="text-body text-right">${adGroup.defaultBid.toFixed(2)}</TableCell>
              <TableCell className="text-label text-right">{adGroup.bidStrategy}</TableCell>
              <TableCell className="text-body text-right">${adGroup.spent.toFixed(2)}</TableCell>
              <TableCell className="text-body text-right">{adGroup.impressions.toLocaleString()}</TableCell>
              <TableCell className="text-body text-right">{adGroup.clicks.toLocaleString()}</TableCell>
              <TableCell className="text-body text-right">{adGroup.ctr.toFixed(2)}%</TableCell>
              <TableCell className="text-body text-right">${adGroup.avgCpc.toFixed(2)}</TableCell>
              <TableCell className="text-body text-right">{adGroup.conversions.toLocaleString()}</TableCell>
              <TableCell className="text-body text-right">{adGroup.conversionRate.toFixed(2)}%</TableCell>
              <TableCell className="text-body text-right">${adGroup.costPerConversion.toFixed(2)}</TableCell>
              <TableCell className="text-body text-right">{adGroup.roas.toFixed(2)}x</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
