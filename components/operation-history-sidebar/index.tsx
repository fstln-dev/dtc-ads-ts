'use client';

import { useState, useEffect } from 'react';
import { PlatformOperation, OperationFilters } from '@/lib/types-operations';
import { generateMockOperations } from '@/lib/mock-operations';
import { getOperationTimestamp } from '@/lib/operation-helpers';
import { SidebarHeader } from './header';
import { OperationFilters as FilterControls } from './filters';
import { OperationList } from './list';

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
    operationType: 'all',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      setTimeout(() => {
        const mockOps = generateMockOperations(campaignId, campaignName, platform, 50);
        setOperations(mockOps);
        setLoading(false);
      }, 300);
    }
  }, [isOpen, campaignId, campaignName, platform]);

  // Apply filters
  const filteredOperations = operations.filter((op) => {
    // Date range filter
    const opTimestamp = getOperationTimestamp(op);
    const opDate = new Date(opTimestamp);

    // If custom dates are set, use them
    if (filters.startDate || filters.endDate) {
      if (filters.startDate && opDate < filters.startDate) {
        return false;
      }
      if (filters.endDate && opDate > filters.endDate) {
        return false;
      }
    } else {
      // Otherwise use the quick select range
      const now = new Date();
      let startDate: Date;
      let endDate: Date | undefined;

      switch (filters.dateRange) {
        case 'today':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
          break;
        case 'yesterday':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
          endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case '7d':
          startDate = new Date(now);
          startDate.setDate(startDate.getDate() - 7);
          break;
        case '30d':
          startDate = new Date(now);
          startDate.setDate(startDate.getDate() - 30);
          break;
        default:
          return true;
      }

      if (opDate < startDate) {
        return false;
      }
      if (endDate && opDate >= endDate) {
        return false;
      }
    }

    // Operation type filter
    if (filters.operationType !== 'all') {
      if (op.platform === 'google' && (op as any).resource_change_operation !== filters.operationType) {
        return false;
      }
      if (op.platform === 'meta' && !(op as any).event_type?.includes(filters.operationType.toLowerCase())) {
        return false;
      }
    }

    return true;
  });

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      <div className={`fixed top-0 right-0 h-full bg-white shadow-xl z-50 transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'} w-[500px] max-md:w-full`}>
        <SidebarHeader onClose={onClose} />
        <div className="p-4 border-b">
          <FilterControls filters={filters} onFiltersChange={setFilters} />
        </div>
        <div className="overflow-y-auto h-[calc(100vh-180px)] p-4">
          {loading ? <div className="text-center py-8 text-muted-foreground">Loading...</div> : <OperationList operations={filteredOperations} />}
        </div>
      </div>
    </>
  );
}
