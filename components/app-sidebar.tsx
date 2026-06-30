"use client"

import { useState, useEffect } from "react"
import { LayoutDashboard, Megaphone, ChevronRight, ChevronDown, Layers } from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"

const ADS_EXPANDED_KEY = 'sidebar-ads-expanded'

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [adsExpanded, setAdsExpanded] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(ADS_EXPANDED_KEY)
      return saved ? JSON.parse(saved) : true
    }
    return true
  })

  const [campaignsExpanded, setCampaignsExpanded] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sidebar-campaigns-expanded')
      return saved ? JSON.parse(saved) : false
    }
    return false
  })

  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem(ADS_EXPANDED_KEY, JSON.stringify(adsExpanded))
  }, [adsExpanded])

  useEffect(() => {
    localStorage.setItem('sidebar-campaigns-expanded', JSON.stringify(campaignsExpanded))
  }, [campaignsExpanded])

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-4 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Megaphone className="h-4 w-4" />
          </div>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-semibold">FastGrowth DTC+</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Ads Management</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={() => setAdsExpanded(!adsExpanded)} size="default">
                  <Layers />
                  <span>Ads</span>
                  {adsExpanded ? <ChevronDown className="ml-auto" /> : <ChevronRight className="ml-auto" />}
                </SidebarMenuButton>
                {adsExpanded && (
                  <SidebarMenuSub>
                    {/* Dashboard under Ads */}
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton asChild>
                        <a href="/">
                          <LayoutDashboard />
                          <span>Dashboard</span>
                        </a>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>

                    {/* Campaigns under Ads */}
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton onClick={() => setCampaignsExpanded(!campaignsExpanded)}>
                        <Megaphone />
                        <span>Campaigns</span>
                        {campaignsExpanded ? <ChevronDown className="ml-auto" /> : <ChevronRight className="ml-auto" />}
                      </SidebarMenuSubButton>
                      {campaignsExpanded && (
                        <SidebarMenuSub>
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton asChild>
                              <a href="/campaigns">
                                <span>Campaigns</span>
                              </a>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton asChild>
                              <a href="/ad-groups">
                                <span>Ad Sets</span>
                              </a>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton asChild>
                              <a href="/ads">
                                <span>Ads</span>
                              </a>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        </SidebarMenuSub>
                      )}
                    </SidebarMenuSubItem>
                  </SidebarMenuSub>
                )}
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
