'use client';

import { useState, useEffect } from 'react';
import { Check, Sparkles, Layout, Play, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Badge } from '@/components/ui/badge';
import { useHTML5BannerStore, useTemplateStore } from '@/lib/store';
import {
  INDUSTRY_TEMPLATES,
  BANNER_LAYOUT_TEMPLATES,
  ANIMATION_PRESETS,
  IndustryTemplateKey,
  LayoutTemplateKey,
  AnimationPresetKey,
} from '@/lib/constants';
import {
  IndustryType,
  LayoutType,
  AnimationPresetType,
} from '@/lib/types';

interface TemplatePickerProps {
  onTemplateChange?: () => void;
}

export function TemplatePicker({ onTemplateChange }: TemplatePickerProps) {
  const [industryOpen, setIndustryOpen] = useState(false);
  const [layoutOpen, setLayoutOpen] = useState(false);
  const [animationOpen, setAnimationOpen] = useState(false);

  const {
    selectedIndustry,
    setSelectedIndustry,
    selectedLayout,
    setSelectedLayout,
    selectedAnimationPreset,
    setSelectedAnimationPreset,
    bannerMode,
  } = useHTML5BannerStore();

  const handleIndustrySelect = (industry: IndustryType | null) => {
    setSelectedIndustry(industry);
    setIndustryOpen(false);
    onTemplateChange?.();
  };

  const handleLayoutSelect = (layout: LayoutType | null) => {
    setSelectedLayout(layout);
    setLayoutOpen(false);
    onTemplateChange?.();
  };

  const handleAnimationSelect = (animation: AnimationPresetType | null) => {
    setSelectedAnimationPreset(animation);
    setAnimationOpen(false);
    onTemplateChange?.();
  };

  const selectedIndustryTemplate = selectedIndustry
    ? INDUSTRY_TEMPLATES[selectedIndustry as IndustryTemplateKey]
    : null;
  const selectedLayoutTemplate = selectedLayout
    ? BANNER_LAYOUT_TEMPLATES[selectedLayout as LayoutTemplateKey]
    : null;
  const selectedAnimationTemplate = selectedAnimationPreset
    ? ANIMATION_PRESETS[selectedAnimationPreset as AnimationPresetKey]
    : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5" />
          Templates
        </CardTitle>
        <CardDescription>
          Apply templates to enhance your banner generation
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Industry Template */}
        <Collapsible open={industryOpen} onOpenChange={setIndustryOpen}>
          <CollapsibleTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-between"
              role="combobox"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                {selectedIndustryTemplate
                  ? selectedIndustryTemplate.name
                  : 'Select Industry'}
              </span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 transition-transform',
                  industryOpen && 'rotate-180'
                )}
              />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-2">
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={!selectedIndustry ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => handleIndustrySelect(null)}
                className="justify-start"
              >
                None
                {!selectedIndustry && <Check className="ml-auto h-4 w-4" />}
              </Button>
              {Object.entries(INDUSTRY_TEMPLATES).map(([key, template]) => (
                <Button
                  key={key}
                  variant={selectedIndustry === key ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => handleIndustrySelect(key as IndustryType)}
                  className="justify-start"
                >
                  {template.name}
                  {selectedIndustry === key && (
                    <Check className="ml-auto h-4 w-4" />
                  )}
                </Button>
              ))}
            </div>
            {selectedIndustryTemplate && (
              <p className="mt-2 text-xs text-muted-foreground">
                {selectedIndustryTemplate.description}
              </p>
            )}
          </CollapsibleContent>
        </Collapsible>

        {/* Layout Template */}
        <Collapsible open={layoutOpen} onOpenChange={setLayoutOpen}>
          <CollapsibleTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-between"
              role="combobox"
            >
              <span className="flex items-center gap-2">
                <Layout className="h-4 w-4" />
                {selectedLayoutTemplate
                  ? selectedLayoutTemplate.name
                  : 'Select Layout'}
              </span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 transition-transform',
                  layoutOpen && 'rotate-180'
                )}
              />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-2">
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={!selectedLayout ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => handleLayoutSelect(null)}
                className="justify-start"
              >
                None
                {!selectedLayout && <Check className="ml-auto h-4 w-4" />}
              </Button>
              {Object.entries(BANNER_LAYOUT_TEMPLATES).map(([key, template]) => (
                <Button
                  key={key}
                  variant={selectedLayout === key ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => handleLayoutSelect(key as LayoutType)}
                  className="justify-start"
                >
                  {template.name}
                  {selectedLayout === key && (
                    <Check className="ml-auto h-4 w-4" />
                  )}
                </Button>
              ))}
            </div>
            {selectedLayoutTemplate && (
              <div className="mt-2 space-y-1">
                <p className="text-xs text-muted-foreground">
                  {selectedLayoutTemplate.description}
                </p>
                <div className="flex flex-wrap gap-1">
                  {selectedLayoutTemplate.compatible_sizes.slice(0, 4).map((size) => (
                    <Badge key={size} variant="outline" className="text-xs">
                      {size}
                    </Badge>
                  ))}
                  {selectedLayoutTemplate.compatible_sizes.length > 4 && (
                    <Badge variant="outline" className="text-xs">
                      +{selectedLayoutTemplate.compatible_sizes.length - 4} more
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </CollapsibleContent>
        </Collapsible>

        {/* Animation Template (only for HTML5) */}
        {bannerMode === 'html5' && (
          <Collapsible open={animationOpen} onOpenChange={setAnimationOpen}>
            <CollapsibleTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-between"
                role="combobox"
              >
                <span className="flex items-center gap-2">
                  <Play className="h-4 w-4" />
                  {selectedAnimationTemplate
                    ? selectedAnimationTemplate.name
                    : 'Select Animation'}
                </span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 transition-transform',
                    animationOpen && 'rotate-180'
                  )}
                />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="pt-2">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant={!selectedAnimationPreset ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => handleAnimationSelect(null)}
                  className="justify-start"
                >
                  None
                  {!selectedAnimationPreset && (
                    <Check className="ml-auto h-4 w-4" />
                  )}
                </Button>
                {Object.entries(ANIMATION_PRESETS).map(([key, preset]) => (
                  <Button
                    key={key}
                    variant={selectedAnimationPreset === key ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => handleAnimationSelect(key as AnimationPresetType)}
                    className="justify-start"
                  >
                    {preset.name}
                    {selectedAnimationPreset === key && (
                      <Check className="ml-auto h-4 w-4" />
                    )}
                  </Button>
                ))}
              </div>
              {selectedAnimationTemplate && (
                <div className="mt-2 space-y-1">
                  <p className="text-xs text-muted-foreground">
                    {selectedAnimationTemplate.description}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>Duration: {selectedAnimationTemplate.totalDuration}s</span>
                    <span>|</span>
                    <span>{selectedAnimationTemplate.loop ? 'Loops' : 'No loop'}</span>
                  </div>
                </div>
              )}
            </CollapsibleContent>
          </Collapsible>
        )}

        {/* Active Templates Summary */}
        {(selectedIndustry || selectedLayout || selectedAnimationPreset) && (
          <div className="pt-2 border-t">
            <p className="text-xs font-medium mb-2">Active Templates:</p>
            <div className="flex flex-wrap gap-1">
              {selectedIndustryTemplate && (
                <Badge variant="secondary" className="text-xs">
                  {selectedIndustryTemplate.name}
                </Badge>
              )}
              {selectedLayoutTemplate && (
                <Badge variant="secondary" className="text-xs">
                  {selectedLayoutTemplate.name}
                </Badge>
              )}
              {selectedAnimationTemplate && bannerMode === 'html5' && (
                <Badge variant="secondary" className="text-xs">
                  {selectedAnimationTemplate.name}
                </Badge>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
