'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Download, Expand, Loader2, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';
import { AD_SIZES } from '@/lib/constants';

interface Banner {
  size: string;
  imageUrl: string;
  prompt: string;
}

interface BannerPreviewProps {
  banners: Banner[];
  isGenerating: boolean;
}

export function BannerPreview({ banners, isGenerating }: BannerPreviewProps) {
  const [selectedBanner, setSelectedBanner] = useState<Banner | null>(null);

  const handleDownload = async (banner: Banner) => {
    try {
      const response = await fetch(banner.imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `banner-${banner.size}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download error:', error);
    }
  };

  if (isGenerating) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
          <p className="mt-4 text-muted-foreground">Generating banners...</p>
        </div>
      </div>
    );
  }

  if (banners.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-dashed">
        <div className="text-center">
          <ImageIcon className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-2 text-muted-foreground">
            Select sizes and click Generate to create banners
          </p>
        </div>
      </div>
    );
  }

  const parseBannerSize = (sizeStr: string) => {
    const [width, height] = sizeStr.split('x').map(Number);
    return { width, height };
  };

  const getBannerCategory = (sizeStr: string) => {
    const adSize = AD_SIZES.find(s => `${s.width}x${s.height}` === sizeStr);
    const { width, height } = parseBannerSize(sizeStr);
    const aspectRatio = width / height;
    
    if (aspectRatio > 3) return 'leaderboard';
    if (aspectRatio < 0.4) return 'skyscraper';
    if (aspectRatio === 1) return 'square';
    return 'standard';
  };

  return (
    <ScrollArea className="h-[600px]">
      <div className="flex flex-wrap gap-4">
        {banners.map((banner, index) => {
          const { width, height } = parseBannerSize(banner.size);
          const category = getBannerCategory(banner.size);
          const aspectRatio = width / height;
          
          const maxPreviewWidth = category === 'leaderboard' ? 400 
            : category === 'skyscraper' ? 120 
            : category === 'square' ? 200
            : 280;
          
          const previewWidth = Math.min(maxPreviewWidth, width);
          const previewHeight = previewWidth / aspectRatio;
          
          return (
          <div
            key={index}
            className="group relative overflow-hidden rounded-lg border bg-card"
            style={{ width: previewWidth + 24 }}
          >
            <div 
              className="relative w-full overflow-hidden bg-muted flex items-center justify-center p-3"
              style={{ aspectRatio: `${width} / ${height}` }}
            >
              {banner.imageUrl.startsWith('data:') ? (
                <img
                  src={banner.imageUrl}
                  alt={`Banner ${banner.size}`}
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <Image
                  src={banner.imageUrl}
                  alt={`Banner ${banner.size}`}
                  fill
                  className="object-contain"
                  unoptimized
                />
              )}
            </div>
            <div className="p-3">
              <p className="font-medium">{banner.size}</p>
              <div className="mt-2 flex gap-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedBanner(banner)}
                    >
                      <Expand className="mr-2 h-3 w-3" />
                      View
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl">
                    <DialogHeader>
                      <DialogTitle>Banner Preview - {banner.size}</DialogTitle>
                    </DialogHeader>
                    <div className="mt-4">
                      {banner.imageUrl.startsWith('data:') ? (
                        <img
                          src={banner.imageUrl}
                          alt={`Banner ${banner.size}`}
                          className="w-full rounded-lg"
                        />
                      ) : (
                        <Image
                          src={banner.imageUrl}
                          alt={`Banner ${banner.size}`}
                          width={1200}
                          height={800}
                          className="w-full rounded-lg"
                          unoptimized
                        />
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDownload(banner)}
                >
                  <Download className="mr-2 h-3 w-3" />
                  Download
                </Button>
              </div>
            </div>
          </div>
        );
        })}
      </div>
    </ScrollArea>
  );
}
