'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, Maximize2, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useHTML5BannerStore } from '@/lib/store';
import { generatePreviewHTML } from '@/lib/html5/template-builder';
import { HTML5Layer, AnimationConfig } from '@/lib/types';

interface HTML5PreviewProps {
  size: string;
  layers: HTML5Layer[];
  animation: AnimationConfig;
}

export function HTML5Preview({ size, layers, animation }: HTML5PreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [width, height] = size.split('x').map(Number);

  // Generate preview HTML
  const previewHtml = generatePreviewHTML(size, layers, animation);
  const blobUrl = useRef<string | null>(null);

  // Create blob URL for iframe
  useEffect(() => {
    // Clean up previous blob URL
    if (blobUrl.current) {
      URL.revokeObjectURL(blobUrl.current);
    }

    const blob = new Blob([previewHtml], { type: 'text/html' });
    blobUrl.current = URL.createObjectURL(blob);

    if (iframeRef.current) {
      iframeRef.current.src = blobUrl.current;
    }

    return () => {
      if (blobUrl.current) {
        URL.revokeObjectURL(blobUrl.current);
      }
    };
  }, [previewHtml]);

  // Control playback via postMessage (cross-origin safe)
  const play = useCallback(() => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage({ type: 'play' }, '*');
      setIsPlaying(true);
    }
  }, []);

  const pause = useCallback(() => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage({ type: 'pause' }, '*');
      setIsPlaying(false);
    }
  }, []);

  const restart = useCallback(() => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage({ type: 'restart' }, '*');
      setIsPlaying(true);
      setCurrentTime(0);
    }
  }, []);

  const seek = useCallback((time: number) => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage({ type: 'seek', time }, '*');
      setCurrentTime(time);
    }
  }, []);

  // Calculate preview scale to fit container
  const maxPreviewWidth = 400;
  const maxPreviewHeight = 300;
  const scale = Math.min(maxPreviewWidth / width, maxPreviewHeight / height, 1);

  const PreviewIframe = (
    <iframe
      ref={iframeRef}
      title="HTML5 Banner Preview"
      width={width}
      height={height}
      style={{
        border: 'none',
        transform: isFullscreen ? 'none' : `scale(${scale})`,
        transformOrigin: 'top left',
      }}
      sandbox="allow-scripts"
    />
  );

  return (
    <>
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Preview</CardTitle>
              <CardDescription>{size}</CardDescription>
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setIsFullscreen(true)}
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Preview Container */}
          <div
            className="relative bg-muted rounded-lg overflow-hidden mb-4"
            style={{
              width: width * scale,
              height: height * scale,
            }}
          >
            {PreviewIframe}
          </div>

          {/* Playback Controls */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={isPlaying ? pause : play}
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </Button>
              <Button variant="outline" size="icon" onClick={restart}>
                <RotateCcw className="h-4 w-4" />
              </Button>
              <div className="flex-1 px-2">
                <Slider
                  value={[currentTime]}
                  onValueChange={([value]) => seek(value)}
                  max={animation.totalDuration}
                  step={0.1}
                />
              </div>
              <span className="text-sm text-muted-foreground w-12 text-right">
                {currentTime.toFixed(1)}s
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Duration: {animation.totalDuration}s</span>
              <span>{animation.loop ? 'Looping' : 'No loop'}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Fullscreen Dialog */}
      <Dialog open={isFullscreen} onOpenChange={setIsFullscreen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Preview - {size}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4">
            <div
              className="bg-muted rounded-lg overflow-hidden"
              style={{ width, height }}
            >
              <iframe
                title="HTML5 Banner Preview Fullscreen"
                src={blobUrl.current || undefined}
                width={width}
                height={height}
                style={{ border: 'none' }}
                sandbox="allow-scripts"
              />
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={isPlaying ? pause : play}
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </Button>
              <Button variant="outline" size="icon" onClick={restart}>
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

interface HTML5PreviewGridProps {
  sizes: string[];
  layers: HTML5Layer[];
  animation: AnimationConfig;
}

export function HTML5PreviewGrid({ sizes, layers, animation }: HTML5PreviewGridProps) {
  if (sizes.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Select banner sizes to preview
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {sizes.map((size) => (
        <HTML5Preview
          key={size}
          size={size}
          layers={layers}
          animation={animation}
        />
      ))}
    </div>
  );
}
