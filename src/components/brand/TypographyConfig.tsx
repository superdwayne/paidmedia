'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useBrandConfigStore } from '@/lib/store';
import { Plus, Trash2 } from 'lucide-react';
import { BrandTypography } from '@/lib/types';

const POPULAR_FONTS = [
  'Inter',
  'Roboto',
  'Open Sans',
  'Lato',
  'Montserrat',
  'Poppins',
  'Playfair Display',
  'Merriweather',
  'Source Sans Pro',
  'Raleway',
  'Oswald',
  'Nunito',
];

const FONT_WEIGHTS = [
  { value: '300', label: 'Light (300)' },
  { value: '400', label: 'Regular (400)' },
  { value: '500', label: 'Medium (500)' },
  { value: '600', label: 'Semi-Bold (600)' },
  { value: '700', label: 'Bold (700)' },
  { value: '800', label: 'Extra-Bold (800)' },
];

export function TypographyConfig() {
  const { typography, setTypography, extractedElements } = useBrandConfigStore();
  const [newTypo, setNewTypo] = useState({
    font_family: '',
    font_weight: '400',
    type: 'heading' as BrandTypography['type'],
  });

  const addTypography = () => {
    if (!newTypo.font_family.trim()) return;
    
    const typo: BrandTypography = {
      id: `typo-${Date.now()}`,
      brand_id: '',
      font_family: newTypo.font_family,
      font_weight: newTypo.font_weight,
      type: newTypo.type,
    };
    
    setTypography([...typography, typo]);
    setNewTypo({ font_family: '', font_weight: '400', type: 'heading' });
  };

  const removeTypography = (id: string) => {
    setTypography(typography.filter((t) => t.id !== id));
  };

  const updateTypography = (id: string, updates: Partial<BrandTypography>) => {
    setTypography(typography.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  };

  const applyExtracted = () => {
    if (extractedElements?.typography) {
      const newTypography = extractedElements.typography.map((t, i) => ({
        id: `extracted-${i}`,
        brand_id: '',
        font_family: t.font_family,
        font_weight: t.font_weight,
        type: t.type,
      }));
      setTypography(newTypography);
    }
  };

  return (
    <div className="space-y-6">
      {extractedElements?.typography && extractedElements.typography.length > 0 && (
        <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Extracted Typography Available</p>
              <p className="text-sm text-muted-foreground">
                {extractedElements.typography.length} fonts extracted from your brand guidelines
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={applyExtracted}>
              Apply Extracted Fonts
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {typography.map((typo) => (
          <div key={typo.id} className="flex items-end gap-4">
            <div className="flex-1">
              <Label>Font Family</Label>
              <Input
                value={typo.font_family}
                onChange={(e) => updateTypography(typo.id, { font_family: e.target.value })}
                placeholder="e.g., Inter"
                list="font-suggestions"
                className="mt-1"
              />
            </div>
            <div className="w-48">
              <Label>Weight</Label>
              <Select
                value={typo.font_weight}
                onValueChange={(v) => updateTypography(typo.id, { font_weight: v })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FONT_WEIGHTS.map((w) => (
                    <SelectItem key={w.value} value={w.value}>
                      {w.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-40">
              <Label>Usage</Label>
              <Select
                value={typo.type}
                onValueChange={(v) => updateTypography(typo.id, { type: v as BrandTypography['type'] })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="heading">Heading</SelectItem>
                  <SelectItem value="body">Body</SelectItem>
                  <SelectItem value="accent">Accent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => removeTypography(typo.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>

      <datalist id="font-suggestions">
        {POPULAR_FONTS.map((font) => (
          <option key={font} value={font} />
        ))}
      </datalist>

      <div className="border-t pt-6">
        <h4 className="mb-4 font-medium">Add New Font</h4>
        <div className="flex items-end gap-4">
          <div className="flex-1">
            <Label>Font Family</Label>
            <Input
              value={newTypo.font_family}
              onChange={(e) => setNewTypo({ ...newTypo, font_family: e.target.value })}
              placeholder="e.g., Inter"
              list="font-suggestions"
              className="mt-1"
            />
          </div>
          <div className="w-48">
            <Label>Weight</Label>
            <Select
              value={newTypo.font_weight}
              onValueChange={(v) => setNewTypo({ ...newTypo, font_weight: v })}
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FONT_WEIGHTS.map((w) => (
                  <SelectItem key={w.value} value={w.value}>
                    {w.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-40">
            <Label>Usage</Label>
            <Select
              value={newTypo.type}
              onValueChange={(v) => setNewTypo({ ...newTypo, type: v as BrandTypography['type'] })}
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="heading">Heading</SelectItem>
                <SelectItem value="body">Body</SelectItem>
                <SelectItem value="accent">Accent</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={addTypography}>
            <Plus className="mr-2 h-4 w-4" />
            Add
          </Button>
        </div>
      </div>
    </div>
  );
}
