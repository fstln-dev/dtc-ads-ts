'use client';

import { Ad } from '@/lib/types';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Filter, X } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { CampaignMultiSelect } from '@/components/campaign-multi-select';

interface AdFilterPanelProps {
  selectedCampaigns: string[];
  onCampaignChange: (value: string[]) => void;
  selectedStatus: Ad['status'][];
  onStatusChange: (value: Ad['status'][]) => void;
  selectedApproval: 'all' | Ad['approvalStatus'];
  onApprovalChange: (value: 'all' | Ad['approvalStatus']) => void;
  totalAds: number;
  filteredAds: number;
  campaigns: { id: string; name: string }[];
}

const statuses: { value: Ad['status']; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'removed', label: 'Removed' },
];

const approvals: { value: 'all' | Ad['approvalStatus']; label: string }[] = [
  { value: 'all', label: 'All Approval' },
  { value: 'approved', label: 'Approved' },
  { value: 'pending', label: 'Pending' },
  { value: 'disapproved', label: 'Disapproved' },
  { value: 'under-review', label: 'Under Review' },
];

export function AdFilterPanel({
  selectedCampaigns,
  onCampaignChange,
  selectedStatus,
  onStatusChange,
  selectedApproval,
  onApprovalChange,
  totalAds,
  filteredAds,
  campaigns,
}: AdFilterPanelProps) {
  const hasActiveFilters = selectedCampaigns.length > 0 || selectedStatus.length > 0 || selectedApproval !== 'all';

  const clearAllFilters = () => {
    onCampaignChange([]);
    onStatusChange([]);
    onApprovalChange('all');
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (selectedCampaigns.length > 0) count++;
    if (selectedStatus.length > 0) count++;
    if (selectedApproval !== 'all') count++;
    return count;
  };

  const handleStatusToggle = (status: Ad['status']) => {
    if (selectedStatus.includes(status)) {
      onStatusChange(selectedStatus.filter(s => s !== status));
    } else {
      onStatusChange([...selectedStatus, status]);
    }
  };

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <Filter className="h-4 w-4" />
              Filters
              {hasActiveFilters && (
                <Badge variant="secondary" className="ml-1">
                  {getActiveFilterCount()}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-96" align="start">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-section-title">Filters</h3>
                {hasActiveFilters && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearAllFilters}
                    className="h-8 text-label"
                  >
                    Clear all
                  </Button>
                )}
              </div>

              <div className="space-y-3">
                <CampaignMultiSelect
                  selectedCampaigns={selectedCampaigns}
                  onCampaignChange={onCampaignChange}
                  campaigns={campaigns}
                />

                <div className="space-y-2">
                  <Label className="text-label">Status</Label>
                  <div className="space-y-2">
                    {statuses.map((status) => (
                      <div key={status.value} className="flex items-center space-x-2">
                        <Checkbox
                          id={`ad-status-${status.value}`}
                          checked={selectedStatus.includes(status.value)}
                          onCheckedChange={() => handleStatusToggle(status.value)}
                        />
                        <Label
                          htmlFor={`ad-status-${status.value}`}
                          className="text-body cursor-pointer"
                        >
                          {status.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="approval" className="text-label">Approval Status</Label>
                  <Select
                    value={selectedApproval}
                    onValueChange={(value) => onApprovalChange(value as 'all' | Ad['approvalStatus'])}
                  >
                    <SelectTrigger id="approval">
                      <SelectValue placeholder="Select approval" />
                    </SelectTrigger>
                    <SelectContent>
                      {approvals.map((approval) => (
                        <SelectItem key={approval.value} value={approval.value}>
                          {approval.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {hasActiveFilters && (
                <div className="pt-2 border-t">
                  <div className="flex flex-wrap gap-2">
                    {selectedCampaigns.length > 0 && (
                      <Badge variant="secondary" className="gap-1">
                        Campaign{selectedCampaigns.length > 1 ? 's' : ''}: {selectedCampaigns.length}
                        <button
                          onClick={() => onCampaignChange([])}
                          className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    )}
                    {selectedStatus.length > 0 && (
                      <Badge variant="secondary" className="gap-1">
                        Status: {selectedStatus.map(s => statuses.find(st => st.value === s)?.label).join(', ')}
                        <button
                          onClick={() => onStatusChange([])}
                          className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    )}
                    {selectedApproval !== 'all' && (
                      <Badge variant="secondary" className="gap-1">
                        Approval: {approvals.find(a => a.value === selectedApproval)?.label}
                        <button
                          onClick={() => onApprovalChange('all')}
                          className="ml-1 hover:bg-secondary-foreground/20 rounded-full p-0.5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    )}
                  </div>
                </div>
              )}
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <div className="text-meta text-muted-foreground">
        {filteredAds} of {totalAds} ads
      </div>
    </div>
  );
}
