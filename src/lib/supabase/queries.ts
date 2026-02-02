import { supabase } from './client';
import {
  Brand,
  BrandColor,
  BrandTypography,
  BrandAsset,
  BrandTone,
  CustomerProfile,
  GeneratedBanner,
  ApiKey,
  Workspace,
  WorkspaceWithBrand,
  WorkspaceSettings,
  HTML5BannerConfig,
  UserTemplate,
  Template,
} from '../types';

export async function createBrand(name: string): Promise<Brand | null> {
  const { data, error } = await supabase
    .from('brands')
    .insert({ name })
    .select()
    .single();
  
  if (error) {
    console.error('Error creating brand:', error.message, error.code, error.details, error.hint);
    throw new Error(error.message || 'Failed to create brand');
  }
  return data;
}

export async function getBrand(id: string): Promise<Brand | null> {
  const { data, error } = await supabase
    .from('brands')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) {
    console.error('Error fetching brand:', error);
    return null;
  }
  return data;
}

export async function getAllBrands(): Promise<Brand[]> {
  const { data, error } = await supabase
    .from('brands')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching brands:', error);
    return [];
  }
  return data || [];
}

export async function saveBrandColors(brandId: string, colors: Omit<BrandColor, 'id' | 'brand_id'>[]): Promise<BrandColor[]> {
  await supabase.from('brand_colors').delete().eq('brand_id', brandId);
  
  const { data, error } = await supabase
    .from('brand_colors')
    .insert(colors.map(c => ({ ...c, brand_id: brandId })))
    .select();
  
  if (error) {
    console.error('Error saving brand colors:', error);
    return [];
  }
  return data || [];
}

export async function getBrandColors(brandId: string): Promise<BrandColor[]> {
  const { data, error } = await supabase
    .from('brand_colors')
    .select('*')
    .eq('brand_id', brandId);
  
  if (error) {
    console.error('Error fetching brand colors:', error);
    return [];
  }
  return data || [];
}

export async function saveBrandTypography(brandId: string, typography: Omit<BrandTypography, 'id' | 'brand_id'>[]): Promise<BrandTypography[]> {
  await supabase.from('brand_typography').delete().eq('brand_id', brandId);
  
  const { data, error } = await supabase
    .from('brand_typography')
    .insert(typography.map(t => ({ ...t, brand_id: brandId })))
    .select();
  
  if (error) {
    console.error('Error saving brand typography:', error);
    return [];
  }
  return data || [];
}

export async function getBrandTypography(brandId: string): Promise<BrandTypography[]> {
  const { data, error } = await supabase
    .from('brand_typography')
    .select('*')
    .eq('brand_id', brandId);
  
  if (error) {
    console.error('Error fetching brand typography:', error);
    return [];
  }
  return data || [];
}

export async function saveBrandAsset(brandId: string, asset: Omit<BrandAsset, 'id' | 'brand_id'>): Promise<BrandAsset | null> {
  const { data, error } = await supabase
    .from('brand_assets')
    .insert({ ...asset, brand_id: brandId })
    .select()
    .single();
  
  if (error) {
    console.error('Error saving brand asset:', error);
    return null;
  }
  return data;
}

export async function getBrandAssets(brandId: string): Promise<BrandAsset[]> {
  const { data, error } = await supabase
    .from('brand_assets')
    .select('*')
    .eq('brand_id', brandId);
  
  if (error) {
    console.error('Error fetching brand assets:', error);
    return [];
  }
  return data || [];
}

export async function saveBrandTone(brandId: string, tone: Omit<BrandTone, 'id' | 'brand_id'>): Promise<BrandTone | null> {
  await supabase.from('brand_tone').delete().eq('brand_id', brandId);
  
  const { data, error } = await supabase
    .from('brand_tone')
    .insert({ ...tone, brand_id: brandId })
    .select()
    .single();
  
  if (error) {
    console.error('Error saving brand tone:', error);
    return null;
  }
  return data;
}

export async function getBrandTone(brandId: string): Promise<BrandTone | null> {
  const { data, error } = await supabase
    .from('brand_tone')
    .select('*')
    .eq('brand_id', brandId)
    .single();
  
  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching brand tone:', error);
    return null;
  }
  return data;
}

export async function saveGeneratedBanner(banner: Omit<GeneratedBanner, 'id' | 'created_at'>): Promise<GeneratedBanner | null> {
  const { data, error } = await supabase
    .from('generated_banners')
    .insert(banner)
    .select()
    .single();
  
  if (error) {
    console.error('Error saving generated banner:', error);
    return null;
  }
  return data;
}

export async function getGeneratedBanners(brandId: string): Promise<GeneratedBanner[]> {
  const { data, error } = await supabase
    .from('generated_banners')
    .select('*')
    .eq('brand_id', brandId)
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching generated banners:', error);
    return [];
  }
  return data || [];
}

export async function saveCustomerProfile(profile: Omit<CustomerProfile, 'id' | 'created_at'>): Promise<CustomerProfile | null> {
  const { data, error } = await supabase
    .from('customer_profiles')
    .insert(profile)
    .select()
    .single();
  
  if (error) {
    console.error('Error saving customer profile:', error);
    return null;
  }
  return data;
}

export async function getCustomerProfiles(brandId: string): Promise<CustomerProfile[]> {
  const { data, error } = await supabase
    .from('customer_profiles')
    .select('*')
    .eq('brand_id', brandId);
  
  if (error) {
    console.error('Error fetching customer profiles:', error);
    return [];
  }
  return data || [];
}

export async function createApiKey(brandId: string, keyHash: string): Promise<ApiKey | null> {
  const { data, error } = await supabase
    .from('api_keys')
    .insert({ brand_id: brandId, key_hash: keyHash })
    .select()
    .single();
  
  if (error) {
    console.error('Error creating API key:', error);
    return null;
  }
  return data;
}

export async function getApiKeys(brandId: string): Promise<ApiKey[]> {
  const { data, error } = await supabase
    .from('api_keys')
    .select('*')
    .eq('brand_id', brandId);
  
  if (error) {
    console.error('Error fetching API keys:', error);
    return [];
  }
  return data || [];
}

export async function validateApiKey(keyHash: string): Promise<{ valid: boolean; brandId: string | null }> {
  const { data, error } = await supabase
    .from('api_keys')
    .select('brand_id')
    .eq('key_hash', keyHash)
    .single();
  
  if (error || !data) {
    return { valid: false, brandId: null };
  }
  
  await supabase
    .from('api_keys')
    .update({ last_used_at: new Date().toISOString() })
    .eq('key_hash', keyHash);
  
  return { valid: true, brandId: data.brand_id };
}

export async function uploadFile(bucket: string, path: string, file: File): Promise<string | null> {
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, file);

  if (error) {
    console.error('Error uploading file:', error);
    return null;
  }

  const { data: urlData } = supabase.storage
    .from(bucket)
    .getPublicUrl(path);

  return urlData.publicUrl;
}

// =====================================================
// WORKSPACE QUERIES
// =====================================================

/**
 * Generate a URL-friendly slug from a string
 */
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

/**
 * Create a new workspace for a brand
 */
export async function createWorkspace(
  brandId: string,
  displayName: string,
  options?: {
    iconEmoji?: string;
    themeColor?: string;
    isDefault?: boolean;
    settings?: WorkspaceSettings;
  }
): Promise<Workspace | null> {
  const slug = generateSlug(displayName);

  // Check if slug exists and make unique if needed
  const { data: existing } = await supabase
    .from('workspaces')
    .select('slug')
    .eq('slug', slug);

  const finalSlug = existing && existing.length > 0
    ? `${slug}-${Date.now().toString(36)}`
    : slug;

  const { data, error } = await supabase
    .from('workspaces')
    .insert({
      brand_id: brandId,
      slug: finalSlug,
      display_name: displayName,
      icon_emoji: options?.iconEmoji || '🏢',
      theme_color: options?.themeColor || '#6366f1',
      is_default: options?.isDefault || false,
      settings: options?.settings || {},
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating workspace:', {
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint,
    });
    return null;
  }
  return data;
}

/**
 * Get workspace by ID
 */
export async function getWorkspace(id: string): Promise<Workspace | null> {
  const { data, error } = await supabase
    .from('workspaces')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching workspace:', error);
    return null;
  }
  return data;
}

/**
 * Get workspace by slug
 */
export async function getWorkspaceBySlug(slug: string): Promise<Workspace | null> {
  const { data, error } = await supabase
    .from('workspaces')
    .select('*')
    .eq('slug', slug)
    .single();

  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching workspace by slug:', error);
    return null;
  }
  return data;
}

/**
 * Get workspace with brand data
 */
export async function getWorkspaceWithBrand(slug: string): Promise<WorkspaceWithBrand | null> {
  const { data, error } = await supabase
    .from('workspaces')
    .select(`
      *,
      brand:brands(*)
    `)
    .eq('slug', slug)
    .single();

  if (error) {
    console.error('Error fetching workspace with brand:', error);
    return null;
  }

  if (!data || !data.brand) {
    return null;
  }

  return {
    ...data,
    brand: data.brand as Brand,
  };
}

/**
 * Get all workspaces with their brands
 */
export async function getAllWorkspaces(): Promise<WorkspaceWithBrand[]> {
  const { data, error } = await supabase
    .from('workspaces')
    .select(`
      *,
      brand:brands(*)
    `)
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching workspaces - Full error:', error);
    console.error('Error properties:', {
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint,
      name: error.name,
    });
    return [];
  }

  return (data || [])
    .filter((w) => w.brand)
    .map((w) => ({
      ...w,
      brand: w.brand as Brand,
    }));
}

/**
 * Get default workspace
 */
export async function getDefaultWorkspace(): Promise<WorkspaceWithBrand | null> {
  const { data, error } = await supabase
    .from('workspaces')
    .select(`
      *,
      brand:brands(*)
    `)
    .eq('is_default', true)
    .single();

  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching default workspace:', error);
    return null;
  }

  if (!data || !data.brand) {
    return null;
  }

  return {
    ...data,
    brand: data.brand as Brand,
  };
}

/**
 * Update workspace
 */
export async function updateWorkspace(
  id: string,
  updates: Partial<Omit<Workspace, 'id' | 'brand_id' | 'created_at'>>
): Promise<Workspace | null> {
  const { data, error } = await supabase
    .from('workspaces')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating workspace:', error);
    return null;
  }
  return data;
}

/**
 * Set workspace as default (and unset others)
 */
export async function setDefaultWorkspace(id: string): Promise<boolean> {
  // First, unset all other defaults
  await supabase
    .from('workspaces')
    .update({ is_default: false })
    .neq('id', id);

  // Then set this one as default
  const { error } = await supabase
    .from('workspaces')
    .update({ is_default: true })
    .eq('id', id);

  if (error) {
    console.error('Error setting default workspace:', error);
    return false;
  }
  return true;
}

/**
 * Delete workspace
 */
export async function deleteWorkspace(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('workspaces')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting workspace:', error);
    return false;
  }
  return true;
}

/**
 * Create workspace for an existing brand (migration helper)
 */
export async function createWorkspaceForBrand(brand: Brand): Promise<Workspace | null> {
  // Check if workspace already exists for this brand
  const { data: existing } = await supabase
    .from('workspaces')
    .select('*')
    .eq('brand_id', brand.id)
    .single();

  if (existing) {
    return existing;
  }

  return createWorkspace(brand.id, brand.name);
}

// =====================================================
// HTML5 BANNER QUERIES
// =====================================================

/**
 * Save HTML5 banner configuration
 */
export async function saveHTML5Banner(
  banner: Omit<HTML5BannerConfig, 'id' | 'created_at' | 'updated_at'>
): Promise<HTML5BannerConfig | null> {
  const { data, error } = await supabase
    .from('html5_banners')
    .insert({
      brand_id: banner.brand_id,
      name: banner.name,
      size: banner.size,
      layers: banner.layers,
      animation_config: banner.animation,
      export_settings: banner.exportSettings,
      html_content: banner.html_content,
      thumbnail_url: banner.thumbnail_url,
    })
    .select()
    .single();

  if (error) {
    console.error('Error saving HTML5 banner:', error);
    return null;
  }

  return {
    id: data.id,
    brand_id: data.brand_id,
    name: data.name,
    size: data.size,
    layers: data.layers,
    animation: data.animation_config,
    exportSettings: data.export_settings,
    html_content: data.html_content,
    thumbnail_url: data.thumbnail_url,
    created_at: data.created_at,
    updated_at: data.updated_at,
  };
}

/**
 * Get HTML5 banner by ID
 */
export async function getHTML5Banner(id: string): Promise<HTML5BannerConfig | null> {
  const { data, error } = await supabase
    .from('html5_banners')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching HTML5 banner:', error);
    return null;
  }

  return {
    id: data.id,
    brand_id: data.brand_id,
    name: data.name,
    size: data.size,
    layers: data.layers,
    animation: data.animation_config,
    exportSettings: data.export_settings,
    html_content: data.html_content,
    thumbnail_url: data.thumbnail_url,
    created_at: data.created_at,
    updated_at: data.updated_at,
  };
}

/**
 * Get all HTML5 banners for a brand
 */
export async function getHTML5Banners(brandId: string): Promise<HTML5BannerConfig[]> {
  const { data, error } = await supabase
    .from('html5_banners')
    .select('*')
    .eq('brand_id', brandId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching HTML5 banners:', error);
    return [];
  }

  return (data || []).map((d) => ({
    id: d.id,
    brand_id: d.brand_id,
    name: d.name,
    size: d.size,
    layers: d.layers,
    animation: d.animation_config,
    exportSettings: d.export_settings,
    html_content: d.html_content,
    thumbnail_url: d.thumbnail_url,
    created_at: d.created_at,
    updated_at: d.updated_at,
  }));
}

/**
 * Update HTML5 banner
 */
export async function updateHTML5Banner(
  id: string,
  updates: Partial<Omit<HTML5BannerConfig, 'id' | 'brand_id' | 'created_at' | 'updated_at'>>
): Promise<HTML5BannerConfig | null> {
  const dbUpdates: Record<string, unknown> = {};
  if (updates.name !== undefined) dbUpdates.name = updates.name;
  if (updates.size !== undefined) dbUpdates.size = updates.size;
  if (updates.layers !== undefined) dbUpdates.layers = updates.layers;
  if (updates.animation !== undefined) dbUpdates.animation_config = updates.animation;
  if (updates.exportSettings !== undefined) dbUpdates.export_settings = updates.exportSettings;
  if (updates.html_content !== undefined) dbUpdates.html_content = updates.html_content;
  if (updates.thumbnail_url !== undefined) dbUpdates.thumbnail_url = updates.thumbnail_url;

  const { data, error } = await supabase
    .from('html5_banners')
    .update(dbUpdates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating HTML5 banner:', error);
    return null;
  }

  return {
    id: data.id,
    brand_id: data.brand_id,
    name: data.name,
    size: data.size,
    layers: data.layers,
    animation: data.animation_config,
    exportSettings: data.export_settings,
    html_content: data.html_content,
    thumbnail_url: data.thumbnail_url,
    created_at: data.created_at,
    updated_at: data.updated_at,
  };
}

/**
 * Delete HTML5 banner
 */
export async function deleteHTML5Banner(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('html5_banners')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting HTML5 banner:', error);
    return false;
  }
  return true;
}

// =====================================================
// USER TEMPLATE QUERIES
// =====================================================

/**
 * Save user template
 */
export async function saveUserTemplate(
  template: Omit<UserTemplate, 'id' | 'created_at' | 'updated_at'>
): Promise<UserTemplate | null> {
  const { data, error } = await supabase
    .from('user_templates')
    .insert({
      brand_id: template.brand_id,
      name: template.name,
      description: template.description,
      template_type: template.template_type,
      template_data: template.template_data,
      thumbnail_url: template.thumbnail_url,
      is_favorite: template.is_favorite,
      usage_count: template.usage_count,
    })
    .select()
    .single();

  if (error) {
    console.error('Error saving user template:', error);
    return null;
  }

  return {
    id: data.id,
    brand_id: data.brand_id,
    name: data.name,
    description: data.description,
    template_type: data.template_type,
    template_data: data.template_data as Template,
    thumbnail_url: data.thumbnail_url,
    is_favorite: data.is_favorite,
    usage_count: data.usage_count,
    created_at: data.created_at,
    updated_at: data.updated_at,
  };
}

/**
 * Get user templates for a brand
 */
export async function getUserTemplates(brandId: string): Promise<UserTemplate[]> {
  const { data, error } = await supabase
    .from('user_templates')
    .select('*')
    .eq('brand_id', brandId)
    .order('is_favorite', { ascending: false })
    .order('usage_count', { ascending: false });

  if (error) {
    console.error('Error fetching user templates:', error);
    return [];
  }

  return (data || []).map((d) => ({
    id: d.id,
    brand_id: d.brand_id,
    name: d.name,
    description: d.description,
    template_type: d.template_type,
    template_data: d.template_data as Template,
    thumbnail_url: d.thumbnail_url,
    is_favorite: d.is_favorite,
    usage_count: d.usage_count,
    created_at: d.created_at,
    updated_at: d.updated_at,
  }));
}

/**
 * Get user templates by type
 */
export async function getUserTemplatesByType(
  brandId: string,
  templateType: 'industry' | 'layout' | 'animation' | 'composite'
): Promise<UserTemplate[]> {
  const { data, error } = await supabase
    .from('user_templates')
    .select('*')
    .eq('brand_id', brandId)
    .eq('template_type', templateType)
    .order('usage_count', { ascending: false });

  if (error) {
    console.error('Error fetching user templates by type:', error);
    return [];
  }

  return (data || []).map((d) => ({
    id: d.id,
    brand_id: d.brand_id,
    name: d.name,
    description: d.description,
    template_type: d.template_type,
    template_data: d.template_data as Template,
    thumbnail_url: d.thumbnail_url,
    is_favorite: d.is_favorite,
    usage_count: d.usage_count,
    created_at: d.created_at,
    updated_at: d.updated_at,
  }));
}

/**
 * Update user template
 */
export async function updateUserTemplate(
  id: string,
  updates: Partial<Omit<UserTemplate, 'id' | 'brand_id' | 'created_at' | 'updated_at'>>
): Promise<UserTemplate | null> {
  const { data, error } = await supabase
    .from('user_templates')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating user template:', error);
    return null;
  }

  return {
    id: data.id,
    brand_id: data.brand_id,
    name: data.name,
    description: data.description,
    template_type: data.template_type,
    template_data: data.template_data as Template,
    thumbnail_url: data.thumbnail_url,
    is_favorite: data.is_favorite,
    usage_count: data.usage_count,
    created_at: data.created_at,
    updated_at: data.updated_at,
  };
}

/**
 * Toggle template favorite status
 */
export async function toggleTemplateFavorite(id: string): Promise<boolean> {
  // Get current status
  const { data: current, error: fetchError } = await supabase
    .from('user_templates')
    .select('is_favorite')
    .eq('id', id)
    .single();

  if (fetchError) {
    console.error('Error fetching template:', fetchError);
    return false;
  }

  // Toggle
  const { error: updateError } = await supabase
    .from('user_templates')
    .update({ is_favorite: !current.is_favorite })
    .eq('id', id);

  if (updateError) {
    console.error('Error toggling favorite:', updateError);
    return false;
  }

  return true;
}

/**
 * Increment template usage count
 */
export async function incrementTemplateUsage(id: string): Promise<boolean> {
  const { error } = await supabase.rpc('increment_template_usage', { template_id: id });

  // If RPC doesn't exist, do manual update
  if (error) {
    const { data: current } = await supabase
      .from('user_templates')
      .select('usage_count')
      .eq('id', id)
      .single();

    if (current) {
      await supabase
        .from('user_templates')
        .update({ usage_count: (current.usage_count || 0) + 1 })
        .eq('id', id);
    }
  }

  return true;
}

/**
 * Delete user template
 */
export async function deleteUserTemplate(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('user_templates')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting user template:', error);
    return false;
  }
  return true;
}
