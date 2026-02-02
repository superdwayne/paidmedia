'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Palette,
  Image as ImageIcon,
  Code2,
  Users,
  ArrowRight,
  TrendingUp,
  Clock,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useWorkspaceStore, useBrandConfigStore } from '@/lib/store';
import { getGeneratedBanners, getHTML5Banners, getCustomerProfiles } from '@/lib/supabase/queries';

export default function WorkspaceDashboard() {
  const params = useParams();
  const slug = params.slug as string;
  const { currentWorkspace } = useWorkspaceStore();
  const { colors, typography, tone } = useBrandConfigStore();

  const [stats, setStats] = useState({
    imageBanners: 0,
    html5Banners: 0,
    customerProfiles: 0,
  });
  const [recentBanners, setRecentBanners] = useState<
    Array<{ size: string; created_at: string; type: 'image' | 'html5' }>
  >([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      if (!currentWorkspace?.brand.id) return;

      setIsLoading(true);

      const [imageBanners, html5Banners, customers] = await Promise.all([
        getGeneratedBanners(currentWorkspace.brand.id),
        getHTML5Banners(currentWorkspace.brand.id),
        getCustomerProfiles(currentWorkspace.brand.id),
      ]);

      setStats({
        imageBanners: imageBanners.length,
        html5Banners: html5Banners.length,
        customerProfiles: customers.length,
      });

      // Combine and sort recent banners
      const recent = [
        ...imageBanners.slice(0, 5).map((b) => ({
          size: b.size,
          created_at: b.created_at,
          type: 'image' as const,
        })),
        ...html5Banners.slice(0, 5).map((b) => ({
          size: b.size,
          created_at: b.created_at,
          type: 'html5' as const,
        })),
      ]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 5);

      setRecentBanners(recent);
      setIsLoading(false);
    }

    loadDashboardData();
  }, [currentWorkspace?.brand.id]);

  const brandConfigComplete =
    colors.length > 0 && typography.length > 0 && tone !== null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <span>{currentWorkspace?.icon_emoji}</span>
            {currentWorkspace?.display_name}
          </h1>
          <p className="text-muted-foreground mt-1">
            {currentWorkspace?.brand.name} workspace dashboard
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={`/workspace/${slug}/brand-config`}>
              <Palette className="mr-2 h-4 w-4" />
              Brand Config
            </Link>
          </Button>
          <Button asChild>
            <Link href={`/workspace/${slug}/generator`}>
              <ImageIcon className="mr-2 h-4 w-4" />
              Generate Banners
            </Link>
          </Button>
        </div>
      </div>

      {/* Brand Config Status */}
      {!brandConfigComplete && (
        <Card className="border-yellow-500/50 bg-yellow-500/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Palette className="h-4 w-4" />
              Complete Your Brand Configuration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Set up your brand colors, typography, and tone of voice to generate
              on-brand banners.
            </p>
          </CardContent>
          <CardFooter>
            <Button variant="outline" size="sm" asChild>
              <Link href={`/workspace/${slug}/brand-config`}>
                Configure Brand
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Image Banners</CardTitle>
            <ImageIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.imageBanners}</div>
            <p className="text-xs text-muted-foreground">
              AI-generated static banners
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">HTML5 Banners</CardTitle>
            <Code2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.html5Banners}</div>
            <p className="text-xs text-muted-foreground">
              Animated HTML5 banners
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Customer Profiles</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.customerProfiles}</div>
            <p className="text-xs text-muted-foreground">
              Audience segments defined
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks for this workspace</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            <Button variant="outline" className="justify-start" asChild>
              <Link href={`/workspace/${slug}/generator`}>
                <ImageIcon className="mr-2 h-4 w-4" />
                Generate Image Banners
              </Link>
            </Button>
            <Button variant="outline" className="justify-start" asChild>
              <Link href={`/workspace/${slug}/generator?mode=html5`}>
                <Code2 className="mr-2 h-4 w-4" />
                Generate HTML5 Banners
              </Link>
            </Button>
            <Button variant="outline" className="justify-start" asChild>
              <Link href={`/workspace/${slug}/banners`}>
                <TrendingUp className="mr-2 h-4 w-4" />
                View All Banners
              </Link>
            </Button>
            <Button variant="outline" className="justify-start" asChild>
              <Link href={`/workspace/${slug}/templates`}>
                <Palette className="mr-2 h-4 w-4" />
                Browse Templates
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Banners</CardTitle>
            <CardDescription>Your latest generated banners</CardDescription>
          </CardHeader>
          <CardContent>
            {recentBanners.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No banners generated yet. Start by creating your first banner!
              </p>
            ) : (
              <div className="space-y-2">
                {recentBanners.map((banner, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between py-2 border-b last:border-0"
                  >
                    <div className="flex items-center gap-2">
                      {banner.type === 'html5' ? (
                        <Code2 className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ImageIcon className="h-4 w-4 text-muted-foreground" />
                      )}
                      <span className="font-medium">{banner.size}</span>
                      <Badge variant="outline" className="text-xs">
                        {banner.type === 'html5' ? 'HTML5' : 'Image'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {new Date(banner.created_at).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
          {recentBanners.length > 0 && (
            <CardFooter>
              <Button variant="ghost" size="sm" asChild>
                <Link href={`/workspace/${slug}/banners`}>
                  View All
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </CardFooter>
          )}
        </Card>
      </div>
    </div>
  );
}
