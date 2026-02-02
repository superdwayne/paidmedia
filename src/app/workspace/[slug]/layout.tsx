'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useWorkspaceStore, useBrandConfigStore } from '@/lib/store';
import { getWorkspaceWithBrand, getBrandColors, getBrandTypography, getBrandTone, getBrandAssets } from '@/lib/supabase/queries';

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const [isLoading, setIsLoading] = useState(true);

  const { currentWorkspace, setCurrentWorkspace, getWorkspaceBySlug } = useWorkspaceStore();
  const {
    setCurrentBrand,
    setColors,
    setTypography,
    setTone,
    setAssets,
    setLogoUrl,
  } = useBrandConfigStore();

  useEffect(() => {
    async function loadWorkspace() {
      setIsLoading(true);

      // Try to get workspace from store first
      let workspace = getWorkspaceBySlug(slug);

      // If not in store, fetch from database
      if (!workspace) {
        const fetchedWorkspace = await getWorkspaceWithBrand(slug);
        if (!fetchedWorkspace) {
          // Workspace not found, redirect to workspaces list
          router.push('/workspaces');
          return;
        }
        workspace = fetchedWorkspace;
      }

      setCurrentWorkspace(workspace);

      // Load brand data
      if (workspace.brand) {
        setCurrentBrand(workspace.brand);

        // Load brand configuration in parallel
        const [colors, typography, tone, assets] = await Promise.all([
          getBrandColors(workspace.brand.id),
          getBrandTypography(workspace.brand.id),
          getBrandTone(workspace.brand.id),
          getBrandAssets(workspace.brand.id),
        ]);

        setColors(colors);
        setTypography(typography);
        setTone(tone);
        setAssets(assets);

        // Find logo URL
        const logoAsset = assets.find((a) => a.asset_type === 'logo');
        if (logoAsset) {
          setLogoUrl(logoAsset.storage_path);
        }
      }

      setIsLoading(false);
    }

    loadWorkspace();
  }, [slug]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return <>{children}</>;
}
