'use client';

import { useState, useEffect } from 'react';
import { PlatformOperation, OperationFilters } from '@/lib/types-operations';
import { generateMockOperations } from '@/lib/mock-operations';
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
    platform: 'all',
    operationType: 'all',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      setTimeout(() => {
        const mockOps = generateMockOperations(campaignId, campaignName, platform, 20);
        setOperations(mockOps);
        setLoading(false);
      }, 300);
    }
  }, [isOpen, campaignId, campaignName, platform, filters]);

  const filteredOperations = operations.filter((op) => {
    if (filters.platform !== 'all' && op.platform !== filters.platform) {
      return false;
    }
    if (filters.operationType !== 'all') {
      if (op.platform === 'google' && (op as any).resource_change_operation !== filters.operationType) {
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
