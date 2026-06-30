import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Campaign } from '@/lib/types';

interface CampaignDetailsProps {
  campaign: Campaign;
}

export function CampaignDetails({ campaign }: CampaignDetailsProps) {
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

  const platformIcons: Record<Campaign['platform'], { icon: string; name: string }> = {
    google: { icon: '🔵', name: 'Google Ads' },
    meta: { icon: '📘', name: 'Meta Ads' },
  };

  const platform = platformIcons[campaign.platform];

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-section-title">Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-label font-medium text-muted-foreground">Platform</span>
            <div className="flex items-center gap-2">
              <span className="text-2xl">{platform.icon}</span>
              <span className="text-body">{platform.name}</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-label font-medium text-muted-foreground">Status</span>
            <Badge className={statusColors[campaign.status]}>
              {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
            </Badge>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-label font-medium text-muted-foreground">Budget</span>
            <span className="text-body font-medium">${campaign.budget}/day</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-label font-medium text-muted-foreground">Objective</span>
            <span className="text-body">{campaign.objective}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-label font-medium text-muted-foreground">Bid Strategy</span>
            <span className="text-body">{campaign.bidStrategy}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-label font-medium text-muted-foreground">Date Range</span>
            <span className="text-body">
              {new Date(campaign.startDate).toLocaleDateString()}
              {campaign.endDate && ` - ${new Date(campaign.endDate).toLocaleDateString()}`}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-section-title">Audience & Targeting</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <span className="text-label font-medium text-muted-foreground block mb-2">Target Audience</span>
            <p className="text-body">{campaign.targetAudience}</p>
          </div>

          <div>
            <span className="text-label font-medium text-muted-foreground block mb-2">Locations</span>
            <div className="flex flex-wrap gap-2">
              {campaign.locations.map((location) => (
                <Badge key={location} variant="outline">
                  {location}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
