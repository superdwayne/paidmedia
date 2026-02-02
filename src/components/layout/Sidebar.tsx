'use client';

import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Palette,
  Image,
  Code2,
  Users,
  Settings,
  Key,
  Library,
  Layers,
  Building2,
} from 'lucide-react';
import { WorkspaceSwitcher } from '@/components/workspace/WorkspaceSwitcher';
import { useWorkspaceStore } from '@/lib/store';
import { Separator } from '@/components/ui/separator';

export function Sidebar() {
  const pathname = usePathname();
  const params = useParams();
  const { currentWorkspace } = useWorkspaceStore();

  // Determine if we're in a workspace context
  const workspaceSlug = params.slug as string | undefined;
  const isInWorkspace = !!workspaceSlug || pathname.startsWith('/workspace/');

  // Base path for workspace routes
  const workspaceBase = workspaceSlug
    ? `/workspace/${workspaceSlug}`
    : currentWorkspace
      ? `/workspace/${currentWorkspace.slug}`
      : '';

  // Workspace-specific navigation
  const workspaceNavigation = [
    { name: 'Dashboard', href: `${workspaceBase}`, icon: LayoutDashboard },
    { name: 'Brand Config', href: `${workspaceBase}/brand-config`, icon: Palette },
    { name: 'Generator', href: `${workspaceBase}/generator`, icon: Image },
    { name: 'Banners', href: `${workspaceBase}/banners`, icon: Layers },
    { name: 'Templates', href: `${workspaceBase}/templates`, icon: Library },
    { name: 'Customers', href: `${workspaceBase}/customers`, icon: Users },
  ];

  // Global navigation
  const globalNavigation = [
    { name: 'All Workspaces', href: '/workspaces', icon: Building2 },
    { name: 'All Banners', href: '/all/banners', icon: Layers },
    { name: 'API Keys', href: '/api-keys', icon: Key },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  const isActive = (href: string) => {
    if (href === workspaceBase || href === '/') {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  return (
    <div className="flex h-full w-64 flex-col border-r bg-card">
      {/* Logo */}
      <div className="flex h-16 items-center border-b px-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Image className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-lg font-semibold">BannerAI</span>
        </Link>
      </div>

      {/* Workspace Switcher */}
      <div className="p-4">
        <WorkspaceSwitcher />
      </div>

      <Separator />

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-4 overflow-y-auto">
        {/* Workspace Navigation (if workspace selected) */}
        {currentWorkspace && (
          <>
            <p className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Workspace
            </p>
            {workspaceNavigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive(item.href)
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.name}
              </Link>
            ))}

            <Separator className="my-4" />
          </>
        )}

        {/* Global Navigation */}
        <p className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Global
        </p>
        {globalNavigation.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              isActive(item.href)
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.name}
          </Link>
        ))}
      </nav>

      {/* Footer */}
      {currentWorkspace && (
        <div className="p-4 border-t">
          <div
            className="flex items-center gap-2 px-3 py-2 rounded-lg"
            style={{ backgroundColor: `${currentWorkspace.theme_color}10` }}
          >
            <span className="text-lg">{currentWorkspace.icon_emoji}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {currentWorkspace.display_name}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {currentWorkspace.brand.name}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
