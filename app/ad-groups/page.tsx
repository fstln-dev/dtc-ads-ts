'use client';

import { useState, useMemo } from 'react';
import { mockAdGroups, mockCampaigns } from '@/lib/mock-data';
import { AdGroup, Platform } from '@/lib/types';
import { AdGroupTable } from '@/components/ad-group-table';
import { AdGroupFilterPanel } from '@/components/ad-group-filter-panel';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from '@/components/ui/pagination';

const PAGE_SIZE = 100;

export default function AdGroupsPage() {
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | 'all'>('all');
  const [selectedCampaigns, setSelectedCampaigns] = useState<string[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  const filteredAdGroups = useMemo(() => {
    return mockAdGroups.filter((adGroup) => {
      // Get campaign for this ad group
      const campaign = mockCampaigns.find(c => c.id === adGroup.campaignId);

      const platformMatch = selectedPlatform === 'all' || (campaign && campaign.platform === selectedPlatform);
      const campaignMatch = selectedCampaigns.length === 0 || selectedCampaigns.includes(adGroup.campaignId);
      const statusMatch = selectedStatus.length === 0 || selectedStatus.includes(adGroup.status);
      return platformMatch && campaignMatch && statusMatch;
    });
  }, [selectedPlatform, selectedCampaigns, selectedStatus]);

  const totalPages = Math.ceil(filteredAdGroups.length / PAGE_SIZE);

  const paginatedAdGroups = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return filteredAdGroups.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredAdGroups, currentPage]);

  // Reset to page 1 when filters change
  useMemo(() => {
    setCurrentPage(1);
  }, [selectedPlatform, selectedCampaigns, selectedStatus]);

  // Get unique campaigns for filter
  const uniqueCampaigns = useMemo(() => {
    const campaigns = Array.from(new Set(mockAdGroups.map(ag => ag.campaignId)))
      .map(id => mockCampaigns.find(c => c.id === id))
      .filter(Boolean);
    return campaigns.sort((a, b) => a!.name.localeCompare(b!.name));
  }, []);

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-page-title">Ad Sets</h2>
        </div>
      </div>

      <div className="space-y-4">
        <AdGroupFilterPanel
          selectedPlatform={selectedPlatform}
          onPlatformChange={setSelectedPlatform}
          selectedCampaigns={selectedCampaigns}
          onCampaignChange={setSelectedCampaigns}
          selectedStatus={selectedStatus}
          onStatusChange={setSelectedStatus}
          totalAdGroups={mockAdGroups.length}
          filteredAdGroups={filteredAdGroups.length}
          campaigns={uniqueCampaigns.map(c => ({ id: c!.id, name: c!.name }))}
        />
        <AdGroupTable adGroups={paginatedAdGroups} />
        <div className="flex justify-center">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage > 1) setCurrentPage(currentPage - 1);
                  }}
                  className={currentPage === 1 ? 'pointer-events-none opacity-50' : ''}
                />
              </PaginationItem>

              {getPageNumbers({ currentPage, totalPages }).map((page, index) =>
                page === '...' ? (
                  <PaginationItem key={`ellipsis-${index}`}>
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={page}>
                    <PaginationLink
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        setCurrentPage(page as number);
                      }}
                      isActive={currentPage === page}
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                )
              )}

              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
                  }}
                  className={currentPage === totalPages ? 'pointer-events-none opacity-50' : ''}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </div>
    </div>
  );
}

// Helper function to generate page numbers with ellipsis
function getPageNumbers({ currentPage, totalPages }: { currentPage: number; totalPages: number }) {
  const pages: (number | string)[] = [];
  const showEllipsis = totalPages > 7;

  if (!showEllipsis) {
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
  } else {
    if (currentPage <= 4) {
      for (let i = 1; i <= 5; i++) {
        pages.push(i);
      }
      pages.push('...');
      pages.push(totalPages);
    } else if (currentPage >= totalPages - 3) {
      pages.push(1);
      pages.push('...');
      for (let i = totalPages - 4; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      pages.push('...');
      for (let i = currentPage - 1; i <= currentPage + 1; i++) {
        pages.push(i);
      }
      pages.push('...');
      pages.push(totalPages);
    }
  }

  return pages;
}
