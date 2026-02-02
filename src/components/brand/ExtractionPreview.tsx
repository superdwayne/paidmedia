'use client';

import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { BrandColor, BrandTypography, BrandTone } from '@/lib/types';

interface ExtractionPreviewProps {
  colors: BrandColor[];
  typography: BrandTypography[];
  tone: BrandTone | null;
}

export function ExtractionPreview({ colors, typography, tone }: ExtractionPreviewProps) {
  const hasData = colors.length > 0 || typography.length > 0 || tone;

  if (!hasData) {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg border border-dashed">
        <p className="text-muted-foreground">
          No brand configuration yet. Upload guidelines or add elements manually.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h4 className="mb-3 font-medium">Color Palette</h4>
        {colors.length > 0 ? (
          <div className="flex flex-wrap gap-4">
            {colors.map((color) => (
              <div key={color.id} className="flex items-center gap-2">
                <div
                  className="h-10 w-10 rounded-lg border shadow-sm"
                  style={{ backgroundColor: color.hex_value }}
                />
                <div>
                  <p className="text-sm font-medium">{color.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {color.hex_value} · {color.type}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No colors configured</p>
        )}
      </div>

      <Separator />

      <div>
        <h4 className="mb-3 font-medium">Typography</h4>
        {typography.length > 0 ? (
          <div className="space-y-3">
            {typography.map((typo) => (
              <div key={typo.id} className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <p className="font-medium" style={{ fontFamily: typo.font_family }}>
                    {typo.font_family}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Weight: {typo.font_weight}
                  </p>
                </div>
                <Badge variant="secondary">{typo.type}</Badge>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No typography configured</p>
        )}
      </div>

      <Separator />

      <div>
        <h4 className="mb-3 font-medium">Tone of Voice</h4>
        {tone ? (
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Brand Voice</p>
              <p className="mt-1">{tone.style || 'Not specified'}</p>
            </div>
            {tone.key_phrases.length > 0 && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">Key Phrases</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {tone.key_phrases.map((phrase, i) => (
                    <Badge key={i} variant="outline">
                      {phrase}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {tone.cta_examples.length > 0 && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">CTA Examples</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {tone.cta_examples.map((cta, i) => (
                    <Badge key={i}>{cta}</Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No tone configured</p>
        )}
      </div>
    </div>
  );
}
