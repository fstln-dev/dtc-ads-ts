'use client';

import { useState, useMemo } from 'react';
import { mockAds, mockCampaigns, mockAdGroups } from '@/lib/mock-data';
import { Ad } from '@/lib/types';
import { AdTable } from '@/components/ad-table';
import { AdFilterPanel } from '@/components/ad-filter-panel';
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

export default function AdsPage() {
  const [selectedCampaigns, setSelectedCampaigns] = useState<string[]>([]);
  const [selectedAdGroups, setSelectedAdGroups] = useState<string[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string[]>([]);
  const [selectedApproval, setSelectedApproval] = useState<'all' | Ad['approvalStatus']>('all');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredAds = useMemo(() => {
    return mockAds.filter((ad) => {
      const campaignMatch = selectedCampaigns.length === 0 || selectedCampaigns.includes(ad.campaignId);
      const adGroupMatch = selectedAdGroups.length === 0 || selectedAdGroups.includes(ad.adGroupId);
      const statusMatch = selectedStatus.length === 0 || selectedStatus.includes(ad.status);
      const approvalMatch = selectedApproval === 'all' || ad.approvalStatus === selectedApproval;
      return campaignMatch && adGroupMatch && statusMatch && approvalMatch;
    });
  }, [selectedCampaigns, selectedAdGroups, selectedStatus, selectedApproval]);

  const totalPages = Math.ceil(filteredAds.length / PAGE_SIZE);

  const paginatedAds = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return filteredAds.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredAds, currentPage]);

  // Reset to page 1 when filters change
  useMemo(() => {
    setCurrentPage(1);
  }, [selectedCampaigns, selectedAdGroups, selectedStatus, selectedApproval]);

  // Get unique campaigns for filter
  const uniqueCampaigns = useMemo(() => {
    const campaigns = Array.from(new Set(mockAds.map(ad => ad.campaignId)))
      .map(id => mockCampaigns.find(c => c.id === id))
      .filter(Boolean);
    return campaigns.sort((a, b) => a!.name.localeCompare(b!.name));
  }, []);

  // Get unique ad groups for filter
  const uniqueAdGroups = useMemo(() => {
    const adGroups = Array.from(new Set(mockAds.map(ad => ad.adGroupId)))
      .map(id => {
        const ad = mockAds.find(a => a.adGroupId === id);
        return { id, name: ad?.adSetName || id };
      })
      .filter(Boolean);
    return adGroups.sort((a, b) => a!.name.localeCompare(b!.name));
  }, []);

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-page-title">Ads</h2>
        </div>
      </div>

      <div className="space-y-4">
        <AdFilterPanel
          selectedCampaigns={selectedCampaigns}
          onCampaignChange={setSelectedCampaigns}
          selectedAdGroups={selectedAdGroups}
          onAdGroupChange={setSelectedAdGroups}
          selectedStatus={selectedStatus}
          onStatusChange={setSelectedStatus}
          selectedApproval={selectedApproval}
          onApprovalChange={setSelectedApproval}
          totalAds={mockAds.length}
          filteredAds={filteredAds.length}
          campaigns={uniqueCampaigns.map(c => ({ id: c!.id, name: c!.name }))}
          adGroups={uniqueAdGroups.map(ag => ({ id: ag!.id, name: ag!.name }))}
        />
        <AdTable ads={paginatedAds} />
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
