'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import {
  Search,
  Star,
  Plus,
  Sparkles,
  Layout,
  Play,
  Filter,
  Grid3X3,
  List,
  Trash2,
  MoreVertical,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Toggle } from '@/components/ui/toggle';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useTemplateStore, useHTML5BannerStore, useWorkspaceStore } from '@/lib/store';
import { Template, TemplateType } from '@/lib/types';
import {
  getAllSystemTemplates,
} from '@/lib/templates/templateService';
import { getUserTemplates, deleteUserTemplate, toggleTemplateFavorite } from '@/lib/supabase/queries';
import { toast } from 'sonner';

export default function WorkspaceTemplatesPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'system' | 'custom'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | TemplateType>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const { currentWorkspace } = useWorkspaceStore();
  const { templates, setTemplates, userTemplates, setUserTemplates, toggleFavorite } = useTemplateStore();
  const { setSelectedIndustry, setSelectedLayout, setSelectedAnimationPreset } = useHTML5BannerStore();

  // Load templates
  useEffect(() => {
    const systemTemplates = getAllSystemTemplates();
    setTemplates(systemTemplates);

    // Load user templates if brand is available
    if (currentWorkspace?.brand.id) {
      getUserTemplates(currentWorkspace.brand.id).then((userTpls) => {
        setUserTemplates(userTpls.map((t) => t.template_data));
      });
    }
  }, [currentWorkspace?.brand.id, setTemplates, setUserTemplates]);

  // Filter templates
  const allTemplates = activeTab === 'system' ? templates : activeTab === 'custom' ? userTemplates : [...templates, ...userTemplates];

  const filteredTemplates = allTemplates.filter((template) => {
    if (typeFilter !== 'all' && template.type !== typeFilter) return false;
    if (favoritesOnly && !template.is_favorite) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return template.name.toLowerCase().includes(query) || template.description.toLowerCase().includes(query);
    }
    return true;
  });

  const handleApplyTemplate = (template: Template) => {
    switch (template.type) {
      case 'industry':
        setSelectedIndustry((template as { industry: string }).industry as Parameters<typeof setSelectedIndustry>[0]);
        toast.success(`Applied ${template.name} industry template`);
        break;
      case 'layout':
        setSelectedLayout((template as { layout_type: string }).layout_type as Parameters<typeof setSelectedLayout>[0]);
        toast.success(`Applied ${template.name} layout template`);
        break;
      case 'animation':
        setSelectedAnimationPreset((template as { animation_type: string }).animation_type as Parameters<typeof setSelectedAnimationPreset>[0]);
        toast.success(`Applied ${template.name} animation preset`);
        break;
    }
  };

  const handleDeleteTemplate = async (template: Template) => {
    if (template.is_system) {
      toast.error('Cannot delete system templates');
      return;
    }

    const success = await deleteUserTemplate(template.id);
    if (success) {
      setUserTemplates(userTemplates.filter((t) => t.id !== template.id));
      toast.success('Template deleted');
    } else {
      toast.error('Failed to delete template');
    }
  };

  const getTemplateIcon = (type: TemplateType) => {
    switch (type) {
      case 'industry': return <Sparkles className="h-4 w-4" />;
      case 'layout': return <Layout className="h-4 w-4" />;
      case 'animation': return <Play className="h-4 w-4" />;
      default: return <Sparkles className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Template Library</h1>
          <p className="text-muted-foreground mt-1">
            Browse and apply templates for banner generation
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Toggle pressed={favoritesOnly} onPressedChange={setFavoritesOnly}>
          <Star className={cn('h-4 w-4', favoritesOnly && 'fill-current')} />
        </Toggle>
        <div className="flex border rounded-md">
          <Toggle
            pressed={viewMode === 'grid'}
            onPressedChange={(pressed) => pressed && setViewMode('grid')}
            className="rounded-r-none"
          >
            <Grid3X3 className="h-4 w-4" />
          </Toggle>
          <Toggle
            pressed={viewMode === 'list'}
            onPressedChange={(pressed) => pressed && setViewMode('list')}
            className="rounded-l-none"
          >
            <List className="h-4 w-4" />
          </Toggle>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="all">All Templates</TabsTrigger>
            <TabsTrigger value="system">System</TabsTrigger>
            <TabsTrigger value="custom">Custom</TabsTrigger>
          </TabsList>
          <TabsList>
            <TabsTrigger
              value="all"
              onClick={() => setTypeFilter('all')}
              data-state={typeFilter === 'all' ? 'active' : 'inactive'}
            >
              All Types
            </TabsTrigger>
            <TabsTrigger
              value="industry"
              onClick={() => setTypeFilter('industry')}
              data-state={typeFilter === 'industry' ? 'active' : 'inactive'}
            >
              <Sparkles className="h-4 w-4 mr-1" />
              Industry
            </TabsTrigger>
            <TabsTrigger
              value="layout"
              onClick={() => setTypeFilter('layout')}
              data-state={typeFilter === 'layout' ? 'active' : 'inactive'}
            >
              <Layout className="h-4 w-4 mr-1" />
              Layout
            </TabsTrigger>
            <TabsTrigger
              value="animation"
              onClick={() => setTypeFilter('animation')}
              data-state={typeFilter === 'animation' ? 'active' : 'inactive'}
            >
              <Play className="h-4 w-4 mr-1" />
              Animation
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value={activeTab} className="mt-6">
          {filteredTemplates.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <Sparkles className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No templates found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search or filters
                </p>
              </CardContent>
            </Card>
          ) : viewMode === 'grid' ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredTemplates.map((template) => (
                <Card key={template.id} className="group">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <Badge variant="secondary">
                        {getTemplateIcon(template.type)}
                        <span className="ml-1 capitalize">{template.type}</span>
                      </Badge>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleApplyTemplate(template)}>
                            Apply Template
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => toggleFavorite(template.id)}>
                            {template.is_favorite ? 'Remove from Favorites' : 'Add to Favorites'}
                          </DropdownMenuItem>
                          {!template.is_system && (
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => handleDeleteTemplate(template)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <CardTitle className="text-base">{template.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="pb-2">
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {template.description}
                    </p>
                  </CardContent>
                  <CardFooter className="pt-0 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {template.is_system && (
                        <Badge variant="outline" className="text-xs">System</Badge>
                      )}
                      {template.is_favorite && (
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      )}
                    </div>
                    <Button size="sm" onClick={() => handleApplyTemplate(template)}>
                      Apply
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredTemplates.map((template) => (
                <div
                  key={template.id}
                  className="flex items-center gap-4 p-4 rounded-lg border hover:bg-accent/50 transition-colors"
                >
                  <Badge variant="secondary">
                    {getTemplateIcon(template.type)}
                    <span className="ml-1 capitalize">{template.type}</span>
                  </Badge>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{template.name}</p>
                    <p className="text-sm text-muted-foreground truncate">
                      {template.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {template.is_system && (
                      <Badge variant="outline" className="text-xs">System</Badge>
                    )}
                    {template.is_favorite && (
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    )}
                    <Button size="sm" onClick={() => handleApplyTemplate(template)}>
                      Apply
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
