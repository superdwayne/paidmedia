export interface Brand {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface BrandColor {
  id: string;
  brand_id: string;
  name: string;
  hex_value: string;
  type: 'primary' | 'secondary' | 'accent' | 'background';
}

export interface BrandTypography {
  id: string;
  brand_id: string;
  font_family: string;
  font_weight: string;
  type: 'heading' | 'body' | 'accent';
}

export interface BrandAsset {
  id: string;
  brand_id: string;
  asset_type: 'logo' | 'guideline_pdf' | 'imagery';
  storage_path: string;
  metadata: Record<string, unknown>;
}

export interface BrandTone {
  id: string;
  brand_id: string;
  style: string;
  key_phrases: string[];
  cta_examples: string[];
}

export interface GeneratedBanner {
  id: string;
  brand_id: string;
  size: string;
  image_url: string;
  prompt: string;
  ai_provider: 'gpt-5' | 'gemini-pro';
  created_at: string;
}

export interface CustomerProfile {
  id: string;
  brand_id: string;
  segment_name: string;
  demographics: Record<string, unknown>;
  behaviors: Record<string, unknown>;
  preferences: Record<string, unknown>;
  source: 'upload' | 'api';
  created_at: string;
}

export interface ApiKey {
  id: string;
  brand_id: string;
  key_hash: string;
  created_at: string;
  last_used_at: string | null;
}

export interface BrandConfig {
  brand: Brand;
  colors: BrandColor[];
  typography: BrandTypography[];
  assets: BrandAsset[];
  tone: BrandTone | null;
}

export interface ExtractedBrandElements {
  colors: Array<{ name: string; hex_value: string; type: BrandColor['type'] }>;
  typography: Array<{ font_family: string; font_weight: string; type: BrandTypography['type'] }>;
  imagery_style: string;
  tone: {
    style: string;
    key_phrases: string[];
    cta_examples: string[];
  };
}

export type AdSize = {
  name: string;
  width: number;
  height: number;
  category: 'display' | 'social' | 'stories';
  platform?: string;
};

// =====================================================
// WORKSPACE TYPES
// =====================================================

export interface WorkspaceSettings {
  defaultAiProvider?: 'gpt-5' | 'gemini-pro';
  defaultBannerMode?: 'image' | 'html5';
  defaultAnimationPreset?: string;
  customColors?: Record<string, string>;
}

export interface Workspace {
  id: string;
  brand_id: string;
  slug: string;
  display_name: string;
  icon_emoji: string;
  theme_color: string;
  is_default: boolean;
  settings: WorkspaceSettings;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceWithBrand extends Workspace {
  brand: Brand;
}

// =====================================================
// HTML5 BANNER TYPES
// =====================================================

export type LayerType = 'background' | 'image' | 'text' | 'cta' | 'shape';

export interface LayerPosition {
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  rotation?: number;
}

export interface TextContent {
  text: string;
  fontSize: number;
  fontFamily: string;
  fontWeight: string;
  color: string;
  textAlign: 'left' | 'center' | 'right';
  lineHeight?: number;
  letterSpacing?: number;
}

export interface ImageContent {
  src: string;
  alt: string;
  objectFit: 'cover' | 'contain' | 'fill';
}

export interface BackgroundContent {
  type: 'solid' | 'gradient' | 'image';
  color?: string;
  gradient?: {
    type: 'linear' | 'radial';
    angle?: number;
    colors: Array<{ color: string; position: number }>;
  };
  image?: ImageContent;
}

export interface CTAContent {
  text: string;
  fontSize: number;
  fontFamily: string;
  fontWeight: string;
  textColor: string;
  backgroundColor: string;
  borderRadius: number;
  padding: { top: number; right: number; bottom: number; left: number };
  hoverColor?: string;
}

export interface ShapeContent {
  type: 'rectangle' | 'circle' | 'line';
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  borderRadius?: number;
}

export type LayerContent = TextContent | ImageContent | BackgroundContent | CTAContent | ShapeContent;

export interface LayerStyle {
  opacity: number;
  borderRadius?: number;
  boxShadow?: string;
  border?: string;
  filter?: string;
}

export interface HTML5Layer {
  id: string;
  name: string;
  type: LayerType;
  visible: boolean;
  locked: boolean;
  position: LayerPosition;
  content: LayerContent;
  style: LayerStyle;
}

export interface AnimationKeyframe {
  property: string;
  value: number | string;
}

export interface AnimationTimelineEntry {
  id: string;
  targetLayerId: string;
  startTime: number;
  duration: number;
  from: Record<string, number | string>;
  to: Record<string, number | string>;
  ease: string;
  repeat?: number;
  yoyo?: boolean;
  stagger?: number;
}

export interface AnimationConfig {
  totalDuration: number;
  loop: boolean;
  loopDelay: number;
  timeline: AnimationTimelineEntry[];
  defaultEase: string;
}

export interface ExportSettings {
  includeClickTag: boolean;
  clickTagType: 'google' | 'meta' | 'doubleclick' | 'generic';
  clickTagUrl: string;
  minifyHtml: boolean;
  minifyJs: boolean;
  inlineAssets: boolean;
  maxFileSize?: number;
}

export interface HTML5BannerConfig {
  id: string;
  brand_id: string;
  name?: string;
  size: string;
  layers: HTML5Layer[];
  animation: AnimationConfig;
  exportSettings: ExportSettings;
  thumbnail_url?: string;
  html_content?: string;
  created_at: string;
  updated_at: string;
}

// =====================================================
// TEMPLATE TYPES
// =====================================================

export type IndustryType =
  | 'ecommerce'
  | 'saas'
  | 'real-estate'
  | 'healthcare'
  | 'finance'
  | 'education'
  | 'travel'
  | 'food-beverage'
  | 'automotive'
  | 'fitness';

export type LayoutType =
  | 'hero-cta'
  | 'product-showcase'
  | 'testimonial'
  | 'comparison'
  | 'feature-highlight'
  | 'countdown-offer'
  | 'minimalist'
  | 'split-screen';

export type AnimationPresetType =
  | 'fade-sequence'
  | 'slide-in-left'
  | 'slide-in-right'
  | 'bounce-attention'
  | 'scale-reveal'
  | 'kinetic-typography'
  | 'parallax-layers'
  | 'stagger-cascade';

export interface BaseTemplate {
  id: string;
  name: string;
  description: string;
  thumbnail_url?: string;
  is_system: boolean;
  is_favorite: boolean;
  usage_count: number;
  created_at: string;
  updated_at: string;
}

export interface IndustryTemplate extends BaseTemplate {
  type: 'industry';
  industry: IndustryType;
  prompt_context: {
    visual_style: string;
    imagery_suggestions: string[];
    tone_modifiers: string[];
    color_recommendations: string[];
  };
  copy_patterns: {
    headline_templates: string[];
    subheadline_templates: string[];
    cta_templates: string[];
  };
}

export interface LayoutZone {
  id: string;
  name: string;
  type: LayerType;
  position: {
    x: string | number;
    y: string | number;
    width: string | number;
    height: string | number;
  };
  constraints?: {
    minWidth?: number;
    maxWidth?: number;
    minHeight?: number;
    maxHeight?: number;
  };
}

export interface LayoutTemplate extends BaseTemplate {
  type: 'layout';
  layout_type: LayoutType;
  zones: LayoutZone[];
  compatible_sizes: string[];
  layout_prompt: string;
  visual_hierarchy: string[];
}

export interface ElementAnimation {
  element_type: LayerType;
  animation_type: string;
  properties: {
    from: Record<string, number | string>;
    to: Record<string, number | string>;
    duration: number;
    delay: number;
    ease: string;
  };
}

export interface AnimationPreset extends BaseTemplate {
  type: 'animation';
  animation_type: AnimationPresetType;
  total_duration: number;
  loop: boolean;
  loop_delay: number;
  element_animations: ElementAnimation[];
  gsap_config: {
    defaults: {
      ease: string;
      duration: number;
    };
    timeline_settings?: Record<string, unknown>;
  };
}

export interface CompositeTemplate extends BaseTemplate {
  type: 'composite';
  industry_template_id?: string;
  layout_template_id?: string;
  animation_preset_id?: string;
  custom_overrides?: Record<string, unknown>;
}

export type Template = IndustryTemplate | LayoutTemplate | AnimationPreset | CompositeTemplate;

export type TemplateType = 'industry' | 'layout' | 'animation' | 'composite';

export interface UserTemplate {
  id: string;
  brand_id: string;
  name: string;
  description?: string;
  template_type: TemplateType;
  template_data: Template;
  thumbnail_url?: string;
  is_favorite: boolean;
  usage_count: number;
  created_at: string;
  updated_at: string;
}

// =====================================================
// GENERATOR TYPES (Extended)
// =====================================================

export type BannerMode = 'image' | 'html5';

export interface GeneratorSettings {
  bannerMode: BannerMode;
  selectedTemplate?: Template;
  selectedIndustry?: IndustryType;
  selectedLayout?: LayoutType;
  selectedAnimation?: AnimationPresetType;
  customPromptModifiers?: string[];
}

export interface HTML5GenerationRequest {
  sizes: string[];
  brandConfig: BrandConfig;
  animationPreset?: AnimationPreset;
  layoutTemplate?: LayoutTemplate;
  industryTemplate?: IndustryTemplate;
  headline?: string;
  subheadline?: string;
  ctaText?: string;
  logoUrl?: string;
  customLayers?: HTML5Layer[];
}

export interface HTML5GenerationResponse {
  banners: Array<{
    size: string;
    html: string;
    layers: HTML5Layer[];
    animation: AnimationConfig;
    thumbnail?: string;
  }>;
}
