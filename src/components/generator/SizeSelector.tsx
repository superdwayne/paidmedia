'use client';

import { useGeneratorStore } from '@/lib/store';
import { AD_SIZES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

export function SizeSelector() {
  const { selectedSizes, toggleSize } = useGeneratorStore();

  const displaySizes = AD_SIZES.filter((s) => s.category === 'display');
  const socialSizes = AD_SIZES.filter((s) => s.category === 'social');
  const storySizes = AD_SIZES.filter((s) => s.category === 'stories');

  const renderSizeButton = (size: (typeof AD_SIZES)[0]) => {
    const sizeKey = `${size.width}x${size.height}`;
    const isSelected = selectedSizes.includes(sizeKey);

    return (
      <button
        key={sizeKey}
        onClick={() => toggleSize(sizeKey)}
        className={cn(
          'relative flex flex-col items-start rounded-lg border p-3 text-left transition-colors',
          isSelected
            ? 'border-primary bg-primary/5'
            : 'border-border hover:border-primary/50'
        )}
      >
        {isSelected && (
          <div className="absolute right-2 top-2">
            <Check className="h-4 w-4 text-primary" />
          </div>
        )}
        <span className="text-sm font-medium">{size.name}</span>
        <span className="text-xs text-muted-foreground">
          {size.width} × {size.height}
        </span>
        {size.platform && (
          <span className="mt-1 text-xs text-muted-foreground">{size.platform}</span>
        )}
      </button>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h4 className="mb-3 text-sm font-medium text-muted-foreground">Display Ads</h4>
        <div className="grid grid-cols-2 gap-2">
          {displaySizes.map(renderSizeButton)}
        </div>
      </div>

      <div>
        <h4 className="mb-3 text-sm font-medium text-muted-foreground">Social Media</h4>
        <div className="grid grid-cols-2 gap-2">
          {socialSizes.map(renderSizeButton)}
        </div>
      </div>

      <div>
        <h4 className="mb-3 text-sm font-medium text-muted-foreground">Stories</h4>
        <div className="grid grid-cols-2 gap-2">
          {storySizes.map(renderSizeButton)}
        </div>
      </div>

      {selectedSizes.length > 0 && (
        <p className="text-sm text-muted-foreground">
          {selectedSizes.length} size(s) selected
        </p>
      )}
    </div>
  );
}
