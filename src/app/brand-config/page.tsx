'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BrandUploader } from '@/components/brand/BrandUploader';
import { LogoUploader } from '@/components/brand/LogoUploader';
import { ColorPicker } from '@/components/brand/ColorPicker';
import { TypographyConfig } from '@/components/brand/TypographyConfig';
import { ToneConfig } from '@/components/brand/ToneConfig';
import { ExtractionPreview } from '@/components/brand/ExtractionPreview';
import { useBrandConfigStore } from '@/lib/store';
import { createBrand, saveBrandColors, saveBrandTypography, saveBrandTone, saveBrandAsset } from '@/lib/supabase/queries';
import { Loader2, Save, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

export default function BrandConfigPage() {
  const [brandName, setBrandName] = useState('');
  const [activeTab, setActiveTab] = useState('upload');
  const [isSaving, setIsSaving] = useState(false);
  
  const { 
    extractedElements, 
    isExtracting,
    colors,
    typography,
    tone,
    logoUrl,
    setCurrentBrand,
  } = useBrandConfigStore();

  const handleSave = async () => {
    if (!brandName.trim()) {
      toast.error('Please enter a brand name');
      return;
    }
    
    if (colors.length === 0 && typography.length === 0) {
      toast.error('Please extract or configure brand elements first');
      return;
    }
    
    setIsSaving(true);
    try {
      // Create the brand first
      const brand = await createBrand(brandName);
      if (!brand) {
        throw new Error('Failed to create brand');
      }
      
      // Save colors
      if (colors.length > 0) {
        await saveBrandColors(brand.id, colors.map(c => ({
          name: c.name,
          hex_value: c.hex_value,
          type: c.type,
        })));
      }
      
      // Save typography
      if (typography.length > 0) {
        await saveBrandTypography(brand.id, typography.map(t => ({
          font_family: t.font_family,
          font_weight: t.font_weight,
          type: t.type,
        })));
      }
      
      // Save tone
      if (tone) {
        await saveBrandTone(brand.id, {
          style: tone.style,
          key_phrases: tone.key_phrases,
          cta_examples: tone.cta_examples,
        });
      }
      
      // Save logo as asset if uploaded
      if (logoUrl) {
        await saveBrandAsset(brand.id, {
          asset_type: 'logo',
          storage_path: logoUrl,
          metadata: { source: 'upload' },
        });
      }
      
      // Update store with current brand
      setCurrentBrand(brand);
      
      toast.success('Brand configuration saved successfully');
    } catch (error) {
      console.error('Error saving brand:', error);
      toast.error('Failed to save brand configuration');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Brand Configuration</h1>
          <p className="text-muted-foreground">
            Upload brand guidelines and configure your brand identity
          </p>
        </div>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Save Configuration
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Brand Name</CardTitle>
          <CardDescription>Enter a name for this brand configuration</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="max-w-md">
            <Label htmlFor="brandName">Brand Name</Label>
            <Input
              id="brandName"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="e.g., Acme Corporation"
              className="mt-2"
            />
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="upload">Upload</TabsTrigger>
          <TabsTrigger value="colors">Colors</TabsTrigger>
          <TabsTrigger value="typography">Typography</TabsTrigger>
          <TabsTrigger value="tone">Tone of Voice</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Upload Brand Guidelines</CardTitle>
              <CardDescription>
                Upload your brand guidelines PDF or images. AI will automatically extract colors, typography, and tone.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <BrandUploader />
              
              <div className="border-t pt-6">
                <LogoUploader />
              </div>
              
              {isExtracting && (
                <div className="mt-6 flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Extracting brand elements...</span>
                </div>
              )}
              {extractedElements && (
                <div className="mt-6">
                  <Button onClick={() => setActiveTab('colors')}>
                    Review Extracted Elements
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="colors" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Brand Colors</CardTitle>
              <CardDescription>
                Configure your brand color palette. These colors will be used in banner generation.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ColorPicker />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="typography" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Typography</CardTitle>
              <CardDescription>
                Configure your brand fonts and typography hierarchy.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <TypographyConfig />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tone" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Tone of Voice</CardTitle>
              <CardDescription>
                Define your brand voice, key phrases, and call-to-action examples.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ToneConfig />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preview" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Configuration Preview</CardTitle>
              <CardDescription>
                Review your complete brand configuration before saving.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ExtractionPreview 
                colors={colors}
                typography={typography}
                tone={tone}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
