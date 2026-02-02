'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, Image as ImageIcon, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useBrandConfigStore } from '@/lib/store';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

type ExtractionProvider = 'gpt-5' | 'gemini-pro' | 'claude';

export function BrandUploader() {
  const [files, setFiles] = useState<File[]>([]);
  const [provider, setProvider] = useState<ExtractionProvider>('gpt-5');
  const { setIsExtracting, setExtractedElements, setColors, setTypography, setTone } = useBrandConfigStore();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles((prev) => [...prev, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
    },
    maxSize: 50 * 1024 * 1024,
  });

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleExtract = async () => {
    if (files.length === 0) {
      toast.error('Please upload at least one file');
      return;
    }

    setIsExtracting(true);

    try {
      const formData = new FormData();
      files.forEach((file) => {
        formData.append('files', file);
      });
      formData.append('provider', provider);

      const response = await fetch('/api/extract-brand', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Extraction failed');
      }

      const data = await response.json();
      setExtractedElements(data);

      if (data.colors) {
        setColors(data.colors.map((c: { name: string; hex_value: string; type: string }, i: number) => ({
          id: `color-${i}`,
          brand_id: '',
          name: c.name,
          hex_value: c.hex_value,
          type: c.type,
        })));
      }

      if (data.typography) {
        setTypography(data.typography.map((t: { font_family: string; font_weight: string; type: string }, i: number) => ({
          id: `typo-${i}`,
          brand_id: '',
          font_family: t.font_family,
          font_weight: t.font_weight,
          type: t.type,
        })));
      }

      if (data.tone) {
        setTone({
          id: 'tone-1',
          brand_id: '',
          style: data.tone.style,
          key_phrases: data.tone.key_phrases,
          cta_examples: data.tone.cta_examples,
        });
      }

      toast.success('Brand elements extracted successfully');
    } catch (error) {
      console.error('Extraction error:', error);
      toast.error('Failed to extract brand elements');
    } finally {
      setIsExtracting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>AI Provider for Extraction</Label>
        <Select value={provider} onValueChange={(v) => setProvider(v as ExtractionProvider)}>
          <SelectTrigger className="w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="gpt-5">GPT-5 (OpenAI)</SelectItem>
            <SelectItem value="gemini-pro">Gemini Pro (Google)</SelectItem>
            <SelectItem value="claude">Claude (Anthropic)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div
        {...getRootProps()}
        className={`
          flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors
          ${isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50'}
        `}
      >
        <input {...getInputProps()} />
        <Upload className="mb-4 h-10 w-10 text-muted-foreground" />
        {isDragActive ? (
          <p className="text-center text-muted-foreground">Drop the files here...</p>
        ) : (
          <div className="text-center">
            <p className="text-muted-foreground">
              Drag & drop brand guidelines here, or click to select
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Supports PDF and images (PNG, JPG, WebP) up to 50MB
            </p>
          </div>
        )}
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          <Label>Uploaded Files</Label>
          <div className="space-y-2">
            {files.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between rounded-lg border bg-card p-3"
              >
                <div className="flex items-center gap-3">
                  {file.type === 'application/pdf' ? (
                    <FileText className="h-5 w-5 text-red-500" />
                  ) : (
                    <ImageIcon className="h-5 w-5 text-blue-500" />
                  )}
                  <div>
                    <p className="text-sm font-medium">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeFile(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
          <Button onClick={handleExtract} className="mt-4">
            Extract Brand Elements
          </Button>
        </div>
      )}
    </div>
  );
}
