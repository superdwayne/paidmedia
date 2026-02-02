'use client';

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import { useWorkspaceStore } from '@/lib/store';
import { WorkspaceWithBrand, Workspace, Brand } from '@/lib/types';
import {
  createWorkspace,
  updateWorkspace,
  createBrand,
  getAllBrands,
} from '@/lib/supabase/queries';
import { toast } from 'sonner';

const EMOJI_OPTIONS = ['🏢', '🏠', '🏪', '🏬', '🏭', '🏗️', '🎯', '🚀', '💼', '🎨', '📱', '💻', '🌐', '⭐', '🔥'];

const COLOR_OPTIONS = [
  { value: '#6366f1', label: 'Indigo' },
  { value: '#8b5cf6', label: 'Violet' },
  { value: '#ec4899', label: 'Pink' },
  { value: '#ef4444', label: 'Red' },
  { value: '#f97316', label: 'Orange' },
  { value: '#eab308', label: 'Yellow' },
  { value: '#22c55e', label: 'Green' },
  { value: '#06b6d4', label: 'Cyan' },
  { value: '#3b82f6', label: 'Blue' },
  { value: '#64748b', label: 'Slate' },
];

interface WorkspaceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workspace?: WorkspaceWithBrand;
  onCreated?: (workspace: WorkspaceWithBrand) => void;
  onUpdated?: (workspace: Workspace) => void;
}

export function WorkspaceDialog({
  open,
  onOpenChange,
  workspace,
  onCreated,
  onUpdated,
}: WorkspaceDialogProps) {
  const [displayName, setDisplayName] = useState('');
  const [iconEmoji, setIconEmoji] = useState('🏢');
  const [themeColor, setThemeColor] = useState('#6366f1');
  const [selectedBrandId, setSelectedBrandId] = useState<string>('new');
  const [newBrandName, setNewBrandName] = useState('');
  const [existingBrands, setExistingBrands] = useState<Brand[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingBrands, setIsLoadingBrands] = useState(false);

  const { addWorkspace, updateWorkspace: updateStoreWorkspace } = useWorkspaceStore();
  const isEditing = !!workspace;

  // Load existing brands on mount
  useEffect(() => {
    async function loadBrands() {
      setIsLoadingBrands(true);
      const brands = await getAllBrands();
      setExistingBrands(brands);
      setIsLoadingBrands(false);
    }

    if (open && !isEditing) {
      loadBrands();
    }
  }, [open, isEditing]);

  // Populate form when editing
  useEffect(() => {
    if (workspace) {
      setDisplayName(workspace.display_name);
      setIconEmoji(workspace.icon_emoji);
      setThemeColor(workspace.theme_color);
      setSelectedBrandId(workspace.brand_id);
    } else {
      setDisplayName('');
      setIconEmoji('🏢');
      setThemeColor('#6366f1');
      setSelectedBrandId('new');
      setNewBrandName('');
    }
  }, [workspace, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!displayName.trim()) {
      toast.error('Please enter a workspace name');
      return;
    }

    if (selectedBrandId === 'new' && !newBrandName.trim()) {
      toast.error('Please enter a brand name');
      return;
    }

    setIsSubmitting(true);

    try {
      if (isEditing && workspace) {
        // Update existing workspace
        const updated = await updateWorkspace(workspace.id, {
          display_name: displayName,
          icon_emoji: iconEmoji,
          theme_color: themeColor,
        });

        if (updated) {
          updateStoreWorkspace(workspace.id, updated);
          onUpdated?.(updated);
          toast.success('Workspace updated');
          onOpenChange(false);
        } else {
          toast.error('Failed to update workspace');
        }
      } else {
        // Create new workspace
        let brandId = selectedBrandId;

        // Create new brand if needed
        if (selectedBrandId === 'new') {
          const brand = await createBrand(newBrandName);
          if (!brand) {
            toast.error('Failed to create brand');
            setIsSubmitting(false);
            return;
          }
          brandId = brand.id;
        }

        const newWorkspace = await createWorkspace(brandId, displayName, {
          iconEmoji,
          themeColor,
          isDefault: false,
        });

        if (newWorkspace) {
          // Get the brand for the workspace
          const brand = selectedBrandId === 'new'
            ? { id: brandId, name: newBrandName, created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
            : existingBrands.find((b) => b.id === brandId);

          if (brand) {
            const workspaceWithBrand: WorkspaceWithBrand = {
              ...newWorkspace,
              brand: brand as Brand,
            };
            addWorkspace(workspaceWithBrand);
            onCreated?.(workspaceWithBrand);
            toast.success('Workspace created');
            onOpenChange(false);
          }
        } else {
          toast.error('Failed to create workspace');
        }
      }
    } catch (error) {
      console.error('Error saving workspace:', error);
      toast.error('An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {isEditing ? 'Edit Workspace' : 'Create Workspace'}
            </DialogTitle>
            <DialogDescription>
              {isEditing
                ? 'Update your workspace settings.'
                : 'Create a new workspace to organize your brand banners.'}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Workspace Name */}
            <div className="grid gap-2">
              <Label htmlFor="displayName">Workspace Name</Label>
              <Input
                id="displayName"
                placeholder="My Brand Workspace"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>

            {/* Brand Selection (only for new workspaces) */}
            {!isEditing && (
              <div className="grid gap-2">
                <Label>Brand</Label>
                <Select
                  value={selectedBrandId}
                  onValueChange={setSelectedBrandId}
                  disabled={isLoadingBrands}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a brand" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">+ Create new brand</SelectItem>
                    {existingBrands.map((brand) => (
                      <SelectItem key={brand.id} value={brand.id}>
                        {brand.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* New Brand Name (if creating new) */}
                {selectedBrandId === 'new' && (
                  <Input
                    placeholder="New brand name"
                    value={newBrandName}
                    onChange={(e) => setNewBrandName(e.target.value)}
                    className="mt-2"
                  />
                )}
              </div>
            )}

            {/* Icon Emoji */}
            <div className="grid gap-2">
              <Label>Icon</Label>
              <div className="flex flex-wrap gap-2">
                {EMOJI_OPTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setIconEmoji(emoji)}
                    className={`w-10 h-10 text-xl rounded-lg border-2 transition-colors ${
                      iconEmoji === emoji
                        ? 'border-primary bg-primary/10'
                        : 'border-transparent hover:border-muted-foreground/20'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Theme Color */}
            <div className="grid gap-2">
              <Label>Theme Color</Label>
              <div className="flex flex-wrap gap-2">
                {COLOR_OPTIONS.map((color) => (
                  <button
                    key={color.value}
                    type="button"
                    onClick={() => setThemeColor(color.value)}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                      themeColor === color.value
                        ? 'border-foreground scale-110'
                        : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: color.value }}
                    title={color.label}
                  />
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditing ? 'Save Changes' : 'Create Workspace'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
