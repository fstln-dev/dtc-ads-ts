'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { mockCampaigns } from '@/lib/mock-data';
import { Campaign } from '@/lib/types';
import {
  getOperationTimestamp,
  getOperationUserEmail,
  getOperationUserName,
  getOperationResourceName,
  getOperationResourceType,
  getOperationChangedFields
} from '@/lib/operation-helpers';
import { ArrowLeft, Copy, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MetricCards } from '@/components/metric-cards';
import { TrendChart } from '@/components/trend-chart';
import { DateRangePicker } from '@/components/date-range-filter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { GoogleLogo, MetaLogo } from '@/components/platform-logos';
import { Separator } from "@/components/ui/separator";
import { AlertFeedbackDialog } from '@/components/alert-feedback-dialog';
import { OperationHistorySidebar } from '@/components/operation-history-sidebar';
import { OperationHistoryButton } from '@/components/operation-history-button';

interface CampaignDetailPageClientProps {
  params: Promise<{ id: string }>;
}

export function CampaignDetailPageClient({ params }: CampaignDetailPageClientProps) {
  const { id } = use(params);
  const campaign = mockCampaigns.find((c) => c.id === id);

  const [startDate, setStartDate] = useState(
    new Date(campaign!.dailyStats[0].date)
  );
  const [endDate, setEndDate] = useState(
    new Date(campaign!.dailyStats[campaign!.dailyStats.length - 1].date)
  );
  const [alertFilter, setAlertFilter] = useState<'all' | 'pending' | 'resolved'>('pending');
  const [selectedAlert, setSelectedAlert] = useState<string | null>(null);
  const [feedbackDialogOpen, setFeedbackDialogOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Check if there are recent operations (within last 7 days)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const recentOperations = campaign!.operationHistory.filter(op => {
    const opDate = new Date(getOperationTimestamp(op));
    return opDate >= sevenDaysAgo;
  });
  const hasRecentOperations = recentOperations.length > 0;

  if (!campaign) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Campaign not found</h1>
          <Link href="/campaigns">
            <Button className="mt-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Campaigns
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const statusColors: Record<Campaign['status'], string> = {
    // Google Ads statuses
    enabled: 'bg-green-100 text-green-800',
    paused: 'bg-yellow-100 text-yellow-800',
    removed: 'bg-gray-100 text-gray-800',
    // Meta Ads statuses
    active: 'bg-green-100 text-green-800',
    archived: 'bg-gray-100 text-gray-800',
    // Legacy status (for backward compatibility)
    ended: 'bg-gray-100 text-gray-800',
  };

  // Filter operations by date range
  const filteredOperations = campaign.operationHistory.filter(op => {
    const opDate = new Date(getOperationTimestamp(op));
    return opDate >= startDate && opDate <= endDate;
  });

  // Filter alerts by status
  const filteredAlerts = campaign.alerts.filter((alert) => {
    if (alertFilter === 'pending') return alert.status === 'pending';
    if (alertFilter === 'resolved') return alert.status === 'resolved';
    return true;
  });

  const alertCount = campaign.alerts.filter(a => a.status === 'pending').length;
  const resolvedCount = campaign.alerts.filter(a => a.status === 'resolved').length;

  const handleFeedbackSubmit = (alertId: string, feedback: 'valid' | 'false_positive' | 'ignored') => {
    console.log(`Alert ${alertId} feedback: ${feedback}`);
    // In a real app, you would send this to your backend
    // For demo purposes, we'll just log it
  };

  // Filter alerts by date range
  const filteredAlertsByDate = filteredAlerts.filter((alert) => {
    const alertDate = new Date(alert.date);
    return alertDate >= startDate && alertDate <= endDate;
  });

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      {/* First row: Back button + Platform logo + Campaign name + Status */}
      <div className="flex items-center gap-3">
        <Link href="/campaigns">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        {campaign.platform === 'google' ? <GoogleLogo /> : <MetaLogo />}
        <h2 className="text-page-title">{campaign.name}</h2>
        <Badge className={statusColors[campaign.status]}>
          {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
        </Badge>
      </div>

      {/* Second row: Campaign ID + Copy button + Operation History button */}
      <div className="flex items-center gap-2 pl-11">
        <code className="text-xs bg-muted px-2 py-0.5 rounded text-muted-foreground">
          {campaign.id}
        </code>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 px-2 text-xs"
          onClick={() => navigator.clipboard.writeText(campaign.id)}
          title="Copy Campaign ID"
        >
          <Copy className="h-3 w-3" />
        </Button>
        <div className="ml-auto">
          <OperationHistoryButton
            onClick={() => setSidebarOpen(true)}
            hasRecentOperations={hasRecentOperations}
            recentCount={recentOperations.length}
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <DateRangePicker
          startDate={startDate}
          endDate={endDate}
          onDateRangeChange={(start, end) => {
            setStartDate(start);
            setEndDate(end);
          }}
        />
      </div>

      {/* Main Content: Analysis Area + Right Sidebar */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Analysis Area (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Metric Cards */}
          <MetricCards
            dailyStats={campaign.dailyStats}
            startDate={startDate}
            endDate={endDate}
          />

          {/* Trend Chart */}
          <TrendChart
            data={campaign.dailyStats}
            startDate={startDate}
            endDate={endDate}
          />

          {/* Operation History - No Card wrapper */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Operation History</h3>
              <Badge variant="secondary">{filteredOperations.length} Operations</Badge>
            </div>
            <div className="relative max-h-[600px] overflow-y-auto pr-2">
              {/* Main vertical timeline */}
              <div className="absolute left-[11px] top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary/20 via-border to-border" />

              <div className="space-y-8 py-2">
                {(() => {
                  // Group operations by date first, then by time
                  const groupedByDate = filteredOperations.reduce((acc, op) => {
                    const timestamp = getOperationTimestamp(op);
                    const date = timestamp.split('T')[0];
                    if (!acc[date]) {
                      acc[date] = {};
                    }
                    const time = timestamp; // Full timestamp for grouping by time
                    if (!acc[date][time]) {
                      acc[date][time] = [];
                    }
                    acc[date][time].push(op);
                    return acc;
                  }, {} as Record<string, Record<string, typeof filteredOperations>>);

                  // Sort dates in descending order
                  const sortedDates = Object.keys(groupedByDate).sort(
                    (a, b) => new Date(b).getTime() - new Date(a).getTime()
                  );

                  return sortedDates.map((date, dateIndex) => (
                    <div key={date} className="relative">
                      {/* Date Header */}
                      <div className="relative flex items-center gap-4 mb-4">
                        {/* Date Node - larger for emphasis */}
                        <div className="relative z-10">
                          <div className="w-5 h-5 rounded-full bg-primary ring-4 ring-background flex-shrink-0" />
                        </div>
                        {/* Date Label */}
                        <div className="flex items-center gap-2.5 -mt-0.5">
                          <span className="text-sm font-bold">
                            {formatOperationDate(date + 'T00:00:00')}
                          </span>
                          <Badge variant="outline" className="text-[10px] h-5 px-2 font-medium">
                            {Object.values(groupedByDate[date]).reduce((sum, ops) => sum + ops.length, 0)} {Object.values(groupedByDate[date]).reduce((sum, ops) => sum + ops.length, 0) === 1 ? 'operation' : 'operations'}
                          </Badge>
                        </div>
                      </div>

                      {/* Time groups for this date */}
                      <div className="ml-7 space-y-4">
                        {(() => {
                          // Sort times in descending order
                          const sortedTimes = Object.keys(groupedByDate[date]).sort(
                            (a, b) => new Date(b).getTime() - new Date(a).getTime()
                          );

                          return sortedTimes.map((time, timeIndex) => {
                            const opsAtTime = groupedByDate[date][time];
                            const timeLabel = new Date(time).toLocaleTimeString('en-US', {
                              hour: '2-digit',
                              minute: '2-digit'
                            });

                            return (
                              <div key={time} className="relative">
                                {/* Connector line from main timeline */}
                                <div className="absolute -left-4 top-3 w-4 h-0.5 bg-border/50" />

                                {/* Time Node */}
                                <div className="relative flex items-center gap-3 mb-2.5">
                                  <div className="relative z-10">
                                    <div className="w-3 h-3 rounded-full bg-primary ring-2 ring-background shadow-sm" />
                                  </div>
                                  {/* Time Label with badge */}
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-semibold text-muted-foreground">
                                      {timeLabel}
                                    </span>
                                    {opsAtTime.length > 1 && (
                                      <Badge variant="secondary" className="text-[10px] h-4 px-1.5">
                                        {opsAtTime.length}
                                      </Badge>
                                    )}
                                  </div>
                                </div>

                                {/* Operations Card for this time */}
                                <div className="ml-10">
                                  <div className="bg-card rounded-lg border shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
                                    {/* Card Header - subtle gradient */}
                                    <div className="bg-gradient-to-r from-muted/50 to-transparent px-4 py-2 border-b">
                                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <span className="font-medium">
                                          {opsAtTime.length === 1 ? 'Single operation' : `${opsAtTime.length} simultaneous operations`}
                                        </span>
                                        <span>•</span>
                                        <span>by {getOperationUserName(opsAtTime[0]) || getOperationUserEmail(opsAtTime[0])}</span>
                                      </div>
                                    </div>

                                    {/* Operations List */}
                                    <div className="p-4">
                                      <div className="space-y-3">
                                        {opsAtTime.map((op, opIndex) => (
                                          <div
                                            key={op.id}
                                            className={opIndex < opsAtTime.length - 1 ? "pb-3 border-b last:border-0 last:pb-0" : ""}
                                          >
                                            {/* Resource Header */}
                                            <div className="flex items-start justify-between gap-3 mb-2">
                                              <div className="flex items-center gap-2 flex-wrap">
                                                <span className="font-semibold text-sm">
                                                  {getOperationResourceName(op)}
                                                </span>
                                                <span className="text-xs text-muted-foreground px-1.5 py-0.5 bg-muted rounded-md">
                                                  {getResourceTypeLabel(getOperationResourceType(op))}
                                                </span>
                                              </div>
                                            </div>

                                            {/* Changed Fields */}
                                            {getOperationChangedFields(op).length > 0 && (
                                              <div className="space-y-1 ml-1">
                                                {getOperationChangedFields(op).map((change: any, idx: number) => (
                                                  <div key={idx} className="text-xs flex items-start gap-2">
                                                    <span className="text-muted-foreground font-medium min-w-[100px]">
                                                      {change.displayName || change.fieldName}:
                                                    </span>
                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                      {change.oldValue !== undefined && (
                                                        <>
                                                          <span className="line-through text-muted-foreground/50">
                                                            {formatValue(change.oldValue)}
                                                          </span>
                                                          <span className="text-primary/60 text-xs">→</span>
                                                        </>
                                                      )}
                                                      <span className="font-semibold text-foreground">
                                                        {formatValue(change.newValue)}
                                                      </span>
                                                    </div>
                                                  </div>
                                                ))}
                                              </div>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          });
                        })()}
                      </div>
                    </div>
                  ));
                })()}
              </div>

              {filteredOperations.length === 0 && (
                <div className="text-center py-12 text-muted-foreground text-sm">
                  No operations in the selected date range
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Sidebar with Alerts + Details */}
        <div className="lg:col-span-1 space-y-4">
          {/* Alerts Card */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Alerts</CardTitle>
                <Badge variant="secondary">
                  {filteredAlertsByDate.length}
                </Badge>
              </div>
              <div className="flex gap-2 flex-wrap pt-2">
                <Button
                  variant={alertFilter === 'pending' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setAlertFilter('pending')}
                  className="h-7 px-2.5 text-xs"
                >
                  Pending ({alertCount})
                </Button>
                <Button
                  variant={alertFilter === 'resolved' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setAlertFilter('resolved')}
                  className="h-7 px-2.5 text-xs"
                >
                  Resolved ({resolvedCount})
                </Button>
                <Button
                  variant={alertFilter === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setAlertFilter('all')}
                  className="h-7 px-2.5 text-xs"
                >
                  All
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                {filteredAlertsByDate.map((alert) => (
                  <div
                    key={alert.id}
                    className={`p-3 rounded-lg border ${
                      alert.status === 'pending'
                        ? 'bg-red-50 border-red-200'
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-sm font-medium ${
                            alert.status === 'pending'
                              ? 'text-red-900'
                              : 'text-gray-700'
                          }`}
                        >
                          {alert.type}
                        </span>
                        {alert.status === 'pending' && (
                          <Badge className="text-xs px-1.5 py-0 h-4 bg-red-100 text-red-800 ml-auto">
                            Pending
                          </Badge>
                        )}
                      </div>
                      <p
                        className={`text-xs ${
                          alert.status === 'pending'
                            ? 'text-red-700'
                            : 'text-gray-600'
                        }`}
                      >
                        {alert.message}
                      </p>
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-muted-foreground">
                            Occurred: {alert.date}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-muted-foreground">
                            Detected: {alert.detectedAt}
                          </span>
                          {alert.status === 'pending' && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-6 px-2 text-xs"
                              onClick={() => {
                                setSelectedAlert(alert.id);
                                setFeedbackDialogOpen(true);
                              }}
                            >
                              Provide Feedback
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {filteredAlertsByDate.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    No alerts in this category
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Campaign Details Card */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Campaign Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">

              {/* Google Ads Fields */}
              {campaign.platform === 'google' && (
                <div className="space-y-4">
                  {/* Account Info */}
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground mb-3 flex items-center gap-2">
                      <span className="w-1 h-4 bg-primary rounded-full"></span>
                      Account Information
                    </h4>
                    <div className="space-y-3 pl-3">
                      <div className="flex items-center justify-between py-1">
                        <span className="text-xs text-muted-foreground">Account ID</span>
                        <span className="text-xs font-medium">{campaign.accountId}</span>
                      </div>
                      <div className="flex items-center justify-between py-1">
                        <span className="text-xs text-muted-foreground">Timezone</span>
                        <span className="text-xs">{campaign.timezone}</span>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Campaign Info */}
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground mb-3 flex items-center gap-2">
                      <span className="w-1 h-4 bg-primary rounded-full"></span>
                      Campaign Settings
                    </h4>
                    <div className="space-y-3 pl-3">
                      <div className="flex items-center justify-between py-1">
                        <span className="text-xs text-muted-foreground">Campaign Type</span>
                        <span className="text-xs capitalize">{campaign.type}</span>
                      </div>
                      <div className="flex items-center justify-between py-1">
                        <span className="text-xs text-muted-foreground">Status</span>
                        <span className="text-xs capitalize">{campaign.status}</span>
                      </div>
                      <div className="flex items-center justify-between py-1">
                        <span className="text-xs text-muted-foreground">Start Date</span>
                        <span className="text-xs">
                          {new Date(campaign.startDate).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-1">
                        <span className="text-xs text-muted-foreground">End Date</span>
                        {campaign.endDate ? (
                          <span className="text-xs">
                            {new Date(campaign.endDate).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground italic">Ongoing</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Budget & Bidding */}
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground mb-3 flex items-center gap-2">
                      <span className="w-1 h-4 bg-primary rounded-full"></span>
                      Budget & Bidding
                    </h4>
                    <div className="space-y-3 pl-3">
                      <div className="flex items-center justify-between py-1">
                        <span className="text-xs text-muted-foreground">Daily Budget</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold">${campaign.budget}/day</span>
                          <Badge variant="outline" className="text-[10px] px-1.5 h-4">Daily</Badge>
                        </div>
                      </div>
                      <div className="flex items-center justify-between py-1">
                        <span className="text-xs text-muted-foreground">Bidding Strategy</span>
                        <span className="text-xs">{campaign.bidStrategy}</span>
                      </div>
                      <div className="flex items-center justify-between py-1">
                        <span className="text-xs text-muted-foreground">Goals</span>
                        <span className="text-xs">{campaign.goals}</span>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Targeting */}
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground mb-3 flex items-center gap-2">
                      <span className="w-1 h-4 bg-primary rounded-full"></span>
                      Targeting
                    </h4>
                    <div className="space-y-3 pl-3">
                      <div className="flex items-start justify-between py-1">
                        <span className="text-xs text-muted-foreground">Locations</span>
                        <div className="flex flex-wrap gap-1 justify-end ml-2 max-w-[60%]">
                          {campaign.locations.length > 0 ? (
                            campaign.locations.map((location) => (
                              <Badge key={location} variant="outline" className="text-[10px]">
                                {location}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-xs text-muted-foreground italic">Global (All Regions)</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between py-1">
                        <span className="text-xs text-muted-foreground">Languages</span>
                        <span className="text-xs">{campaign.languages?.join(', ')}</span>
                      </div>
                      <div className="flex items-center justify-between py-1">
                        <span className="text-xs text-muted-foreground">Ad Schedule</span>
                        <span className="text-xs">{campaign.adSchedule}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Meta Ads Fields */}
              {campaign.platform === 'meta' && (
                <div className="space-y-4">
                  {/* Account Info */}
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground mb-3 flex items-center gap-2">
                      <span className="w-1 h-4 bg-primary rounded-full"></span>
                      Account Information
                    </h4>
                    <div className="space-y-3 pl-3">
                      <div className="flex items-center justify-between py-1">
                        <span className="text-xs text-muted-foreground">Account ID</span>
                        <span className="text-xs font-medium">{campaign.accountId}</span>
                      </div>
                      <div className="flex items-center justify-between py-1">
                        <span className="text-xs text-muted-foreground">Timezone</span>
                        <span className="text-xs">{campaign.timezone}</span>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Campaign Info */}
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground mb-3 flex items-center gap-2">
                      <span className="w-1 h-4 bg-primary rounded-full"></span>
                      Campaign Settings
                    </h4>
                    <div className="space-y-3 pl-3">
                      <div className="flex items-center justify-between py-1">
                        <span className="text-xs text-muted-foreground">Status</span>
                        <span className="text-xs capitalize">{campaign.status}</span>
                      </div>
                      <div className="flex items-center justify-between py-1">
                        <span className="text-xs text-muted-foreground">Objective</span>
                        <span className="text-xs capitalize">{campaign.objective}</span>
                      </div>
                      <div className="flex items-center justify-between py-1">
                        <span className="text-xs text-muted-foreground">Start Date</span>
                        <span className="text-xs">
                          {new Date(campaign.startDate).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-1">
                        <span className="text-xs text-muted-foreground">End Date</span>
                        {campaign.endDate ? (
                          <span className="text-xs">
                            {new Date(campaign.endDate).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground italic">Ongoing</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Budget */}
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground mb-3 flex items-center gap-2">
                      <span className="w-1 h-4 bg-primary rounded-full"></span>
                      Budget
                    </h4>
                    <div className="space-y-3 pl-3">
                      <div className="flex items-center justify-between py-1">
                        <span className="text-xs text-muted-foreground">Daily Budget</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold">${campaign.budget}/day</span>
                          <Badge variant="outline" className="text-[10px] px-1.5 h-4">Daily</Badge>
                        </div>
                      </div>
                      <div className="flex items-center justify-between py-1">
                        <span className="text-xs text-muted-foreground">Advantage+ Campaign Budget</span>
                        <Badge variant="secondary" className="text-[10px]">{campaign.advantagePlusBudget}</Badge>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Targeting */}
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground mb-3 flex items-center gap-2">
                      <span className="w-1 h-4 bg-primary rounded-full"></span>
                      Targeting
                    </h4>
                    <div className="space-y-3 pl-3">
                      <div className="flex items-start justify-between py-1">
                        <span className="text-xs text-muted-foreground">Locations</span>
                        <div className="flex flex-wrap gap-1 justify-end ml-2 max-w-[60%]">
                          {campaign.locations.length > 0 ? (
                            campaign.locations.map((location) => (
                              <Badge key={location} variant="outline" className="text-[10px]">
                                {location}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-xs text-muted-foreground italic">Global (All Regions)</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between py-1">
                        <span className="text-xs text-muted-foreground">Languages</span>
                        <span className="text-xs">{campaign.languages?.join(', ')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </CardContent>
          </Card>
        </div>
      </div>

      {/* Alert Feedback Dialog */}
      <AlertFeedbackDialog
        alert={filteredAlertsByDate.find(a => a.id === selectedAlert) || null}
        open={feedbackDialogOpen}
        onOpenChange={setFeedbackDialogOpen}
        onSubmit={handleFeedbackSubmit}
      />

      {/* Operation History Sidebar */}
      <OperationHistorySidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        campaignId={campaign.id}
        campaignName={campaign.name}
        platform={campaign.platform}
      />
    </div>
  );
}

// Helper function to format operation date
function formatOperationDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return 'Today';
  }
  if (diffDays === 1) {
    return 'Yesterday';
  }
  if (diffDays < 7) {
    return `${diffDays} days ago`;
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Helper function to format value
function formatValue(value: string | number | boolean | null): string {
  if (value === null) {
    return 'null';
  }
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }
  if (typeof value === 'number') {
    if (value > 1000) {
      return value.toLocaleString();
    }
    return value.toString();
  }
  return value;
}

// Helper function to get resource type label
function getResourceTypeLabel(resourceType: string): string {
  const labels: Record<string, string> = {
    campaign: 'Campaign',
    ad_group: 'Ad Set',
    ad: 'Ad',
    keyword: '关键词',
    audience: '受众',
    creative: '创意',
  };
  return labels[resourceType] || resourceType;
}
