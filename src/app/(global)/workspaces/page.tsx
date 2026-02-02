'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Settings,
  Trash2,
  Star,
  MoreVertical,
  Loader2,
  Building2,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useWorkspaceStore } from '@/lib/store';
import { WorkspaceWithBrand } from '@/lib/types';
import {
  getAllWorkspaces,
  deleteWorkspace,
  setDefaultWorkspace,
} from '@/lib/supabase/queries';
import { WorkspaceDialog } from '@/components/workspace/WorkspaceDialog';
import { toast } from 'sonner';

export default function WorkspacesPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingWorkspace, setEditingWorkspace] = useState<WorkspaceWithBrand | null>(null);
  const [deletingWorkspace, setDeletingWorkspace] = useState<WorkspaceWithBrand | null>(null);

  const {
    workspaces,
    setWorkspaces,
    addWorkspace,
    updateWorkspace,
    removeWorkspace,
    setCurrentWorkspace,
  } = useWorkspaceStore();

  useEffect(() => {
    async function loadWorkspaces() {
      setIsLoading(true);
      const ws = await getAllWorkspaces();
      setWorkspaces(ws);
      setIsLoading(false);
    }

    loadWorkspaces();
  }, [setWorkspaces]);

  const handleCreateWorkspace = () => {
    setEditingWorkspace(null);
    setDialogOpen(true);
  };

  const handleEditWorkspace = (workspace: WorkspaceWithBrand) => {
    setEditingWorkspace(workspace);
    setDialogOpen(true);
  };

  const handleDeleteWorkspace = async () => {
    if (!deletingWorkspace) return;

    const success = await deleteWorkspace(deletingWorkspace.id);
    if (success) {
      removeWorkspace(deletingWorkspace.id);
      toast.success('Workspace deleted');
    } else {
      toast.error('Failed to delete workspace');
    }
    setDeletingWorkspace(null);
  };

  const handleSetDefault = async (workspace: WorkspaceWithBrand) => {
    const success = await setDefaultWorkspace(workspace.id);
    if (success) {
      // Update all workspaces in store
      workspaces.forEach((w) => {
        if (w.id === workspace.id) {
          updateWorkspace(w.id, { is_default: true });
        } else if (w.is_default) {
          updateWorkspace(w.id, { is_default: false });
        }
      });
      toast.success(`${workspace.display_name} set as default`);
    } else {
      toast.error('Failed to set default workspace');
    }
  };

  const handleOpenWorkspace = (workspace: WorkspaceWithBrand) => {
    setCurrentWorkspace(workspace);
    router.push(`/workspace/${workspace.slug}`);
  };

  const handleWorkspaceCreated = (workspace: WorkspaceWithBrand) => {
    setDialogOpen(false);
    addWorkspace(workspace);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Workspaces</h1>
          <p className="text-muted-foreground mt-1">
            Manage your brand workspaces
          </p>
        </div>
        <Button onClick={handleCreateWorkspace}>
          <Plus className="mr-2 h-4 w-4" />
          New Workspace
        </Button>
      </div>

      {/* Workspaces Grid */}
      {workspaces.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No workspaces yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first workspace to start generating banners
            </p>
            <Button onClick={handleCreateWorkspace}>
              <Plus className="mr-2 h-4 w-4" />
              Create Workspace
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {workspaces.map((workspace) => (
            <Card
              key={workspace.id}
              className="cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => handleOpenWorkspace(workspace)}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
                    style={{ backgroundColor: `${workspace.theme_color}20` }}
                  >
                    {workspace.icon_emoji}
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditWorkspace(workspace);
                        }}
                      >
                        <Settings className="mr-2 h-4 w-4" />
                        Settings
                      </DropdownMenuItem>
                      {!workspace.is_default && (
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSetDefault(workspace);
                          }}
                        >
                          <Star className="mr-2 h-4 w-4" />
                          Set as Default
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeletingWorkspace(workspace);
                        }}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <CardTitle className="text-lg">{workspace.display_name}</CardTitle>
                <CardDescription>{workspace.brand.name}</CardDescription>
              </CardHeader>
              <CardFooter className="pt-0">
                <div className="flex items-center gap-2">
                  {workspace.is_default && (
                    <Badge variant="secondary">
                      <Star className="h-3 w-3 mr-1 fill-current" />
                      Default
                    </Badge>
                  )}
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <WorkspaceDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        workspace={editingWorkspace || undefined}
        onCreated={handleWorkspaceCreated}
        onUpdated={(updated) => {
          updateWorkspace(updated.id, updated);
          setDialogOpen(false);
        }}
      />

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deletingWorkspace}
        onOpenChange={(open) => !open && setDeletingWorkspace(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Workspace</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deletingWorkspace?.display_name}"?
              This will remove the workspace but keep the associated brand and banners.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteWorkspace}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
