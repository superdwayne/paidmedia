'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useBrandConfigStore } from '@/lib/store';
import { toast } from 'sonner';
import { Label } from '@/components/ui/label';

export function LogoUploader() {
  const { logoUrl, setLogoUrl } = useBrandConfigStore();
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        setLogoUrl(dataUrl);
        toast.success('Logo uploaded successfully');
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Logo upload error:', error);
      toast.error('Failed to upload logo');
    } finally {
      setIsUploading(false);
    }
  }, [setLogoUrl]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.svg', '.webp'],
    },
    maxSize: 5 * 1024 * 1024,
    maxFiles: 1,
  });

  const removeLogo = () => {
    setLogoUrl(null);
    toast.success('Logo removed');
  };

  return (
    <div className="space-y-4">
      <Label>Brand Logo</Label>
      
      {logoUrl ? (
        <div className="relative inline-block">
          <div className="rounded-lg border bg-card p-4">
            <img
              src={logoUrl}
              alt="Brand logo"
              className="max-h-24 max-w-48 object-contain"
            />
          </div>
          <Button
            variant="destructive"
            size="icon"
            className="absolute -right-2 -top-2 h-6 w-6"
            onClick={removeLogo}
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={`
            flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 transition-colors
            ${isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50'}
          `}
        >
          <input {...getInputProps()} />
          {isUploading ? (
            <p className="text-muted-foreground">Uploading...</p>
          ) : (
            <>
              <ImageIcon className="mb-2 h-8 w-8 text-muted-foreground" />
              <p className="text-center text-sm text-muted-foreground">
                {isDragActive ? 'Drop logo here' : 'Upload your brand logo'}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                PNG, JPG, SVG up to 5MB
              </p>
            </>
          )}
        </div>
      )}
      
      <p className="text-xs text-muted-foreground">
        The logo will be composited onto generated banners in the corner position.
      </p>
    </div>
  );
}
