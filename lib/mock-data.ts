import { Campaign, AdGroup, Ad, Platform, CampaignStatus, CampaignType, AdGroupStatus, AdStatus, AdType, ApprovalStatus, DailyStats, Creative, Operation, Alert } from './types';
import { PlatformOperation } from './types-operations';
import { generateMockOperations } from './mock-operations';

// Simple hash function to generate deterministic numbers from strings
function stringToHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
}

// Seeded random number generator based on a seed string
function seededRandom(seed: string): number {
  const hash = stringToHash(seed);
  return (hash % 10000) / 10000; // Normalize to 0-1
}

// Generate seeded random number in range
function seededRandomRange(seed: string, min: number, max: number): number {
  const random = seededRandom(seed);
  return min + (random * (max - min));
}

// Generate seeded random integer
function seededRandomInt(seed: string, min: number, max: number): number {
  return Math.floor(seededRandomRange(seed, min, max + 1));
}

// Pick item from array using seeded random
function seededPick<T>(seed: string, array: T[]): T {
  const index = seededRandomInt(seed, 0, array.length - 1);
  return array[index];
}

function randomDate(start: Date, end: Date, seed: string): string {
  const startTime = start.getTime();
  const endTime = end.getTime();
  const randomTime = seededRandomRange(seed, startTime, endTime);
  return new Date(randomTime).toISOString().split('T')[0];
}

function generateDailyStats(startDate: string, days: number): DailyStats[] {
  const stats: DailyStats[] = [];
  const start = new Date(startDate);

  for (let i = 0; i < days; i++) {
    const date = new Date(start);
    date.setDate(date.getDate() + i);

    // Generate consistent, predictable data based on date index
    const dayIndex = i;
    const baseImpressions = 15000 + (dayIndex * 500); // Increasing trend
    const baseClicks = Math.floor(baseImpressions * 0.02); // ~2% CTR baseline
    const baseSpent = baseClicks * 1.2; // $1.20 per click
    const baseConversions = Math.floor(baseClicks * 0.08); // ~8% conv rate

    // Add some weekly patterns (Monday-Friday higher, weekends lower)
    const dayOfWeek = date.getDay();
    const weeklyMultiplier = (dayOfWeek === 0 || dayOfWeek === 6) ? 0.8 : 1.1;

    const impressions = Math.floor(baseImpressions * weeklyMultiplier);
    const clicks = Math.floor(impressions * 0.02 * weeklyMultiplier);
    const spent = baseSpent * weeklyMultiplier;
    const conversions = Math.floor(baseConversions * weeklyMultiplier * 0.95);

    stats.push({
      date: date.toISOString().split('T')[0],
      spent: Math.round(spent * 100) / 100,
      impressions,
      clicks,
      conversions,
      ctr: Math.round((clicks / impressions) * 1000) / 10,
      cpa: conversions > 0 ? Math.round((spent / conversions) * 100) / 100 : 0,
      roas: conversions > 0 ? Math.round((conversions * 50 / spent) * 100) / 100 : 0,
    });
  }

  return stats;
}

function generateCreatives(campaignId: number, count: number): Creative[] {
  const creatives: Creative[] = [];
  const images = [
    'https://placehold.co/400x400/e2e8f0/64748b?text=Ad+1',
    'https://placehold.co/400x400/e2e8f0/64748b?text=Ad+2',
    'https://placehold.co/400x400/e2e8f0/64748b?text=Ad+3',
  ];

  for (let i = 0; i < count; i++) {
    const seed = `creative-${campaignId}-${i}`;
    creatives.push({
      id: `creative-${campaignId}-${i}`,
      type: 'image',
      imageUrl: images[i % images.length],
      previewText: `Preview text ${i + 1}`,
      headline: `Headline ${i + 1} - Limited Time Offer`,
      description: `Description text for ad creative ${i + 1}. Shop now and save big!`,
    });
  }

  return creatives;
}

// Generate Alerts for a Campaign
function generateAlerts(campaignId: string, campaignStartDate: string): Alert[] {
  const alerts: Alert[] = [];

  const startDate = new Date(campaignStartDate);

  // Generate deterministic number of alerts (6-12 alerts based on campaign hash)
  const alertCount = seededRandomInt(campaignId, 6, 12);

  for (let i = 0; i < alertCount; i++) {
    const seed = `alert-${campaignId}-${i}`;
    // Generate alerts within the dailyStats range (0-29 days after start)
    const daysAfterStart = seededRandomInt(seed, 0, 29);
    const alertDate = new Date(startDate);
    alertDate.setDate(alertDate.getDate() + daysAfterStart);

    // Determine status - mix of pending and resolved
    // More recent alerts (last 14 days from the end) are pending, older ones are resolved
    const daysFromEnd = 29 - daysAfterStart;
    const isRecent = daysFromEnd < 14;
    const status = isRecent ? 'pending' : 'resolved';

    // Ensure at least 2 pending alerts per campaign
    const forcePending = i < 2;

    // Generate detailed alert message based on alert type
    const alertTypeIndex = seededRandomInt(`${seed}-type`, 0, 11);
    let alertType = '';
    let severity: 'high' | 'medium' | 'low' = 'medium';
    let message = '';

    switch (alertTypeIndex) {
      case 0: // Budget Overspend
        alertType = 'Budget Overspend';
        severity = 'high';
        const spent = seededRandomRange(`${seed}-spent`, 180, 350);
        const budget = seededRandomRange(`${seed}-budget`, 150, 250);
        const overBudgetPercent = Math.round(((spent - budget) / budget) * 100);
        message = `Today's spend $${spent.toFixed(2)} exceeded daily budget $${budget} by ${overBudgetPercent}%`;
        break;

      case 1: // ROI Drop
        alertType = 'ROI Drop';
        severity = 'high';
        const oldRoi = seededRandomRange(`${seed}-oldroi`, 2.5, 4.0);
        const currentRoi = seededRandomRange(`${seed}-currroi`, 1.5, 2.8);
        const roiDropPercent = Math.round(((oldRoi - currentRoi) / oldRoi) * 100);
        message = `7-day ROI dropped from ${oldRoi.toFixed(1)} to ${currentRoi.toFixed(1)}, down ${roiDropPercent}%`;
        break;

      case 2: // Low CTR
        alertType = 'Low CTR';
        severity = 'medium';
        const ctr = seededRandomRange(`${seed}-ctr`, 0.5, 1.2);
        const avgCtr = seededRandomRange(`${seed}-avgctr`, 1.3, 2.0);
        message = `CTR ${ctr.toFixed(1)}% is below average ${avgCtr.toFixed(1)}%`;
        break;

      case 3: // Conversion Rate Drop
        alertType = 'Conversion Rate Drop';
        severity = 'high';
        const oldConv = seededRandomRange(`${seed}-oldconv`, 2.0, 3.0);
        const currConv = seededRandomRange(`${seed}-currconv`, 1.2, 2.2);
        message = `Conversion rate dropped from ${oldConv.toFixed(1)}% to ${currConv.toFixed(1)}%, below target`;
        break;

      case 4: // Narrow Audience
        alertType = 'Narrow Audience';
        severity = 'medium';
        const reach = seededRandomInt(`${seed}-reach`, 5000, 15000);
        message = `Audience reach under ${reach.toLocaleString()}, consider widening targeting`;
        break;

      case 5: // CPM Spike
        alertType = 'CPM Spike';
        severity = 'medium';
        const oldCpm = seededRandomRange(`${seed}-oldcpm`, 4.0, 6.5);
        const currCpm = seededRandomRange(`${seed}-currcpm`, 7.0, 10.5);
        const cpmRisePercent = Math.round(((currCpm - oldCpm) / oldCpm) * 100);
        message = `CPM rose from $${oldCpm.toFixed(1)} to $${currCpm.toFixed(1)}, up ${cpmRisePercent}%`;
        break;

      case 6: // Low Impressions
        alertType = 'Low Impressions';
        severity = 'low';
        const dropPercent = seededRandomInt(`${seed}-drop`, 35, 55);
        message = `Impressions down ${dropPercent}% in last 3 days, may affect conversions`;
        break;

      case 7: // High CPA
        alertType = 'High CPA';
        severity = 'high';
        const cpa = seededRandomRange(`${seed}-cpa`, 14.0, 22.0);
        const targetCpa = seededRandomRange(`${seed}-targetcpa`, 10.0, 13.0);
        const cpaOverPercent = Math.round(((cpa - targetCpa) / targetCpa) * 100);
        message = `CPA $${cpa.toFixed(2)} exceeds target $${targetCpa.toFixed(0)} by ${cpaOverPercent}%`;
        break;

      case 8: // Ad Fatigue
        alertType = 'Ad Fatigue';
        severity = 'medium';
        const daysRunning = seededRandomInt(`${seed}-days`, 25, 45);
        message = `Ads running ${daysRunning} days with declining CTR, refresh creative recommended`;
        break;

      case 9: // Rising Cost per Conversion
        alertType = 'Rising Cost per Conversion';
        severity = 'medium';
        const oldCost = seededRandomRange(`${seed}-oldcost`, 10.0, 13.0);
        const currCost = seededRandomRange(`${seed}-currcost`, 15.0, 19.0);
        message = `Cost per conversion rose from $${oldCost.toFixed(0)} to $${currCost.toFixed(1)}`;
        break;

      case 10: // High Frequency
        alertType = 'High Frequency';
        severity = 'low';
        const freq = seededRandomRange(`${seed}-freq`, 7.0, 10.5);
        message = `Users seeing ads ${freq.toFixed(1)}x on average, above recommended 5-6x`;
        break;

      case 11: // Poor Mobile Performance
        alertType = 'Poor Mobile Performance';
        severity = 'medium';
        const mobileRoi = seededRandomRange(`${seed}-mobile`, 1.2, 2.2);
        const desktopRoi = seededRandomRange(`${seed}-desktop`, 2.4, 3.2);
        message = `Mobile ROI ${mobileRoi.toFixed(1)} below desktop ${desktopRoi.toFixed(1)}`;
        break;

      default:
        alertType = 'Unknown Anomaly';
        message = 'Further investigation required';
    }

    alerts.push({
      id: `alert-${campaignId}-${i}`,
      type: alertType,
      severity,
      message,
      date: alertDate.toISOString().split('T')[0],
      // Detection time is 0-3 days after the actual occurrence
      detectedAt: new Date(alertDate.getTime() + seededRandomInt(`${seed}-delay`, 0, 72) * 60 * 60 * 1000).toISOString().split('T')[0],
      status: forcePending ? 'pending' : status,
    });
  }

  // Sort by date descending (most recent first)
  return alerts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

function generateOperationHistory(campaignId: string, campaignStartDate: string, platform: 'google' | 'meta'): PlatformOperation[] {
  const campaignName = `Campaign ${campaignId.split('-')[1]}`;
  return generateMockOperations(campaignId, campaignName, platform, 10);
}

// Helper functions to generate realistic field changes for each resource type
function generateCampaignChanges(seed: string, operationType: number, daysAfterStart: number): import('./types').ChangedField[] {
  const fieldNames: Record<string, string> = {
    status: 'Status',
    budget: 'Daily Budget',
    bid_strategy: 'Bidding Strategy',
    start_date: 'Start Date',
    end_date: 'End Date',
    target_cpa: 'Target CPA',
    ad_schedule: 'Ad Schedule',
    name: 'Campaign Name',
  };

  const changes: import('./types').ChangedField[] = [];

  // Determine if this operation should have multiple field changes (30% chance)
  const hasMultipleChanges = seededRandomInt(`${seed}-multiple`, 0, 9) < 3;

  switch (operationType % 6) {
    case 0: // Budget change (sometimes with bid strategy)
      const oldBudget = seededRandomRange(`${seed}-oldbudget`, 100, 200);
      const newBudget = seededRandomRange(`${seed}-newbudget`, oldBudget * 0.8, oldBudget * 1.5);
      changes.push({
        fieldName: 'budget',
        displayName: fieldNames.budget,
        oldValue: `$${oldBudget.toFixed(2)}`,
        newValue: `$${newBudget.toFixed(2)}`,
      });

      if (hasMultipleChanges) {
        // Add bid strategy change too
        const strategies = ['Manual CPC', 'Maximize Clicks', 'Maximize Conversions', 'Target CPA', 'Target ROAS'];
        changes.push({
          fieldName: 'bid_strategy',
          displayName: fieldNames.bid_strategy,
          oldValue: strategies[seededRandomInt(`${seed}-oldbid`, 0, strategies.length - 2)],
          newValue: strategies[seededRandomInt(`${seed}-newbid`, 1, strategies.length - 1)],
        });
      }
      break;

    case 1: // Bid strategy change (sometimes with target CPA)
      const strategies = ['Manual CPC', 'Maximize Clicks', 'Maximize Conversions', 'Target CPA', 'Target ROAS'];
      changes.push({
        fieldName: 'bid_strategy',
        displayName: fieldNames.bid_strategy,
        oldValue: strategies[seededRandomInt(`${seed}-oldbid`, 0, strategies.length - 2)],
        newValue: strategies[seededRandomInt(`${seed}-newbid`, 1, strategies.length - 1)],
      });

      if (hasMultipleChanges) {
        // Add target CPA change too
        const oldCpa = seededRandomRange(`${seed}-oldcpa`, 12, 25);
        const newCpa = seededRandomRange(`${seed}-newcpa`, 8, 20);
        changes.push({
          fieldName: 'target_cpa',
          displayName: fieldNames.target_cpa,
          oldValue: `$${oldCpa.toFixed(2)}`,
          newValue: `$${newCpa.toFixed(2)}`,
        });
      }
      break;

    case 2: // Status change (sometimes with end date)
      const statuses = ['active', 'paused', 'removed'];
      changes.push({
        fieldName: 'status',
        displayName: fieldNames.status,
        oldValue: statuses[0],
        newValue: statuses[seededRandomInt(`${seed}-newstatus`, 0, 2)],
      });

      if (hasMultipleChanges) {
        // Add end date change too
        const hasEndDate = seededRandomInt(`${seed}-hasend`, 0, 1) === 1;
        changes.push({
          fieldName: 'end_date',
          displayName: fieldNames.end_date,
          newValue: hasEndDate ? '2025-03-31' : 'Ongoing',
        });
      }
      break;

    case 3: // Target CPA change (sometimes with budget)
      const oldCpa = seededRandomRange(`${seed}-oldcpa`, 12, 25);
      const newCpa = seededRandomRange(`${seed}-newcpa`, 8, 20);
      changes.push({
        fieldName: 'target_cpa',
        displayName: fieldNames.target_cpa,
        oldValue: `$${oldCpa.toFixed(2)}`,
        newValue: `$${newCpa.toFixed(2)}`,
      });

      if (hasMultipleChanges) {
        // Add budget change too
        const oldBudget = seededRandomRange(`${seed}-oldbudget2`, 100, 200);
        const newBudget = seededRandomRange(`${seed}-newbudget2`, oldBudget * 0.8, oldBudget * 1.5);
        changes.push({
          fieldName: 'budget',
          displayName: fieldNames.budget,
          oldValue: `$${oldBudget.toFixed(2)}`,
          newValue: `$${newBudget.toFixed(2)}`,
        });
      }
      break;

    case 4: // Ad schedule change
      changes.push({
        fieldName: 'ad_schedule',
        displayName: fieldNames.ad_schedule,
        oldValue: 'All Day',
        newValue: seededRandomInt(`${seed}-schedule`, 0, 1) === 0 ? 'Mon-Fri: 9AM-6PM' : 'Mon-Sun: 8AM-10PM',
      });

      if (hasMultipleChanges) {
        // Add bid strategy change too
        const strategies4 = ['Manual CPC', 'Maximize Clicks', 'Maximize Conversions', 'Target CPA', 'Target ROAS'];
        changes.push({
          fieldName: 'bid_strategy',
          displayName: fieldNames.bid_strategy,
          oldValue: strategies4[seededRandomInt(`${seed}-oldbid2`, 0, strategies4.length - 2)],
          newValue: strategies4[seededRandomInt(`${seed}-newbid2`, 1, strategies4.length - 1)],
        });
      }
      break;

    case 5: // Multiple changes (end date + budget + bid strategy)
      const hasEndDate = seededRandomInt(`${seed}-hasend`, 0, 1) === 1;
      changes.push({
        fieldName: 'end_date',
        displayName: fieldNames.end_date,
        newValue: hasEndDate ? '2025-03-31' : 'Ongoing',
      });

      // Always add multiple changes for this type
      const oldBudget3 = seededRandomRange(`${seed}-oldbudget3`, 100, 200);
      const newBudget3 = seededRandomRange(`${seed}-newbudget3`, oldBudget3 * 0.8, oldBudget3 * 1.5);
      changes.push({
        fieldName: 'budget',
        displayName: fieldNames.budget,
        oldValue: `$${oldBudget3.toFixed(2)}`,
        newValue: `$${newBudget3.toFixed(2)}`,
      });

      const strategies5 = ['Manual CPC', 'Maximize Clicks', 'Maximize Conversions', 'Target CPA', 'Target ROAS'];
      changes.push({
        fieldName: 'bid_strategy',
        displayName: fieldNames.bid_strategy,
        oldValue: strategies5[seededRandomInt(`${seed}-oldbid3`, 0, strategies5.length - 2)],
        newValue: strategies5[seededRandomInt(`${seed}-newbid3`, 1, strategies5.length - 1)],
      });
      break;
  }

  return changes;
}

function generateAdGroupChanges(seed: string, operationType: number): import('./types').ChangedField[] {
  const fieldNames: Record<string, string> = {
    status: 'Status',
    default_bid: 'Default Bid',
    bid_strategy: 'Bidding Strategy',
    target_cpa: 'Target CPA',
    name: 'Ad Set Name',
  };

  const changes: import('./types').ChangedField[] = [];

  switch (operationType % 4) {
    case 0: // Status toggle
      changes.push({
        fieldName: 'status',
        displayName: fieldNames.status,
        oldValue: 'active',
        newValue: 'paused',
      });
      break;

    case 1: // Bid adjustment
      const oldBid = seededRandomRange(`${seed}-oldbid`, 1.0, 3.0);
      const newBid = seededRandomRange(`${seed}-newbid`, oldBid + 0.5, oldBid + 1.5);
      changes.push({
        fieldName: 'default_bid',
        displayName: fieldNames.default_bid,
        oldValue: `$${oldBid.toFixed(2)}`,
        newValue: `$${newBid.toFixed(2)}`,
      });
      break;

    case 2: // Target CPA
      const oldCpa = seededRandomRange(`${seed}-oldcpa`, 10, 20);
      const newCpa = seededRandomRange(`${seed}-newcpa`, oldCpa - 5, oldCpa + 3);
      changes.push({
        fieldName: 'target_cpa',
        displayName: fieldNames.target_cpa,
        oldValue: `$${oldCpa.toFixed(2)}`,
        newValue: `$${Math.max(5, newCpa).toFixed(2)}`,
      });
      break;

    case 3: // Strategy change
      changes.push({
        fieldName: 'bid_strategy',
        displayName: fieldNames.bid_strategy,
        oldValue: 'Manual CPC',
        newValue: 'Maximize Conversions',
      });
      break;
  }

  return changes;
}

function generateAdChanges(seed: string, operationType: number): import('./types').ChangedField[] {
  const changes: import('./types').ChangedField[] = [];

  switch (operationType % 3) {
    case 0: // Status change
      changes.push({
        fieldName: 'status',
        displayName: 'Status',
        oldValue: 'active',
        newValue: 'paused',
      });
      break;

    case 1: // Creative update
      changes.push({
        fieldName: 'headline',
        displayName: 'Headline',
        oldValue: 'Shop Now - 50% Off',
        newValue: `Limited Time - ${seededRandomInt(`${seed}-discount`, 20, 50)}% Off`,
      });
      break;

    case 2: // Description update
      changes.push({
        fieldName: 'description',
        displayName: 'Description',
        oldValue: 'Don\'t miss our summer sale',
        newValue: 'Exclusive offers available while supplies last',
      });
      break;
  }

  return changes;
}

function generateKeywordChanges(seed: string, operationType: number): import('./types').ChangedField[] {
  const changes: import('./types').ChangedField[] = [];

  switch (operationType % 3) {
    case 0: // Add keyword
      changes.push({
        fieldName: 'keyword',
        displayName: 'Keyword',
        newValue: `+"${['summer sale', 'best deals', 'free shipping'][seededRandomInt(`${seed}-kw`, 0, 2)]}"`,
      });
      break;

    case 1: // Bid adjustment
      const oldBid = seededRandomRange(`${seed}-oldbid`, 1.5, 3.0);
      changes.push({
        fieldName: 'max_cpc',
        displayName: 'Max CPC',
        oldValue: `$${oldBid.toFixed(2)}`,
        newValue: `$${(oldBid + 0.5).toFixed(2)}`,
      });
      break;

    case 2: // Status change
      changes.push({
        fieldName: 'status',
        displayName: 'Status',
        oldValue: 'active',
        newValue: seededRandomInt(`${seed}-status`, 0, 1) === 0 ? 'paused' : 'active',
      });
      break;
  }

  return changes;
}

function generateAudienceChanges(seed: string, operationType: number): import('./types').ChangedField[] {
  const changes: import('./types').ChangedField[] = [];

  switch (operationType % 2) {
    case 0: // Audience expansion
      const oldSize = seededRandomInt(`${seed}-oldsize`, 50000, 200000);
      changes.push({
        fieldName: 'audience_size',
        displayName: 'Audience Size',
        oldValue: `${(oldSize / 1000).toFixed(0)}K`,
        newValue: `${((oldSize * 1.5) / 1000).toFixed(0)}K`,
      });
      break;

    case 1: // Add exclusion
      changes.push({
        fieldName: 'excluded_audiences',
        displayName: 'Excluded Audiences',
        newValue: '+ Purchasers (Last 30 days)',
      });
      break;
  }

  return changes;
}

function generateCreativeChanges(seed: string, operationType: number): import('./types').ChangedField[] {
  const changes: import('./types').ChangedField[] = [];

  switch (operationType % 2) {
    case 0: // New creative
      changes.push({
        fieldName: 'creative_status',
        displayName: 'Creative Status',
        newValue: 'Active',
      });
      break;

    case 1: // Image update
      changes.push({
        fieldName: 'image_asset',
        displayName: 'Image Asset',
        oldValue: 'summer_banner_v1.jpg',
        newValue: 'summer_banner_v2.jpg',
      });
      break;
  }

  return changes;
}

// Generate Ads for an AdGroup
function generateAds(adGroupId: string, campaignId: string, campaignName: string, count: number): Ad[] {
  const ads: Ad[] = [];
  const statuses: AdStatus[] = ['active', 'paused', 'removed'];
  const approvalStatuses: ApprovalStatus[] = ['approved', 'pending', 'disapproved'];
  const adTypes: AdType[] = ['text', 'image', 'video', 'responsive'];

  for (let i = 0; i < count; i++) {
    const seed = `ad-${adGroupId}-${i}`;
    const impressions = seededRandomInt(`${seed}-impressions`, 1000, 50000);
    const ctr = seededRandomRange(`${seed}-ctr`, 0.01, 0.09);
    const clicks = Math.floor(impressions * ctr);
    const cpc = seededRandomRange(`${seed}-cpc`, 0.5, 2.5);
    const spent = clicks * cpc;
    const convRate = seededRandomRange(`${seed}-convrate`, 0.02, 0.27);
    const conversions = Math.floor(clicks * convRate);

    ads.push({
      id: `ad-${adGroupId}-${i}`,
      adGroupId,
      adSetName: `Ad Set ${adGroupId}`,
      campaignId,
      campaignName,
      type: seededPick(`${seed}-type`, adTypes),
      status: seededPick(`${seed}-status`, statuses),
      approvalStatus: seededPick(`${seed}-approval`, approvalStatuses),
      headline: `Special Offer - Save ${seededRandomInt(`${seed}-discount`, 10, 40)}% Today`,
      description: `Don't miss out on our amazing deals. Shop now and get free shipping on orders over $50.`,
      displayUrl: 'www.example.com',
      finalUrl: 'https://www.example.com/promo',
      spent: Math.round(spent * 100) / 100,
      impressions,
      clicks,
      ctr: Math.round((clicks / impressions) * 1000) / 10,
      avgCpc: clicks > 0 ? Math.round((spent / clicks) * 100) / 100 : 0,
      conversions,
      conversionRate: clicks > 0 ? Math.round((conversions / clicks) * 1000) / 10 : 0,
      costPerConversion: conversions > 0 ? Math.round((spent / conversions) * 100) / 100 : 0,
    });
  }

  return ads;
}

// Generate AdGroups for a Campaign
function generateAdGroups(campaign: Campaign, count: number): AdGroup[] {
  const adGroups: AdGroup[] = [];
  const statuses: AdGroupStatus[] = ['active', 'paused', 'removed'];
  const bidStrategies = ['Maximize Clicks', 'Maximize Conversions', 'Manual CPC', 'Target CPA'];

  for (let i = 0; i < count; i++) {
    const seed = `adgroup-${campaign.id}-${i}`;
    const impressions = seededRandomInt(`${seed}-impressions`, 10000, 500000);
    const ctr = seededRandomRange(`${seed}-ctr`, 0.01, 0.09);
    const clicks = Math.floor(impressions * ctr);
    const cpc = seededRandomRange(`${seed}-cpc`, 0.5, 3.5);
    const spent = clicks * cpc;
    const convRate = seededRandomRange(`${seed}-convrate`, 0.02, 0.27);
    const conversions = Math.floor(clicks * convRate);

    const adGroupId = `adgroup-${campaign.id}-${i}`;

    const adGroup: AdGroup = {
      id: adGroupId,
      name: `${campaign.name} - Ad Set ${i + 1}`,
      campaignId: campaign.id,
      campaignName: campaign.name,
      status: seededPick(`${seed}-status`, statuses),
      defaultBid: Math.round(seededRandomRange(`${seed}-bid`, 0.5, 5.5) * 100) / 100,
      bidStrategy: seededPick(`${seed}-bidstrategy`, bidStrategies),
      spent: Math.round(spent * 100) / 100,
      impressions,
      clicks,
      ctr: Math.round((clicks / impressions) * 1000) / 10,
      avgCpc: clicks > 0 ? Math.round((spent / clicks) * 100) / 100 : 0,
      conversions,
      conversionRate: clicks > 0 ? Math.round((conversions / clicks) * 1000) / 10 : 0,
      costPerConversion: conversions > 0 ? Math.round((spent / conversions) * 100) / 100 : 0,
      roas: conversions > 0 ? Math.round((conversions * 50 / spent) * 100) / 100 : 0,
      labels: [],
      ads: generateAds(adGroupId, campaign.id, campaign.name, seededRandomInt(`${seed}-adcount`, 2, 6)),
    };

    adGroups.push(adGroup);
  }

  return adGroups;
}

function generateCampaign(id: number, platform: Platform): Campaign {
  // Define platform-specific statuses
  const googleStatuses: CampaignStatus[] = ['enabled', 'paused', 'removed'];
  const metaStatuses: CampaignStatus[] = ['active', 'paused', 'archived'];

  const statuses = platform === 'google' ? googleStatuses : metaStatuses;
  const types: CampaignType[] = ['search', 'display', 'shopping', 'video', 'performance-max'];
  const objectives = ['Conversions', 'Traffic', 'Awareness', 'Leads'];
  const bidStrategies = ['Maximize Clicks', 'Maximize Conversions', 'Manual CPC', 'Target CPA', 'Target ROAS'];
  const locationsList = [
    ['United States', 'Canada'],
    ['United Kingdom', 'Germany', 'France'],
    ['Australia', 'New Zealand'],
    ['Japan', 'South Korea'],
    ['United States', 'Canada', 'United Kingdom', 'Germany', 'France', 'Italy', 'Spain'],
    ['Brazil', 'Argentina', 'Mexico', 'Colombia', 'Chile', 'Peru'],
    ['China', 'Japan', 'South Korea', 'India', 'Singapore', 'Thailand', 'Malaysia', 'Indonesia'],
    ['United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Kuwait', 'Bahrain', 'Oman'],
  ];
  const labelsList = [
    ['Brand', 'High Priority'],
    ['Prospecting', 'Q1'],
    ['Retargeting', 'Holiday'],
    ['Testing'],
  ];

  const campaignId = `campaign-${id}`;
  const startDate = randomDate(
    new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
    new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    `${campaignId}-start`
  );
  const createdAtDate = new Date(new Date(startDate).getTime() - seededRandomRange(`${campaignId}-created`, 0, 7) * 24 * 60 * 60 * 1000);
  const createdAt = createdAtDate.toISOString().split('T')[0];
  const updatedAtDate = new Date(Math.max(createdAtDate.getTime(), new Date().getTime() - seededRandomRange(`${campaignId}-updated`, 0, 30) * 24 * 60 * 60 * 1000));
  const updatedAt = updatedAtDate.toISOString();
  const statusValue = seededPick(`${campaignId}-status`, statuses);

  // Determine if campaign should have an end date based on status
  const shouldHaveEndDate = (platform === 'google' && statusValue === 'removed') ||
                          (platform === 'meta' && statusValue === 'archived');
  const endDate = shouldHaveEndDate ? randomDate(new Date(startDate), new Date(), `${campaignId}-end`) : null;

  const impressions = seededRandomInt(`${campaignId}-impressions`, 10000, 500000);
  const ctr = seededRandomRange(`${campaignId}-ctr`, 0.01, 0.09);
  const clicks = Math.floor(impressions * ctr);
  const cpc = seededRandomRange(`${campaignId}-cpc`, 0.5, 3.5);
  const spent = clicks * cpc;
  const convRate = seededRandomRange(`${campaignId}-convrate`, 0.02, 0.27);
  const conversions = Math.floor(clicks * convRate);

  const type = seededPick(`${campaignId}-type`, types);

  // Generate platform-specific fields
  const accountId = platform === 'google'
    ? `${seededRandomInt(`${campaignId}-acc1`, 100, 999)}-${seededRandomInt(`${campaignId}-acc2`, 100, 999)}-${seededRandomInt(`${campaignId}-acc3`, 1000, 9999)}`
    : `act_${seededRandomInt(`${campaignId}-metaacc`, 1000000000, 9999999999)}`;

  const timezone = 'GMT+8 (Pacific Time)';
  const languages = ['English', 'Spanish', 'French'].slice(0, seededRandomInt(`${campaignId}-langcount`, 1, 3));
  const adSchedule = platform === 'google'
    ? seededPick(`${campaignId}-adschedule`, ['Mon-Fri: 9AM-6PM', 'Mon-Sun: 8AM-10PM', 'All Day'])
    : undefined;
  const goals = platform === 'google'
    ? seededPick(`${campaignId}-goals`, ['Maximize Conversions', 'Maximize Clicks', 'Target CPA', 'Target ROAS'])
    : undefined;
  const advantagePlusBudget = platform === 'meta'
    ? seededPick(`${campaignId}-advplus`, ['On', 'Off'])
    : undefined;

  const campaign: Campaign = {
    id: campaignId,
    name: `${type.charAt(0).toUpperCase() + type.slice(1)} Campaign ${id}`,
    platform,
    status: statusValue,
    type,
    budget: seededRandomInt(`${campaignId}-budget`, 100, 2100),
    bidStrategy: seededPick(`${campaignId}-bidstrategy`, bidStrategies),
    accountId,
    timezone,
    adSchedule,
    goals,
    languages,
    advantagePlusBudget,
    startDate,
    endDate,
    createdAt,
    updatedAt,
    spent: Math.round(spent * 100) / 100,
    impressions,
    clicks,
    ctr: Math.round((clicks / impressions) * 1000) / 10,
    avgCpc: clicks > 0 ? Math.round((spent / clicks) * 100) / 100 : 0,
    avgCpm: impressions > 0 ? Math.round((spent / impressions) * 1000) / 1000 : 0,
    conversions,
    conversionRate: clicks > 0 ? Math.round((conversions / clicks) * 1000) / 10 : 0,
    costPerConversion: conversions > 0 ? Math.round((spent / conversions) * 100) / 100 : 0,
    roas: conversions > 0 ? Math.round((conversions * 50 / spent) * 100) / 100 : 0,
    objective: seededPick(`${campaignId}-objective`, objectives),
    targetAudience: `Users aged ${seededRandomInt(`${campaignId}-agemin`, 18, 48)}-${seededRandomInt(`${campaignId}-agemax`, 35, 65)}, interested in shopping, technology`,
    locations: (id % 10 === 0) ? locationsList[4] :
               (id % 10 === 1) ? locationsList[5] :
               (id % 10 === 2) ? locationsList[6] :
               (id % 10 === 3) ? locationsList[7] :
               seededPick(`${campaignId}-locations`, locationsList.slice(0, 4)),
    labels: seededPick(`${campaignId}-labels`, labelsList),
    creatives: generateCreatives(id, seededRandomInt(`${campaignId}-creativecount`, 1, 4)),
    dailyStats: generateDailyStats(startDate, 30),
    adGroups: [],
    operationHistory: generateOperationHistory(String(id), startDate, platform),
    alerts: generateAlerts(String(id), startDate),
  };

  // Generate AdGroups for this campaign
  campaign.adGroups = generateAdGroups(campaign, seededRandomInt(`${campaignId}-adgroupcount`, 2, 6));

  return campaign;
}

export function generateMockCampaigns(count: number = 40): Campaign[] {
  const campaigns: Campaign[] = [];

  for (let i = 1; i <= count; i++) {
    const platform: Platform = i % 2 === 0 ? 'google' : 'meta';
    campaigns.push(generateCampaign(i, platform));
  }

  return campaigns.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
}

// Flatten all AdGroups from all campaigns
export function getAllAdGroups(campaigns: Campaign[]): AdGroup[] {
  const adGroups: AdGroup[] = [];
  campaigns.forEach(campaign => {
    adGroups.push(...campaign.adGroups);
  });
  return adGroups.sort((a, b) => a.name.localeCompare(b.name));
}

// Flatten all Ads from all campaigns
export function getAllAds(campaigns: Campaign[]): Ad[] {
  const ads: Ad[] = [];
  campaigns.forEach(campaign => {
    campaign.adGroups.forEach(adGroup => {
      ads.push(...adGroup.ads);
    });
  });
  return ads.sort((a, b) => a.id.localeCompare(b.id));
}

export const mockCampaigns = generateMockCampaigns(40);
export const mockAdGroups = getAllAdGroups(mockCampaigns);
export const mockAds = getAllAds(mockCampaigns);
