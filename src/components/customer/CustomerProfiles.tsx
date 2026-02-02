'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface CustomerProfile {
  id: string;
  segment_name: string;
  demographics: Record<string, string>;
  behaviors: Record<string, string>;
  preferences: Record<string, string>;
}

interface CustomerProfilesProps {
  profiles: CustomerProfile[];
}

export function CustomerProfiles({ profiles }: CustomerProfilesProps) {
  if (profiles.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg border border-dashed">
        <p className="text-muted-foreground">No customer profiles available</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {profiles.map((profile) => (
        <Card key={profile.id}>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">{profile.segment_name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="mb-2 text-sm font-medium text-muted-foreground">Demographics</p>
              <div className="flex flex-wrap gap-1">
                {Object.entries(profile.demographics).map(([key, value]) => (
                  <Badge key={key} variant="secondary" className="text-xs">
                    {key.replace(/_/g, ' ')}: {value}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-muted-foreground">Behaviors</p>
              <div className="flex flex-wrap gap-1">
                {Object.entries(profile.behaviors).map(([key, value]) => (
                  <Badge key={key} variant="outline" className="text-xs">
                    {key.replace(/_/g, ' ')}: {value}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-muted-foreground">Preferences</p>
              <div className="flex flex-wrap gap-1">
                {Object.entries(profile.preferences).map(([key, value]) => (
                  <Badge key={key} className="text-xs">
                    {key.replace(/_/g, ' ')}: {value}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
