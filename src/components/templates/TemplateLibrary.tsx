'use client';

import { useState, useEffect } from 'react';
import {
  Search,
  Star,
  Sparkles,
  Layout,
  Play,
  Filter,
  Grid3X3,
  List,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Toggle } from '@/components/ui/toggle';
import { useTemplateStore, useHTML5BannerStore } from '@/lib/store';
import {
  Template,
  IndustryTemplate,
  LayoutTemplate,
  AnimationPreset,
  TemplateType,
} from '@/lib/types';
import {
  getAllSystemTemplates,
  getIndustryTemplates,
  getLayoutTemplates,
  getAnimationPresets,
} from '@/lib/templates/templateService';
import {
  INDUSTRY_TEMPLATES,
  BANNER_LAYOUT_TEMPLATES,
  ANIMATION_PRESETS,
} from '@/lib/constants';

interface TemplateLibraryProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectTemplate?: (template: Template) => void;
}

export function TemplateLibrary({
  open,
  onOpenChange,
  onSelectTemplate,
}: TemplateLibraryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | TemplateType>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);

  const { templates, setTemplates, toggleFavorite } = useTemplateStore();
  const { setSelectedIndustry, setSelectedLayout, setSelectedAnimationPreset } =
    useHTML5BannerStore();

  // Load templates on mount
  useEffect(() => {
    const systemTemplates = getAllSystemTemplates();
    setTemplates(systemTemplates);
  }, [setTemplates]);

  // Filter templates
  const filteredTemplates = templates.filter((template) => {
    // Type filter
    if (activeTab !== 'all' && template.type !== activeTab) {
      return false;
    }

    // Favorites filter
    if (favoritesOnly && !template.is_favorite) {
      return false;
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        template.name.toLowerCase().includes(query) ||
        template.description.toLowerCase().includes(query)
      );
    }

    return true;
  });

  const handleSelectTemplate = (template: Template) => {
    // Apply template based on type
    switch (template.type) {
      case 'industry':
        setSelectedIndustry((template as IndustryTemplate).industry);
        break;
      case 'layout':
        setSelectedLayout((template as LayoutTemplate).layout_type);
        break;
      case 'animation':
        setSelectedAnimationPreset((template as AnimationPreset).animation_type);
        break;
    }

    onSelectTemplate?.(template);
    onOpenChange(false);
  };

  const getTemplateIcon = (type: TemplateType) => {
    switch (type) {
      case 'industry':
        return <Sparkles className="h-4 w-4" />;
      case 'layout':
        return <Layout className="h-4 w-4" />;
      case 'animation':
        return <Play className="h-4 w-4" />;
      default:
        return <Sparkles className="h-4 w-4" />;
    }
  };

  const getTemplateTypeLabel = (type: TemplateType) => {
    switch (type) {
      case 'industry':
        return 'Industry';
      case 'layout':
        return 'Layout';
      case 'animation':
        return 'Animation';
      case 'composite':
        return 'Composite';
      default:
        return type;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[80vh]">
        <DialogHeader>
          <DialogTitle>Template Library</DialogTitle>
          <DialogDescription>
            Browse and apply templates to enhance your banner generation
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col h-full gap-4">
          {/* Search and Filters */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Toggle
              pressed={favoritesOnly}
              onPressedChange={setFavoritesOnly}
              aria-label="Show favorites only"
            >
              <Star className={cn('h-4 w-4', favoritesOnly && 'fill-current')} />
            </Toggle>
            <Toggle
              pressed={viewMode === 'grid'}
              onPressedChange={(pressed) => setViewMode(pressed ? 'grid' : 'list')}
              aria-label="Grid view"
            >
              <Grid3X3 className="h-4 w-4" />
            </Toggle>
            <Toggle
              pressed={viewMode === 'list'}
              onPressedChange={(pressed) => setViewMode(pressed ? 'list' : 'grid')}
              aria-label="List view"
            >
              <List className="h-4 w-4" />
            </Toggle>
          </div>

          {/* Tabs */}
          <Tabs
            value={activeTab}
            onValueChange={(value) => setActiveTab(value as typeof activeTab)}
          >
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="industry">
                <Sparkles className="h-4 w-4 mr-1" />
                Industry
              </TabsTrigger>
              <TabsTrigger value="layout">
                <Layout className="h-4 w-4 mr-1" />
                Layout
              </TabsTrigger>
              <TabsTrigger value="animation">
                <Play className="h-4 w-4 mr-1" />
                Animation
              </TabsTrigger>
            </TabsList>

            <ScrollArea className="flex-1 mt-4" style={{ height: 'calc(80vh - 220px)' }}>
              <TabsContent value={activeTab} className="mt-0">
                {filteredTemplates.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No templates found
                  </div>
                ) : viewMode === 'grid' ? (
                  <div className="grid grid-cols-3 gap-4">
                    {filteredTemplates.map((template) => (
                      <TemplateCard
                        key={template.id}
                        template={template}
                        onSelect={() => handleSelectTemplate(template)}
                        onToggleFavorite={() => toggleFavorite(template.id)}
                        icon={getTemplateIcon(template.type)}
                        typeLabel={getTemplateTypeLabel(template.type)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredTemplates.map((template) => (
                      <TemplateListItem
                        key={template.id}
                        template={template}
                        onSelect={() => handleSelectTemplate(template)}
                        onToggleFavorite={() => toggleFavorite(template.id)}
                        icon={getTemplateIcon(template.type)}
                        typeLabel={getTemplateTypeLabel(template.type)}
                      />
                    ))}
                  </div>
                )}
              </TabsContent>
            </ScrollArea>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface TemplateCardProps {
  template: Template;
  onSelect: () => void;
  onToggleFavorite: () => void;
  icon: React.ReactNode;
  typeLabel: string;
}

function TemplateCard({
  template,
  onSelect,
  onToggleFavorite,
  icon,
  typeLabel,
}: TemplateCardProps) {
  return (
    <Card
      className="cursor-pointer hover:border-primary transition-colors"
      onClick={onSelect}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <Badge variant="secondary" className="text-xs">
            {icon}
            <span className="ml-1">{typeLabel}</span>
          </Badge>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite();
            }}
          >
            <Star
              className={cn(
                'h-4 w-4',
                template.is_favorite && 'fill-yellow-400 text-yellow-400'
              )}
            />
          </Button>
        </div>
        <CardTitle className="text-sm">{template.name}</CardTitle>
      </CardHeader>
      <CardContent className="pb-2">
        <p className="text-xs text-muted-foreground line-clamp-2">
          {template.description}
        </p>
      </CardContent>
      <CardFooter className="pt-0">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {template.is_system && <Badge variant="outline">System</Badge>}
          <span>Used {template.usage_count}x</span>
        </div>
      </CardFooter>
    </Card>
  );
}

function TemplateListItem({
  template,
  onSelect,
  onToggleFavorite,
  icon,
  typeLabel,
}: TemplateCardProps) {
  return (
    <div
      className="flex items-center gap-4 p-3 rounded-lg border hover:border-primary cursor-pointer transition-colors"
      onClick={onSelect}
    >
      <div className="flex-shrink-0">
        <Badge variant="secondary">
          {icon}
          <span className="ml-1">{typeLabel}</span>
        </Badge>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate">{template.name}</p>
        <p className="text-sm text-muted-foreground truncate">
          {template.description}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {template.is_system && (
          <Badge variant="outline" className="text-xs">
            System
          </Badge>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite();
          }}
        >
          <Star
            className={cn(
              'h-4 w-4',
              template.is_favorite && 'fill-yellow-400 text-yellow-400'
            )}
          />
        </Button>
      </div>
    </div>
  );
}
