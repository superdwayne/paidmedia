'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Check, ChevronsUpDown, Plus, Settings, Building2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useWorkspaceStore } from '@/lib/store';
import { WorkspaceWithBrand } from '@/lib/types';
import { getAllWorkspaces } from '@/lib/supabase/queries';
import { WorkspaceDialog } from './WorkspaceDialog';

export function WorkspaceSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const {
    workspaces,
    currentWorkspace,
    setWorkspaces,
    setCurrentWorkspace,
    isLoading,
    setIsLoading,
  } = useWorkspaceStore();

  // Load workspaces on mount
  useEffect(() => {
    async function loadWorkspaces() {
      setIsLoading(true);
      const ws = await getAllWorkspaces();
      setWorkspaces(ws);

      // If we're on a workspace route, set current workspace from URL
      const slugMatch = pathname.match(/\/workspace\/([^/]+)/);
      if (slugMatch) {
        const workspace = ws.find((w) => w.slug === slugMatch[1]);
        if (workspace) {
          setCurrentWorkspace(workspace);
        }
      } else if (!currentWorkspace && ws.length > 0) {
        // Set default workspace if none selected
        const defaultWs = ws.find((w) => w.is_default) || ws[0];
        setCurrentWorkspace(defaultWs);
      }

      setIsLoading(false);
    }

    loadWorkspaces();
  }, [pathname]);

  const handleSelectWorkspace = (workspace: WorkspaceWithBrand) => {
    setCurrentWorkspace(workspace);
    setOpen(false);

    // Navigate to the workspace
    const currentPath = pathname;
    if (currentPath.includes('/workspace/')) {
      // Replace the slug in the current path
      const newPath = currentPath.replace(
        /\/workspace\/[^/]+/,
        `/workspace/${workspace.slug}`
      );
      router.push(newPath);
    } else {
      // Navigate to workspace dashboard
      router.push(`/workspace/${workspace.slug}`);
    }
  };

  const handleCreateWorkspace = () => {
    setOpen(false);
    setDialogOpen(true);
  };

  const handleWorkspaceCreated = (workspace: WorkspaceWithBrand) => {
    setDialogOpen(false);
    handleSelectWorkspace(workspace);
  };

  if (isLoading) {
    return (
      <Button variant="outline" className="w-full justify-between" disabled>
        <span className="flex items-center gap-2">
          <Building2 className="h-4 w-4" />
          Loading...
        </span>
      </Button>
    );
  }

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
          >
            <span className="flex items-center gap-2 truncate">
              {currentWorkspace ? (
                <>
                  <span>{currentWorkspace.icon_emoji}</span>
                  <span className="truncate">{currentWorkspace.display_name}</span>
                </>
              ) : (
                <>
                  <Building2 className="h-4 w-4" />
                  <span>Select workspace...</span>
                </>
              )}
            </span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[240px] p-0" align="start">
          <Command>
            <CommandInput placeholder="Search workspaces..." />
            <CommandList>
              <CommandEmpty>No workspace found.</CommandEmpty>
              <CommandGroup heading="Workspaces">
                {workspaces.map((workspace) => (
                  <CommandItem
                    key={workspace.id}
                    value={workspace.display_name}
                    onSelect={() => handleSelectWorkspace(workspace)}
                    className="cursor-pointer"
                  >
                    <span className="mr-2">{workspace.icon_emoji}</span>
                    <span className="flex-1 truncate">{workspace.display_name}</span>
                    {currentWorkspace?.id === workspace.id && (
                      <Check className="h-4 w-4" />
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
              <CommandSeparator />
              <CommandGroup>
                <CommandItem
                  onSelect={handleCreateWorkspace}
                  className="cursor-pointer"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Create workspace
                </CommandItem>
                <CommandItem
                  onSelect={() => {
                    setOpen(false);
                    router.push('/workspaces');
                  }}
                  className="cursor-pointer"
                >
                  <Settings className="mr-2 h-4 w-4" />
                  Manage workspaces
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      <WorkspaceDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onCreated={handleWorkspaceCreated}
      />
    </>
  );
}
