'use client';

import { useHTML5BannerStore } from '@/lib/store';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { ANIMATION_PRESETS, GSAP_EASING_OPTIONS, CLICK_TAG_CONFIGS, ClickTagType } from '@/lib/constants';
import { AnimationPresetType } from '@/lib/types';

export function HTML5Settings() {
  const {
    animationConfig,
    setAnimationConfig,
    exportSettings,
    setExportSettings,
    selectedAnimationPreset,
    setSelectedAnimationPreset,
  } = useHTML5BannerStore();

  const handlePresetChange = (presetKey: string) => {
    if (presetKey === 'custom') {
      setSelectedAnimationPreset(null);
      return;
    }

    const preset = ANIMATION_PRESETS[presetKey as keyof typeof ANIMATION_PRESETS];
    if (preset) {
      setSelectedAnimationPreset(presetKey as AnimationPresetType);
      setAnimationConfig({
        ...animationConfig,
        totalDuration: preset.totalDuration,
        loop: preset.loop,
        loopDelay: preset.loopDelay,
        defaultEase: preset.defaultEase,
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>HTML5 Banner Settings</CardTitle>
        <CardDescription>
          Configure animation and export settings for your HTML5 banners
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Accordion type="single" collapsible defaultValue="animation">
          {/* Animation Settings */}
          <AccordionItem value="animation">
            <AccordionTrigger>Animation Settings</AccordionTrigger>
            <AccordionContent className="space-y-4 pt-4">
              {/* Animation Preset */}
              <div className="grid gap-2">
                <Label>Animation Preset</Label>
                <Select
                  value={selectedAnimationPreset || 'custom'}
                  onValueChange={handlePresetChange}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a preset" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="custom">Custom</SelectItem>
                    {Object.entries(ANIMATION_PRESETS).map(([key, preset]) => (
                      <SelectItem key={key} value={key}>
                        {preset.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedAnimationPreset && (
                  <p className="text-sm text-muted-foreground">
                    {ANIMATION_PRESETS[selectedAnimationPreset]?.description}
                  </p>
                )}
              </div>

              {/* Total Duration */}
              <div className="grid gap-2">
                <div className="flex items-center justify-between">
                  <Label>Total Duration</Label>
                  <span className="text-sm text-muted-foreground">
                    {animationConfig.totalDuration}s
                  </span>
                </div>
                <Slider
                  value={[animationConfig.totalDuration]}
                  onValueChange={([value]) =>
                    setAnimationConfig({ ...animationConfig, totalDuration: value })
                  }
                  min={5}
                  max={30}
                  step={1}
                />
              </div>

              {/* Loop Settings */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Loop Animation</Label>
                  <p className="text-sm text-muted-foreground">
                    Repeat animation continuously
                  </p>
                </div>
                <Switch
                  checked={animationConfig.loop}
                  onCheckedChange={(checked) =>
                    setAnimationConfig({ ...animationConfig, loop: checked })
                  }
                />
              </div>

              {/* Loop Delay */}
              {animationConfig.loop && (
                <div className="grid gap-2">
                  <div className="flex items-center justify-between">
                    <Label>Loop Delay</Label>
                    <span className="text-sm text-muted-foreground">
                      {animationConfig.loopDelay}s
                    </span>
                  </div>
                  <Slider
                    value={[animationConfig.loopDelay]}
                    onValueChange={([value]) =>
                      setAnimationConfig({ ...animationConfig, loopDelay: value })
                    }
                    min={0}
                    max={5}
                    step={0.5}
                  />
                </div>
              )}

              {/* Default Easing */}
              <div className="grid gap-2">
                <Label>Default Easing</Label>
                <Select
                  value={animationConfig.defaultEase}
                  onValueChange={(value) =>
                    setAnimationConfig({ ...animationConfig, defaultEase: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GSAP_EASING_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Export Settings */}
          <AccordionItem value="export">
            <AccordionTrigger>Export Settings</AccordionTrigger>
            <AccordionContent className="space-y-4 pt-4">
              {/* Click Tag */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Include Click Tag</Label>
                  <p className="text-sm text-muted-foreground">
                    Add click tracking for ad platforms
                  </p>
                </div>
                <Switch
                  checked={exportSettings.includeClickTag}
                  onCheckedChange={(checked) =>
                    setExportSettings({ ...exportSettings, includeClickTag: checked })
                  }
                />
              </div>

              {/* Click Tag Type */}
              {exportSettings.includeClickTag && (
                <>
                  <div className="grid gap-2">
                    <Label>Ad Platform</Label>
                    <Select
                      value={exportSettings.clickTagType}
                      onValueChange={(value: ClickTagType) =>
                        setExportSettings({
                          ...exportSettings,
                          clickTagType: value,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(CLICK_TAG_CONFIGS).map(([key, config]) => (
                          <SelectItem key={key} value={key}>
                            {config.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Custom Click URL */}
                  {exportSettings.clickTagType === 'generic' && (
                    <div className="grid gap-2">
                      <Label>Click URL</Label>
                      <Input
                        placeholder="https://example.com"
                        value={exportSettings.clickTagUrl}
                        onChange={(e) =>
                          setExportSettings({
                            ...exportSettings,
                            clickTagUrl: e.target.value,
                          })
                        }
                      />
                    </div>
                  )}
                </>
              )}

              {/* Minification */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Minify Output</Label>
                  <p className="text-sm text-muted-foreground">
                    Reduce file size by minifying HTML/JS
                  </p>
                </div>
                <Switch
                  checked={exportSettings.minifyHtml}
                  onCheckedChange={(checked) =>
                    setExportSettings({
                      ...exportSettings,
                      minifyHtml: checked,
                      minifyJs: checked,
                    })
                  }
                />
              </div>

              {/* Inline Assets */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Inline Assets</Label>
                  <p className="text-sm text-muted-foreground">
                    Embed images as base64 (larger file size)
                  </p>
                </div>
                <Switch
                  checked={exportSettings.inlineAssets}
                  onCheckedChange={(checked) =>
                    setExportSettings({ ...exportSettings, inlineAssets: checked })
                  }
                />
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}
