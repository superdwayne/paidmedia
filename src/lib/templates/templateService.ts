import {
  Template,
  IndustryTemplate,
  LayoutTemplate,
  AnimationPreset,
  IndustryType,
  LayoutType,
  AnimationPresetType,
  BrandConfig,
} from '../types';
import {
  INDUSTRY_TEMPLATES,
  BANNER_LAYOUT_TEMPLATES,
  ANIMATION_PRESETS,
  IndustryTemplateKey,
  LayoutTemplateKey,
  AnimationPresetKey,
} from '../constants';
import { v4 as uuidv4 } from 'uuid';

/**
 * Get all system industry templates
 */
export function getIndustryTemplates(): IndustryTemplate[] {
  return Object.entries(INDUSTRY_TEMPLATES).map(([key, template]) => ({
    id: `system-industry-${key}`,
    name: template.name,
    description: template.description,
    type: 'industry' as const,
    industry: key as IndustryType,
    prompt_context: {
      visual_style: template.visual_style,
      imagery_suggestions: [...template.imagery_suggestions],
      tone_modifiers: [...template.tone_modifiers],
      color_recommendations: [...template.color_recommendations],
    },
    copy_patterns: {
      headline_templates: [...template.headline_templates],
      subheadline_templates: [],
      cta_templates: [...template.cta_templates],
    },
    is_system: true,
    is_favorite: false,
    usage_count: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }));
}

/**
 * Get all system layout templates
 */
export function getLayoutTemplates(): LayoutTemplate[] {
  return Object.entries(BANNER_LAYOUT_TEMPLATES).map(([key, template]) => ({
    id: `system-layout-${key}`,
    name: template.name,
    description: template.description,
    type: 'layout' as const,
    layout_type: key as LayoutType,
    zones: template.zones.map((zone) => ({
      ...zone,
      position: {
        x: zone.position.x,
        y: zone.position.y,
        width: zone.position.width,
        height: zone.position.height,
      },
    })),
    compatible_sizes: [...template.compatible_sizes],
    layout_prompt: template.layout_prompt,
    visual_hierarchy: [...template.visual_hierarchy],
    is_system: true,
    is_favorite: false,
    usage_count: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }));
}

/**
 * Get all system animation presets
 */
export function getAnimationPresets(): AnimationPreset[] {
  return Object.entries(ANIMATION_PRESETS).map(([key, preset]) => ({
    id: `system-animation-${key}`,
    name: preset.name,
    description: preset.description,
    type: 'animation' as const,
    animation_type: key as AnimationPresetType,
    total_duration: preset.totalDuration,
    loop: preset.loop,
    loop_delay: preset.loopDelay,
    element_animations: preset.elements.map((el) => ({
      element_type: el.type as 'background' | 'image' | 'text' | 'cta' | 'shape',
      animation_type: 'tween',
      properties: {
        from: el.from as Record<string, number | string>,
        to: el.to as Record<string, number | string>,
        duration: el.duration,
        delay: el.delay,
        ease: (el as { ease?: string }).ease || preset.defaultEase,
      },
    })),
    gsap_config: {
      defaults: {
        ease: preset.defaultEase,
        duration: 0.5,
      },
    },
    is_system: true,
    is_favorite: false,
    usage_count: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }));
}

/**
 * Get all system templates
 */
export function getAllSystemTemplates(): Template[] {
  return [
    ...getIndustryTemplates(),
    ...getLayoutTemplates(),
    ...getAnimationPresets(),
  ];
}

/**
 * Get template by ID
 */
export function getTemplateById(id: string): Template | undefined {
  const allTemplates = getAllSystemTemplates();
  return allTemplates.find((t) => t.id === id);
}

/**
 * Get templates by type
 */
export function getTemplatesByType(type: 'industry' | 'layout' | 'animation'): Template[] {
  switch (type) {
    case 'industry':
      return getIndustryTemplates();
    case 'layout':
      return getLayoutTemplates();
    case 'animation':
      return getAnimationPresets();
    default:
      return [];
  }
}

/**
 * Apply industry template to enhance AI prompt
 */
export function applyIndustryTemplateToPrompt(
  basePrompt: string,
  industryTemplate: IndustryTemplate,
  brandConfig?: BrandConfig
): string {
  const { prompt_context, copy_patterns } = industryTemplate;

  // Build enhanced prompt sections
  const visualStyle = `Visual Style: ${prompt_context.visual_style}`;
  const imageryHints = `Imagery suggestions: ${prompt_context.imagery_suggestions.join(', ')}`;
  const toneHints = `Tone: ${prompt_context.tone_modifiers.join(', ')}`;

  // Add brand-specific context if available
  let brandContext = '';
  if (brandConfig) {
    const primaryColor = brandConfig.colors.find((c) => c.type === 'primary')?.hex_value;
    const brandTone = brandConfig.tone?.style;
    if (primaryColor) {
      brandContext += `Primary brand color: ${primaryColor}. `;
    }
    if (brandTone) {
      brandContext += `Brand tone: ${brandTone}. `;
    }
  }

  return `
${basePrompt}

Industry Context (${industryTemplate.name}):
${visualStyle}
${imageryHints}
${toneHints}
${brandContext}

Recommended headline patterns: ${copy_patterns.headline_templates.slice(0, 2).join(' | ')}
Recommended CTA patterns: ${copy_patterns.cta_templates.slice(0, 3).join(' | ')}
`.trim();
}

/**
 * Apply layout template to get zone positioning hints
 */
export function applyLayoutTemplate(
  layoutTemplate: LayoutTemplate,
  size: string
): { zoneHints: string; isCompatible: boolean } {
  const isCompatible = layoutTemplate.compatible_sizes.includes(size);

  if (!isCompatible) {
    return {
      zoneHints: `Note: ${layoutTemplate.name} layout may not be optimal for ${size}. Consider adjusting element positions.`,
      isCompatible: false,
    };
  }

  const zoneDescriptions = layoutTemplate.zones
    .map((zone) => `${zone.name}: positioned at (${zone.position.x}, ${zone.position.y})`)
    .join('\n');

  return {
    zoneHints: `
Layout: ${layoutTemplate.name}
${layoutTemplate.layout_prompt}

Zone positions:
${zoneDescriptions}

Visual hierarchy: ${layoutTemplate.visual_hierarchy.join(' → ')}
`.trim(),
    isCompatible: true,
  };
}

/**
 * Generate copy suggestions based on industry template
 */
export function generateCopySuggestions(
  industryTemplate: IndustryTemplate,
  context?: { product?: string; offer?: string; brand?: string }
): {
  headlines: string[];
  subheadlines: string[];
  ctas: string[];
} {
  const { copy_patterns } = industryTemplate;

  // Replace placeholders with context values
  const replaceContext = (text: string): string => {
    return text
      .replace('{Product}', context?.product || 'Product')
      .replace('{Offer}', context?.offer || 'Offer')
      .replace('{Brand}', context?.brand || 'Brand')
      .replace('{X}', '20')
      .replace('{Process}', 'Workflow')
      .replace('{Industry}', industryTemplate.name)
      .replace('{Area}', 'Area')
      .replace('{City}', 'City')
      .replace('{Price}', '$X')
      .replace('{Condition}', 'Health')
      .replace('{Service}', 'Service')
      .replace('{Subject}', 'Subject')
      .replace('{Destination}', 'Paradise')
      .replace('{Trip}', 'Trip')
      .replace('{Dish}', 'Dish')
      .replace('{Model}', 'Model');
  };

  return {
    headlines: copy_patterns.headline_templates.map(replaceContext),
    subheadlines: copy_patterns.subheadline_templates?.map(replaceContext) || [],
    ctas: copy_patterns.cta_templates.map(replaceContext),
  };
}

/**
 * Validates if a template is compatible with given banner size
 */
export function isTemplateCompatibleWithSize(
  template: Template,
  size: string
): boolean {
  if (template.type === 'layout') {
    return (template as LayoutTemplate).compatible_sizes.includes(size);
  }
  // Industry and animation templates are compatible with all sizes
  return true;
}

/**
 * Combines multiple templates into a composite configuration
 */
export function combineTemplates(options: {
  industry?: IndustryTemplate;
  layout?: LayoutTemplate;
  animation?: AnimationPreset;
}): {
  promptEnhancements: string;
  layoutZones: LayoutTemplate['zones'] | null;
  animationConfig: AnimationPreset['element_animations'] | null;
} {
  let promptEnhancements = '';
  let layoutZones: LayoutTemplate['zones'] | null = null;
  let animationConfig: AnimationPreset['element_animations'] | null = null;

  if (options.industry) {
    promptEnhancements += `\n${options.industry.prompt_context.visual_style}`;
    promptEnhancements += `\nTone: ${options.industry.prompt_context.tone_modifiers.join(', ')}`;
  }

  if (options.layout) {
    layoutZones = options.layout.zones;
    promptEnhancements += `\nLayout: ${options.layout.layout_prompt}`;
  }

  if (options.animation) {
    animationConfig = options.animation.element_animations;
  }

  return {
    promptEnhancements: promptEnhancements.trim(),
    layoutZones,
    animationConfig,
  };
}

/**
 * Search templates by query
 */
export function searchTemplates(query: string, type?: 'industry' | 'layout' | 'animation'): Template[] {
  const templates = type ? getTemplatesByType(type) : getAllSystemTemplates();
  const queryLower = query.toLowerCase();

  return templates.filter((template) =>
    template.name.toLowerCase().includes(queryLower) ||
    template.description.toLowerCase().includes(queryLower)
  );
}
