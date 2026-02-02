'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import {
  Image as ImageIcon,
  Code2,
  Download,
  Trash2,
  MoreVertical,
  Filter,
  Grid3X3,
  List,
  Clock,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Toggle } from '@/components/ui/toggle';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useWorkspaceStore } from '@/lib/store';
import { GeneratedBanner, HTML5BannerConfig } from '@/lib/types';
import { getGeneratedBanners, getHTML5Banners, deleteHTML5Banner } from '@/lib/supabase/queries';
import { toast } from 'sonner';

type BannerWithType = (GeneratedBanner & { type: 'image' }) | (HTML5BannerConfig & { type: 'html5' });

export default function WorkspaceBannersPage() {
  const params = useParams();
  const { currentWorkspace } = useWorkspaceStore();
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'image' | 'html5'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [imageBanners, setImageBanners] = useState<GeneratedBanner[]>([]);
  const [html5Banners, setHTML5Banners] = useState<HTML5BannerConfig[]>([]);
  const [previewBanner, setPreviewBanner] = useState<BannerWithType | null>(null);

  useEffect(() => {
    async function loadBanners() {
      if (!currentWorkspace?.brand.id) return;

      setIsLoading(true);
      const [images, html5] = await Promise.all([
        getGeneratedBanners(currentWorkspace.brand.id),
        getHTML5Banners(currentWorkspace.brand.id),
      ]);

      setImageBanners(images);
      setHTML5Banners(html5);
      setIsLoading(false);
    }

    loadBanners();
  }, [currentWorkspace?.brand.id]);

  const handleDeleteHTML5Banner = async (id: string) => {
    const success = await deleteHTML5Banner(id);
    if (success) {
      setHTML5Banners(html5Banners.filter((b) => b.id !== id));
      toast.success('Banner deleted');
    } else {
      toast.error('Failed to delete banner');
    }
  };

  const handleDownloadImage = (banner: GeneratedBanner) => {
    const link = document.createElement('a');
    link.href = banner.image_url;
    link.download = `banner_${banner.size}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadHTML5 = (banner: HTML5BannerConfig) => {
    if (!banner.html_content) {
      toast.error('HTML content not available');
      return;
    }

    const blob = new Blob([banner.html_content], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `banner_${banner.size}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Combine and filter banners
  const allBanners: BannerWithType[] = [
    ...imageBanners.map((b) => ({ ...b, type: 'image' as const })),
    ...html5Banners.map((b) => ({ ...b, type: 'html5' as const })),
  ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const filteredBanners = activeTab === 'all'
    ? allBanners
    : allBanners.filter((b) => b.type === activeTab);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Banner Gallery</h1>
          <p className="text-muted-foreground mt-1">
            View and manage all generated banners
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex border rounded-md">
            <Toggle
              pressed={viewMode === 'grid'}
              onPressedChange={(pressed) => pressed && setViewMode('grid')}
              className="rounded-r-none"
            >
              <Grid3X3 className="h-4 w-4" />
            </Toggle>
            <Toggle
              pressed={viewMode === 'list'}
              onPressedChange={(pressed) => pressed && setViewMode('list')}
              className="rounded-l-none"
            >
              <List className="h-4 w-4" />
            </Toggle>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
        <TabsList>
          <TabsTrigger value="all">
            All ({allBanners.length})
          </TabsTrigger>
          <TabsTrigger value="image">
            <ImageIcon className="h-4 w-4 mr-1" />
            Image ({imageBanners.length})
          </TabsTrigger>
          <TabsTrigger value="html5">
            <Code2 className="h-4 w-4 mr-1" />
            HTML5 ({html5Banners.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {filteredBanners.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <ImageIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No banners yet</h3>
                <p className="text-muted-foreground">
                  Generate some banners in the Generator to see them here
                </p>
              </CardContent>
            </Card>
          ) : viewMode === 'grid' ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredBanners.map((banner) => (
                <Card key={banner.id} className="group overflow-hidden">
                  <div
                    className="aspect-video bg-muted relative cursor-pointer"
                    onClick={() => setPreviewBanner(banner)}
                  >
                    {banner.type === 'image' ? (
                      <img
                        src={(banner as GeneratedBanner).image_url}
                        alt={`Banner ${banner.size}`}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Code2 className="h-12 w-12 text-muted-foreground" />
                      </div>
                    )}
                    <Badge
                      variant="secondary"
                      className="absolute top-2 right-2"
                    >
                      {banner.type === 'html5' ? (
                        <Code2 className="h-3 w-3 mr-1" />
                      ) : (
                        <ImageIcon className="h-3 w-3 mr-1" />
                      )}
                      {banner.size}
                    </Badge>
                  </div>
                  <CardFooter className="p-3 flex items-center justify-between">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {new Date(banner.created_at).toLocaleDateString()}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setPreviewBanner(banner)}>
                          Preview
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() =>
                            banner.type === 'image'
                              ? handleDownloadImage(banner as GeneratedBanner)
                              : handleDownloadHTML5(banner as HTML5BannerConfig)
                          }
                        >
                          <Download className="mr-2 h-4 w-4" />
                          Download
                        </DropdownMenuItem>
                        {banner.type === 'html5' && (
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDeleteHTML5Banner(banner.id)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredBanners.map((banner) => (
                <div
                  key={banner.id}
                  className="flex items-center gap-4 p-4 rounded-lg border hover:bg-accent/50 transition-colors"
                >
                  <div className="w-24 h-16 bg-muted rounded overflow-hidden flex-shrink-0">
                    {banner.type === 'image' ? (
                      <img
                        src={(banner as GeneratedBanner).image_url}
                        alt={`Banner ${banner.size}`}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Code2 className="h-6 w-6 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">
                        {banner.type === 'html5' ? (
                          <Code2 className="h-3 w-3 mr-1" />
                        ) : (
                          <ImageIcon className="h-3 w-3 mr-1" />
                        )}
                        {banner.type.toUpperCase()}
                      </Badge>
                      <span className="font-medium">{banner.size}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      Created {new Date(banner.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        banner.type === 'image'
                          ? handleDownloadImage(banner as GeneratedBanner)
                          : handleDownloadHTML5(banner as HTML5BannerConfig)
                      }
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPreviewBanner(banner)}
                    >
                      Preview
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Preview Dialog */}
      <Dialog open={!!previewBanner} onOpenChange={() => setPreviewBanner(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              Banner Preview - {previewBanner?.size}
            </DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center p-4 bg-muted rounded-lg min-h-[300px]">
            {previewBanner?.type === 'image' ? (
              <img
                src={(previewBanner as GeneratedBanner).image_url}
                alt={`Banner ${previewBanner.size}`}
                className="max-w-full max-h-[60vh] object-contain"
              />
            ) : previewBanner?.type === 'html5' && (previewBanner as HTML5BannerConfig).html_content ? (
              <iframe
                srcDoc={(previewBanner as HTML5BannerConfig).html_content}
                title={`Banner ${previewBanner.size}`}
                width={parseInt(previewBanner.size.split('x')[0])}
                height={parseInt(previewBanner.size.split('x')[1])}
                style={{ border: 'none' }}
              />
            ) : (
              <div className="text-muted-foreground">
                Preview not available
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
