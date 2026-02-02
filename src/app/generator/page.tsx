'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SizeSelector } from '@/components/generator/SizeSelector';
import { BannerPreview } from '@/components/generator/BannerPreview';
import { HTML5Settings } from '@/components/generator/HTML5Settings';
import { HTML5PreviewGrid } from '@/components/generator/HTML5Preview';
import { TemplatePicker } from '@/components/templates/TemplatePicker';
import { TemplateLibrary } from '@/components/templates/TemplateLibrary';
import {
  useBrandConfigStore,
  useGeneratorStore,
  useHTML5BannerStore,
} from '@/lib/store';
import { AI_PROVIDERS, INDUSTRY_TEMPLATES, IndustryTemplateKey } from '@/lib/constants';
import {
  Loader2,
  RefreshCw,
  Sparkles,
  Image as ImageIcon,
  Code2,
  Download,
  Library,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  compositeLogoOnBanner,
  resizeBannerToExactSize,
} from '@/lib/utils/imageComposite';
import { applyIndustryTemplateToPrompt } from '@/lib/templates/templateService';
import { BannerMode, BrandConfig, IndustryTemplate } from '@/lib/types';
import { downloadExport } from '@/lib/html5/export-packager';

// Separate component that uses useSearchParams
function GeneratorSearchParamsHandler() {
  const searchParams = useSearchParams();
  const { setBannerMode } = useHTML5BannerStore();

  useEffect(() => {
    const mode = searchParams.get('mode');
    if (mode === 'html5') {
      setBannerMode('html5');
    }
  }, [searchParams, setBannerMode]);

  return null;
}

function GeneratorContent() {
  const [headline, setHeadline] = useState('');
  const [subhead, setSubhead] = useState('');
  const [templateLibraryOpen, setTemplateLibraryOpen] = useState(false);

  const {
    colors,
    typography,
    tone,
    selectedAiProvider,
    setSelectedAiProvider,
    logoUrl,
    currentBrand,
  } = useBrandConfigStore();
  const {
    selectedSizes,
    generatedBanners,
    isGenerating,
    setIsGenerating,
    addGeneratedBanner,
    clearBanners,
  } = useGeneratorStore();
  const {
    bannerMode,
    setBannerMode,
    animationConfig,
    exportSettings,
    generatedHTML5Banners,
    isGeneratingHTML5,
    setIsGeneratingHTML5,
    setGeneratedHTML5Banners,
    clearHTML5Banners,
    selectedIndustry,
    selectedLayout,
    selectedAnimationPreset,
  } = useHTML5BannerStore();

  const hasConfig = colors.length > 0 || typography.length > 0;

  // Build brand config object
  const brandConfig: BrandConfig = {
    brand: currentBrand!,
    colors,
    typography,
    assets: [],
    tone,
  };

  // Get selected industry template
  const selectedIndustryTemplate = selectedIndustry
    ? INDUSTRY_TEMPLATES[selectedIndustry as IndustryTemplateKey]
    : null;

  const handleGenerateImage = async () => {
    if (selectedSizes.length === 0) {
      toast.error('Please select at least one banner size');
      return;
    }

    if (!hasConfig) {
      toast.error('Please configure your brand first');
      return;
    }

    setIsGenerating(true);
    clearBanners();

    try {
      // Build enhanced prompt with industry template if selected
      let enhancedPrompt = headline || '';
      if (selectedIndustryTemplate) {
        // The API will receive the template info and can enhance the prompt
      }

      const response = await fetch('/api/generate-banner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: selectedAiProvider,
          sizes: selectedSizes,
          brandConfig: {
            colors: colors.map((c) => ({
              name: c.name,
              hex_value: c.hex_value,
              type: c.type,
            })),
            typography: typography.map((t) => ({
              font_family: t.font_family,
              type: t.type,
            })),
            tone: tone
              ? {
                  style: tone.style,
                  key_phrases: tone.key_phrases,
                  cta_examples: tone.cta_examples,
                }
              : null,
          },
          headline,
          subhead,
          logoUrl,
          // Template enhancements
          industryTemplate: selectedIndustry,
          layoutTemplate: selectedLayout,
        }),
      });

      let data;
      let responseText = '';
      try {
        responseText = await response.text();
        data = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.error('Failed to parse response:', parseError);
        toast.error('Failed to parse API response');
        throw new Error('Failed to parse API response');
      }

      if (!response.ok) {
        const errorMessage =
          data.error || `Failed to generate banners (Status: ${response.status})`;
        toast.error(errorMessage);
        throw new Error(errorMessage);
      }

      for (const bannerData of data.banners) {
        const { size, imageUrl, prompt } = bannerData;
        const [targetWidth, targetHeight] = size.split('x').map(Number);
        let finalImageUrl = await resizeBannerToExactSize(
          imageUrl,
          targetWidth,
          targetHeight
        );

        if (logoUrl) {
          finalImageUrl = await compositeLogoOnBanner(finalImageUrl, logoUrl, size);
        }

        addGeneratedBanner({
          size,
          imageUrl: finalImageUrl,
          prompt,
        });
      }

      toast.success(`Generated ${selectedSizes.length} banner(s) successfully`);
    } catch (error) {
      console.error('Generation error:', error);
      toast.error('Failed to generate banners');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateHTML5 = async () => {
    if (selectedSizes.length === 0) {
      toast.error('Please select at least one banner size');
      return;
    }

    setIsGeneratingHTML5(true);
    clearHTML5Banners();

    try {
      const response = await fetch('/api/generate-html5-banner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sizes: selectedSizes,
          brandConfig: hasConfig ? brandConfig : undefined,
          animationPreset: selectedAnimationPreset,
          layoutTemplate: selectedLayout,
          industryTemplate: selectedIndustry,
          headline: headline || 'Your Headline Here',
          subheadline: subhead || 'Supporting text goes here',
          ctaText: tone?.cta_examples?.[0] || 'Learn More',
          logoUrl,
          exportSettings,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || 'Failed to generate HTML5 banners');
        return;
      }

      setGeneratedHTML5Banners(
        data.banners.map((b: { size: string; html: string; layers: unknown[]; animation: unknown; sizeKb: number }) => ({
          id: crypto.randomUUID(),
          brand_id: currentBrand?.id || '',
          name: `Banner ${b.size}`,
          size: b.size,
          layers: b.layers,
          animation: b.animation,
          exportSettings,
          html_content: b.html,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }))
      );

      toast.success(`Generated ${selectedSizes.length} HTML5 banner(s)`);
    } catch (error) {
      console.error('HTML5 generation error:', error);
      toast.error('Failed to generate HTML5 banners');
    } finally {
      setIsGeneratingHTML5(false);
    }
  };

  const handleExportHTML5 = async () => {
    if (generatedHTML5Banners.length === 0) {
      toast.error('No HTML5 banners to export');
      return;
    }

    try {
      const response = await fetch('/api/export-html5-banners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          banners: generatedHTML5Banners.map((b) => ({
            size: b.size,
            name: b.name,
            layers: b.layers,
            animation: b.animation,
          })),
          exportSettings,
          brandConfig: hasConfig ? brandConfig : undefined,
          exportFormat: generatedHTML5Banners.length === 1 ? 'single' : 'zip',
        }),
      });

      if (!response.ok) {
        toast.error('Failed to export banners');
        return;
      }

      // Download the file
      const blob = await response.blob();
      const contentDisposition = response.headers.get('content-disposition');
      const filename = contentDisposition
        ? contentDisposition.split('filename=')[1]?.replace(/"/g, '')
        : generatedHTML5Banners.length === 1
          ? `banner_${generatedHTML5Banners[0].size}.html`
          : 'html5-banners.zip';

      downloadExport({
        filename,
        content: blob,
        type: generatedHTML5Banners.length === 1 ? 'html' : 'zip',
        sizeKb: blob.size / 1024,
      });

      toast.success('Banners exported successfully');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export banners');
    }
  };

  const handleGenerate = () => {
    if (bannerMode === 'html5') {
      handleGenerateHTML5();
    } else {
      handleGenerateImage();
    }
  };

  const isCurrentlyGenerating = bannerMode === 'html5' ? isGeneratingHTML5 : isGenerating;
  const currentBanners =
    bannerMode === 'html5' ? generatedHTML5Banners : generatedBanners;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Banner Generator</h1>
          <p className="text-muted-foreground">
            Generate AI-powered banners based on your brand configuration
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setTemplateLibraryOpen(true)}
          >
            <Library className="mr-2 h-4 w-4" />
            Templates
          </Button>
          {bannerMode === 'html5' && generatedHTML5Banners.length > 0 && (
            <Button variant="outline" onClick={handleExportHTML5}>
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          )}
          {currentBanners.length > 0 && (
            <Button
              variant="outline"
              onClick={handleGenerate}
              disabled={isCurrentlyGenerating}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
          )}
          <Button
            onClick={handleGenerate}
            disabled={isCurrentlyGenerating || selectedSizes.length === 0}
          >
            {isCurrentlyGenerating ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            Generate Banners
          </Button>
        </div>
      </div>

      {/* Brand Config Warning */}
      {!hasConfig && (
        <Card className="border-yellow-500/50 bg-yellow-500/5">
          <CardContent className="pt-6">
            <p className="text-yellow-600 dark:text-yellow-400">
              No brand configuration found. Please configure your brand first in
              the Brand Config section.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Banner Type Toggle */}
      <Tabs
        value={bannerMode}
        onValueChange={(v) => setBannerMode(v as BannerMode)}
        className="w-full"
      >
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="image" className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4" />
            Image Banners
          </TabsTrigger>
          <TabsTrigger value="html5" className="flex items-center gap-2">
            <Code2 className="h-4 w-4" />
            HTML5 Banners
          </TabsTrigger>
        </TabsList>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {/* Left Column - Settings */}
          <div className="space-y-6 lg:col-span-1">
            {/* Template Picker */}
            <TemplatePicker />

            {/* Generation Settings */}
            <Card>
              <CardHeader>
                <CardTitle>Generation Settings</CardTitle>
                <CardDescription>Configure your banner generation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <TabsContent value="image" className="mt-0 space-y-4">
                  <div className="space-y-2">
                    <Label>AI Provider</Label>
                    <Select
                      value={selectedAiProvider}
                      onValueChange={(v) =>
                        setSelectedAiProvider(v as 'gpt-5' | 'gemini-pro')
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {AI_PROVIDERS.map((provider) => (
                          <SelectItem key={provider.id} value={provider.id}>
                            {provider.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </TabsContent>

                <div className="space-y-2">
                  <Label htmlFor="headline">Headline</Label>
                  <Input
                    id="headline"
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    placeholder={
                      selectedIndustryTemplate
                        ? selectedIndustryTemplate.headline_templates[0]
                        : 'Enter banner headline'
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subhead">Subheadline</Label>
                  <Textarea
                    id="subhead"
                    value={subhead}
                    onChange={(e) => setSubhead(e.target.value)}
                    placeholder="Enter supporting message"
                    rows={2}
                  />
                </div>
              </CardContent>
            </Card>

            {/* HTML5 Settings (only for HTML5 mode) */}
            <TabsContent value="html5" className="mt-0">
              <HTML5Settings />
            </TabsContent>

            {/* Size Selector */}
            <Card>
              <CardHeader>
                <CardTitle>Banner Sizes</CardTitle>
                <CardDescription>Select sizes to generate</CardDescription>
              </CardHeader>
              <CardContent>
                <SizeSelector />
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Preview */}
          <div className="lg:col-span-2">
            <TabsContent value="image" className="mt-0">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>Generated Banners</CardTitle>
                  <CardDescription>
                    {generatedBanners.length > 0
                      ? `${generatedBanners.length} banner(s) generated`
                      : 'Your generated banners will appear here'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <BannerPreview
                    banners={generatedBanners}
                    isGenerating={isGenerating}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="html5" className="mt-0">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>HTML5 Banner Preview</CardTitle>
                  <CardDescription>
                    {generatedHTML5Banners.length > 0
                      ? `${generatedHTML5Banners.length} HTML5 banner(s) generated`
                      : 'Your HTML5 banners will appear here'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isGeneratingHTML5 ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                  ) : generatedHTML5Banners.length > 0 ? (
                    <HTML5PreviewGrid
                      sizes={generatedHTML5Banners.map((b) => b.size)}
                      layers={generatedHTML5Banners[0]?.layers || []}
                      animation={generatedHTML5Banners[0]?.animation || animationConfig}
                    />
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <Code2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Select sizes and click Generate to create HTML5 banners</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </div>
      </Tabs>

      {/* Template Library Modal */}
      <TemplateLibrary
        open={templateLibraryOpen}
        onOpenChange={setTemplateLibraryOpen}
      />
    </div>
  );
}

export default function GeneratorPage() {
  return (
    <>
      <Suspense fallback={null}>
        <GeneratorSearchParamsHandler />
      </Suspense>
      <GeneratorContent />
    </>
  );
}
