'use client';

import { useState, useMemo } from 'react';
import { mockCampaigns } from '@/lib/mock-data';
import { Campaign, Platform, CampaignStatus } from '@/lib/types';
import { CampaignTable } from '@/components/campaign-table';
import { CampaignFilterPanel } from '@/components/campaign-filter-panel';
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

export default function CampaignsPage() {
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | 'all'>('all');
  const [selectedStatus, setSelectedStatus] = useState<string[]>([]);
  const [selectedCampaigns, setSelectedCampaigns] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  // Get unique locations for filter
  const uniqueLocations = useMemo(() => {
    const locations = Array.from(new Set(mockCampaigns.flatMap(c => c.locations)))
      .map(id => ({ id, name: id }))
      .sort((a, b) => a.name.localeCompare(b.name));
    return locations;
  }, []);

  const filteredCampaigns = useMemo(() => {
    return mockCampaigns.filter((campaign) => {
      const platformMatch = selectedPlatform === 'all' || campaign.platform === selectedPlatform;
      const statusMatch = selectedStatus.length === 0 || selectedStatus.includes(campaign.status);
      const campaignMatch = selectedCampaigns.length === 0 || selectedCampaigns.includes(campaign.id);
      const locationMatch = selectedLocations.length === 0 || campaign.locations.some(loc => selectedLocations.includes(loc));
      return platformMatch && statusMatch && campaignMatch && locationMatch;
    });
  }, [selectedPlatform, selectedStatus, selectedCampaigns, selectedLocations]);

  const totalPages = Math.ceil(filteredCampaigns.length / PAGE_SIZE);

  const paginatedCampaigns = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return filteredCampaigns.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredCampaigns, currentPage]);

  // Reset to page 1 when filters change
  useMemo(() => {
    setCurrentPage(1);
  }, [selectedPlatform, selectedStatus, selectedCampaigns, selectedLocations]);

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-page-title">Campaigns</h2>
        </div>
      </div>

      <div className="space-y-4">
        <CampaignFilterPanel
          selectedPlatform={selectedPlatform}
          onPlatformChange={setSelectedPlatform}
          selectedStatus={selectedStatus}
          onStatusChange={setSelectedStatus}
          totalCampaigns={mockCampaigns.length}
          filteredCampaigns={filteredCampaigns.length}
          campaigns={mockCampaigns.map(c => ({ id: c.id, name: c.name }))}
          selectedCampaigns={selectedCampaigns}
          onCampaignChange={setSelectedCampaigns}
          selectedLocations={selectedLocations}
          onLocationChange={setSelectedLocations}
          locationOptions={uniqueLocations}
        />
        <CampaignTable campaigns={paginatedCampaigns} />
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
