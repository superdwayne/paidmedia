'use client';

import { useEffect, useState } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useBrandConfigStore } from '@/lib/store';
import {
  getAllBrands,
  getBrandColors,
  getBrandTypography,
  getBrandTone,
  getBrandAssets,
} from '@/lib/supabase/queries';
import { Brand } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export function BrandSelector() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingBrand, setIsLoadingBrand] = useState(false);

  const {
    currentBrand,
    setCurrentBrand,
    setColors,
    setTypography,
    setTone,
    setAssets,
    setLogoUrl,
  } = useBrandConfigStore();

  useEffect(() => {
    loadBrands();
  }, []);

  const loadBrands = async () => {
    setIsLoading(true);
    try {
      const data = await getAllBrands();
      setBrands(data);
    } catch (error) {
      console.error('Error loading brands:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBrandSelect = async (brandId: string) => {
    if (brandId === currentBrand?.id) return;

    setIsLoadingBrand(true);
    try {
      const selectedBrand = brands.find((b) => b.id === brandId);
      if (!selectedBrand) return;

      const [colors, typography, tone, assets] = await Promise.all([
        getBrandColors(brandId),
        getBrandTypography(brandId),
        getBrandTone(brandId),
        getBrandAssets(brandId),
      ]);

      setCurrentBrand(selectedBrand);
      setColors(colors);
      setTypography(typography);
      setTone(tone);
      setAssets(assets);

      const logoAsset = assets.find((a) => a.asset_type === 'logo');
      setLogoUrl(logoAsset?.storage_path || null);

      toast.success(`Loaded brand: ${selectedBrand.name}`);
    } catch (error) {
      console.error('Error loading brand data:', error);
      toast.error('Failed to load brand data');
    } finally {
      setIsLoadingBrand(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-9 w-[180px] items-center justify-center">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (brands.length === 0) {
    return null;
  }

  return (
    <Select
      value={currentBrand?.id || ''}
      onValueChange={handleBrandSelect}
      disabled={isLoadingBrand}
    >
      <SelectTrigger className="w-[180px]">
        {isLoadingBrand ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <SelectValue placeholder="Select a brand" />
        )}
      </SelectTrigger>
      <SelectContent>
        {brands.map((brand) => (
          <SelectItem key={brand.id} value={brand.id}>
            {brand.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
