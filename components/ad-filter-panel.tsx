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
import { CampaignMultiSelect } from '@/components/campaign-multi-select';
import { ActiveFilterBadge } from '@/components/active-filter-badge';
import { StatusMultiSelect } from '@/components/status-multi-select';

interface AdFilterPanelProps {
  selectedCampaigns: string[];
  onCampaignChange: (value: string[]) => void;
  selectedAdGroups: string[];
  onAdGroupChange: (value: string[]) => void;
  selectedStatus: string[];
  onStatusChange: (value: string[]) => void;
  selectedApproval: 'all' | Ad['approvalStatus'];
  onApprovalChange: (value: 'all' | Ad['approvalStatus']) => void;
  totalAds: number;
  filteredAds: number;
  campaigns: { id: string; name: string }[];
  adGroups: { id: string; name: string }[];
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
  selectedAdGroups,
  onAdGroupChange,
  selectedStatus,
  onStatusChange,
  selectedApproval,
  onApprovalChange,
  totalAds,
  filteredAds,
  campaigns,
  adGroups,
}: AdFilterPanelProps) {
  const hasActiveFilters = selectedCampaigns.length > 0 || selectedAdGroups.length > 0 || selectedStatus.length > 0 || selectedApproval !== 'all';

  const clearAllFilters = () => {
    onCampaignChange([]);
    onAdGroupChange([]);
    onStatusChange([]);
    onApprovalChange('all');
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (selectedCampaigns.length > 0) count++;
    if (selectedAdGroups.length > 0) count++;
    if (selectedStatus.length > 0) count++;
    if (selectedApproval !== 'all') count++;
    return count;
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
                  label="Campaign"
                  placeholder="Select campaigns"
                />

                <CampaignMultiSelect
                  selectedCampaigns={selectedAdGroups}
                  onCampaignChange={onAdGroupChange}
                  campaigns={adGroups}
                  label="Ad Set"
                  placeholder="Select ad sets"
                />

                <StatusMultiSelect
                  selectedStatuses={selectedStatus}
                  onStatusChange={onStatusChange}
                  statusOptions={statuses}
                />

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
                      <ActiveFilterBadge
                        label={`Campaign${selectedCampaigns.length > 1 ? 's' : ''}`}
                        value={selectedCampaigns.length.toString()}
                        onClear={() => onCampaignChange([])}
                      />
                    )}
                    {selectedAdGroups.length > 0 && (
                      <ActiveFilterBadge
                        label={`Ad Set${selectedAdGroups.length > 1 ? 's' : ''}`}
                        value={selectedAdGroups.length.toString()}
                        onClear={() => onAdGroupChange([])}
                      />
                    )}
                    {selectedStatus.length > 0 && (
                      <ActiveFilterBadge
                        label="Status"
                        value={selectedStatus.map(s => statuses.find(st => st.value === s)?.label).join(', ')}
                        onClear={() => onStatusChange([])}
                      />
                    )}
                    {selectedApproval !== 'all' && (
                      <ActiveFilterBadge
                        label="Approval"
                        value={approvals.find(a => a.value === selectedApproval)?.label}
                        onClear={() => onApprovalChange('all')}
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
