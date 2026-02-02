'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useBrandConfigStore } from '@/lib/store';
import { Plus, X } from 'lucide-react';
import { useState } from 'react';

export function ToneConfig() {
  const { tone, setTone, extractedElements } = useBrandConfigStore();
  const [newPhrase, setNewPhrase] = useState('');
  const [newCta, setNewCta] = useState('');

  const updateTone = (updates: Partial<NonNullable<typeof tone>>) => {
    setTone({
      id: tone?.id || 'tone-1',
      brand_id: tone?.brand_id || '',
      style: tone?.style || '',
      key_phrases: tone?.key_phrases || [],
      cta_examples: tone?.cta_examples || [],
      ...updates,
    });
  };

  const addPhrase = () => {
    if (!newPhrase.trim()) return;
    updateTone({ key_phrases: [...(tone?.key_phrases || []), newPhrase.trim()] });
    setNewPhrase('');
  };

  const removePhrase = (index: number) => {
    updateTone({
      key_phrases: (tone?.key_phrases || []).filter((_, i) => i !== index),
    });
  };

  const addCta = () => {
    if (!newCta.trim()) return;
    updateTone({ cta_examples: [...(tone?.cta_examples || []), newCta.trim()] });
    setNewCta('');
  };

  const removeCta = (index: number) => {
    updateTone({
      cta_examples: (tone?.cta_examples || []).filter((_, i) => i !== index),
    });
  };

  const applyExtracted = () => {
    if (extractedElements?.tone) {
      setTone({
        id: 'extracted-tone',
        brand_id: '',
        style: extractedElements.tone.style,
        key_phrases: extractedElements.tone.key_phrases,
        cta_examples: extractedElements.tone.cta_examples,
      });
    }
  };

  return (
    <div className="space-y-6">
      {extractedElements?.tone && (
        <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Extracted Tone Available</p>
              <p className="text-sm text-muted-foreground">
                Brand voice extracted from your guidelines
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={applyExtracted}>
              Apply Extracted Tone
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="style">Brand Voice Style</Label>
        <Textarea
          id="style"
          value={tone?.style || ''}
          onChange={(e) => updateTone({ style: e.target.value })}
          placeholder="Describe your brand voice (e.g., Professional yet approachable, bold and confident, friendly and casual)"
          rows={3}
        />
      </div>

      <div className="space-y-4">
        <Label>Key Phrases</Label>
        <p className="text-sm text-muted-foreground">
          Add phrases that represent your brand messaging
        </p>
        <div className="flex flex-wrap gap-2">
          {(tone?.key_phrases || []).map((phrase, index) => (
            <div
              key={index}
              className="flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-sm"
            >
              {phrase}
              <button
                onClick={() => removePhrase(index)}
                className="ml-1 rounded-full p-0.5 hover:bg-secondary-foreground/10"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            value={newPhrase}
            onChange={(e) => setNewPhrase(e.target.value)}
            placeholder="Add a key phrase"
            onKeyDown={(e) => e.key === 'Enter' && addPhrase()}
          />
          <Button onClick={addPhrase} size="icon">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        <Label>CTA Examples</Label>
        <p className="text-sm text-muted-foreground">
          Add call-to-action examples that match your brand
        </p>
        <div className="flex flex-wrap gap-2">
          {(tone?.cta_examples || []).map((cta, index) => (
            <div
              key={index}
              className="flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-sm"
            >
              {cta}
              <button
                onClick={() => removeCta(index)}
                className="ml-1 rounded-full p-0.5 hover:bg-primary/20"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            value={newCta}
            onChange={(e) => setNewCta(e.target.value)}
            placeholder="Add a CTA (e.g., Shop Now, Learn More)"
            onKeyDown={(e) => e.key === 'Enter' && addCta()}
          />
          <Button onClick={addCta} size="icon">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
