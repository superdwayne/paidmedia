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
import { BrandColor } from '@/lib/types';

export function ColorPicker() {
  const { colors, setColors, extractedElements } = useBrandConfigStore();
  const [newColor, setNewColor] = useState({
    name: '',
    hex_value: '#000000',
    type: 'primary' as BrandColor['type'],
  });

  const addColor = () => {
    if (!newColor.name.trim()) return;
    
    const color: BrandColor = {
      id: `color-${Date.now()}`,
      brand_id: '',
      name: newColor.name,
      hex_value: newColor.hex_value,
      type: newColor.type,
    };
    
    setColors([...colors, color]);
    setNewColor({ name: '', hex_value: '#000000', type: 'primary' });
  };

  const removeColor = (id: string) => {
    setColors(colors.filter((c) => c.id !== id));
  };

  const updateColor = (id: string, updates: Partial<BrandColor>) => {
    setColors(colors.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  };

  const applyExtracted = () => {
    if (extractedElements?.colors) {
      const newColors = extractedElements.colors.map((c, i) => ({
        id: `extracted-${i}`,
        brand_id: '',
        name: c.name,
        hex_value: c.hex_value,
        type: c.type,
      }));
      setColors(newColors);
    }
  };

  return (
    <div className="space-y-6">
      {extractedElements?.colors && extractedElements.colors.length > 0 && (
        <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Extracted Colors Available</p>
              <p className="text-sm text-muted-foreground">
                {extractedElements.colors.length} colors extracted from your brand guidelines
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={applyExtracted}>
              Apply Extracted Colors
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {colors.map((color) => (
          <div key={color.id} className="flex items-end gap-4">
            <div className="flex-1">
              <Label>Color Name</Label>
              <Input
                value={color.name}
                onChange={(e) => updateColor(color.id, { name: e.target.value })}
                placeholder="e.g., Primary Blue"
                className="mt-1"
              />
            </div>
            <div className="w-32">
              <Label>Hex Value</Label>
              <div className="mt-1 flex gap-2">
                <input
                  type="color"
                  value={color.hex_value}
                  onChange={(e) => updateColor(color.id, { hex_value: e.target.value })}
                  className="h-9 w-9 cursor-pointer rounded border"
                />
                <Input
                  value={color.hex_value}
                  onChange={(e) => updateColor(color.id, { hex_value: e.target.value })}
                  placeholder="#000000"
                  className="flex-1"
                />
              </div>
            </div>
            <div className="w-40">
              <Label>Type</Label>
              <Select
                value={color.type}
                onValueChange={(v) => updateColor(color.id, { type: v as BrandColor['type'] })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="primary">Primary</SelectItem>
                  <SelectItem value="secondary">Secondary</SelectItem>
                  <SelectItem value="accent">Accent</SelectItem>
                  <SelectItem value="background">Background</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => removeColor(color.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>

      <div className="border-t pt-6">
        <h4 className="mb-4 font-medium">Add New Color</h4>
        <div className="flex items-end gap-4">
          <div className="flex-1">
            <Label>Color Name</Label>
            <Input
              value={newColor.name}
              onChange={(e) => setNewColor({ ...newColor, name: e.target.value })}
              placeholder="e.g., Primary Blue"
              className="mt-1"
            />
          </div>
          <div className="w-32">
            <Label>Hex Value</Label>
            <div className="mt-1 flex gap-2">
              <input
                type="color"
                value={newColor.hex_value}
                onChange={(e) => setNewColor({ ...newColor, hex_value: e.target.value })}
                className="h-9 w-9 cursor-pointer rounded border"
              />
              <Input
                value={newColor.hex_value}
                onChange={(e) => setNewColor({ ...newColor, hex_value: e.target.value })}
                placeholder="#000000"
                className="flex-1"
              />
            </div>
          </div>
          <div className="w-40">
            <Label>Type</Label>
            <Select
              value={newColor.type}
              onValueChange={(v) => setNewColor({ ...newColor, type: v as BrandColor['type'] })}
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="primary">Primary</SelectItem>
                <SelectItem value="secondary">Secondary</SelectItem>
                <SelectItem value="accent">Accent</SelectItem>
                <SelectItem value="background">Background</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={addColor}>
            <Plus className="mr-2 h-4 w-4" />
            Add
          </Button>
        </div>
      </div>
    </div>
  );
}
