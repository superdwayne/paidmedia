# Banner Creation Application Enhancement Plan

## Overview

Enhance the existing Next.js banner creation app with:
1. **HTML5 Banner Generation** - GSAP animations with professional timeline control
2. **Workspace-Based Multi-Brand Management** - Each brand as a separate workspace
3. **Template Library** - Industry, layout, and animation preset templates

**Tech Stack**: Next.js 16, React 19, TypeScript, Supabase, Zustand, GSAP

---

## Phase 1: Database Schema & Types (Week 1)

### New Database Tables

```sql
-- Workspaces (brand wrapper with workspace metadata)
CREATE TABLE workspaces (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand_id UUID REFERENCES brands(id) ON DELETE CASCADE UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  icon_emoji TEXT DEFAULT '🏢',
  theme_color TEXT DEFAULT '#6366f1',
  is_default BOOLEAN DEFAULT FALSE,
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- HTML5 Banners
CREATE TABLE html5_banners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand_id UUID REFERENCES brands(id) ON DELETE CASCADE,
  size VARCHAR(20) NOT NULL,
  layers JSONB NOT NULL,
  animation_config JSONB NOT NULL,
  export_settings JSONB NOT NULL,
  html_content TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Templates (user-saved)
CREATE TABLE user_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brand_id UUID REFERENCES brands(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  template_type TEXT NOT NULL CHECK (template_type IN ('industry', 'layout', 'animation', 'composite')),
  template_data JSONB NOT NULL,
  thumbnail_url TEXT,
  is_favorite BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### New TypeScript Types

**File**: `src/lib/types.ts` (extend existing)

```typescript
// Workspace types
interface Workspace {
  id: string;
  brand_id: string;
  slug: string;
  display_name: string;
  icon_emoji: string;
  theme_color: string;
  is_default: boolean;
  settings: WorkspaceSettings;
}

interface WorkspaceSettings {
  default_ai_provider?: 'gpt-5' | 'gemini-pro';
  auto_save_banners?: boolean;
  notifications?: { on_generation?: boolean };
  layout_preferences?: { sidebar_collapsed?: boolean };
}

// HTML5 Banner types
interface HTML5BannerConfig {
  id: string;
  brand_id: string;
  size: string;
  layers: HTML5Layer[];
  animation: AnimationConfig;
  exportSettings: ExportSettings;
}

interface HTML5Layer {
  id: string;
  type: 'background' | 'image' | 'text' | 'shape' | 'cta';
  name: string;
  position: {
    x: number | string;
    y: number | string;
    width: number | string;
    height: number | string;
    zIndex: number;
  };
  content: LayerContent;
  style: LayerStyle;
  animationId?: string;
}

type LayerContent =
  | { type: 'text'; value: string }
  | { type: 'image'; src: string; alt: string }
  | { type: 'shape'; shape: 'rectangle' | 'circle' | 'rounded-rect' }
  | { type: 'gradient'; colors: string[]; direction: number };

interface LayerStyle {
  backgroundColor?: string;
  backgroundImage?: string;
  color?: string;
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: string;
  textAlign?: 'left' | 'center' | 'right';
  borderRadius?: string;
  boxShadow?: string;
  opacity?: number;
  transform?: string;
}

interface AnimationConfig {
  totalDuration: number;
  loop: boolean;
  loopDelay: number;
  timeline: AnimationTimelineEntry[];
  defaultEase: string;
}

interface AnimationTimelineEntry {
  id: string;
  targetLayerId: string;
  startTime: number | '<';
  duration: number;
  delay?: number;
  from?: GSAPProperties;
  to: GSAPProperties;
  ease?: string;
  stagger?: number;
}

interface GSAPProperties {
  x?: number | string;
  y?: number | string;
  scale?: number;
  scaleX?: number;
  scaleY?: number;
  rotation?: number;
  opacity?: number;
  backgroundColor?: string;
  color?: string;
  fontSize?: string;
  borderRadius?: string;
  boxShadow?: string;
  transformOrigin?: string;
  clipPath?: string;
}

interface ExportSettings {
  format: 'single-html' | 'zip-package';
  includeClickTag: boolean;
  clickTagUrl?: string;
  adPlatform?: 'google-ads' | 'meta' | 'generic';
  compressionLevel: 'none' | 'minified' | 'compressed';
}

// Template types
type IndustryType =
  | 'ecommerce'
  | 'saas'
  | 'real-estate'
  | 'healthcare'
  | 'finance'
  | 'education'
  | 'travel'
  | 'food-beverage'
  | 'automotive'
  | 'fitness'
  | 'technology'
  | 'fashion'
  | 'entertainment';

interface BaseTemplate {
  id: string;
  name: string;
  description: string;
  thumbnail_url: string;
  category: TemplateCategory;
  tags: string[];
  is_system: boolean;
  created_at: string;
  updated_at: string;
  brand_id?: string;
}

interface IndustryTemplate extends BaseTemplate {
  type: 'industry';
  industry: IndustryType;
  prompt_context: {
    visual_style: string;
    imagery_suggestions: string[];
    tone_modifiers: string[];
    avoid_elements: string[];
  };
  copy_patterns: {
    headline_templates: string[];
    subhead_templates: string[];
    cta_templates: string[];
  };
  recommended_layouts: string[];
  suggested_colors: {
    primary_hue_range: [number, number];
    saturation_range: [number, number];
    preferred_contrast: 'high' | 'medium' | 'subtle';
  };
}

type LayoutType =
  | 'hero-cta'
  | 'product-showcase'
  | 'testimonial'
  | 'comparison'
  | 'feature-highlight'
  | 'countdown-offer'
  | 'social-proof'
  | 'minimalist'
  | 'split-screen'
  | 'full-bleed-image';

interface LayoutZone {
  id: string;
  element_type: 'logo' | 'headline' | 'subhead' | 'cta' | 'image' | 'badge' | 'price' | 'testimonial';
  position: {
    anchor: string;
    offset_x_percent: number;
    offset_y_percent: number;
  };
  size: {
    width_percent: number;
    height_percent?: number;
    max_width_px?: number;
    min_width_px?: number;
  };
  constraints: {
    max_characters?: number;
    max_lines?: number;
    font_size_range?: [number, number];
    required: boolean;
  };
  z_index: number;
}

interface LayoutTemplate extends BaseTemplate {
  type: 'layout';
  layout_type: LayoutType;
  compatible_sizes: string[];
  aspect_ratio_range: [number, number];
  zones: LayoutZone[];
  structure: {
    grid_columns: number;
    grid_rows: number;
    safe_margin_percent: number;
    background_type: 'solid' | 'gradient' | 'image' | 'pattern';
  };
  layout_prompt: string;
  guidelines: string[];
}

type AnimationType =
  | 'fade-sequence'
  | 'slide-in'
  | 'bounce'
  | 'parallax'
  | 'morphing'
  | 'kinetic-typography'
  | 'reveal-wipe'
  | 'zoom-pulse'
  | 'stagger-cascade'
  | 'elastic-bounce';

interface AnimationKeyframe {
  offset: number;
  properties: Partial<GSAPProperties>;
  ease?: string;
}

interface ElementAnimation {
  target_zone: string;
  delay: number;
  duration: number;
  keyframes: AnimationKeyframe[];
  repeat?: number;
  yoyo?: boolean;
}

interface AnimationPreset extends BaseTemplate {
  type: 'animation';
  animation_type: AnimationType;
  total_duration: number;
  element_animations: ElementAnimation[];
  timeline_config: {
    repeat: number;
    repeat_delay: number;
    paused: boolean;
  };
  gsap_config: {
    defaults: {
      ease: string;
      duration: number;
    };
  };
  compatible_layouts: string[];
  preview: {
    loop_preview: boolean;
    preview_speed: number;
  };
}

interface TemplateCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  parent_id?: string;
}
```

**Critical Files**:
- `/src/lib/types.ts` - Add new interfaces
- `/supabase/schema.sql` - Add new tables

---

## Phase 2: Workspace Architecture (Week 2)

### URL Structure

```
/workspaces                          -> Workspace list/create
/workspace/[slug]                    -> Workspace dashboard
/workspace/[slug]/brand-config       -> Brand configuration
/workspace/[slug]/generator          -> Banner generator
/workspace/[slug]/banners            -> Banner gallery
/workspace/[slug]/templates          -> Template library
/all/banners                         -> Cross-workspace view
```

### File Structure Changes

```
src/app/
├── (global)/
│   ├── layout.tsx                   # Global layout without workspace sidebar
│   ├── workspaces/
│   │   └── page.tsx                 # Workspace list/create
│   ├── all/
│   │   └── banners/
│   │       └── page.tsx             # Cross-workspace banners
│   └── settings/
│       └── page.tsx                 # Global settings
├── workspace/
│   └── [slug]/
│       ├── layout.tsx               # Workspace-scoped layout
│       ├── page.tsx                 # Workspace dashboard
│       ├── brand-config/
│       │   └── page.tsx
│       ├── generator/
│       │   └── page.tsx
│       ├── banners/
│       │   └── page.tsx
│       ├── templates/
│       │   └── page.tsx
│       ├── customers/
│       │   └── page.tsx
│       ├── api-keys/
│       │   └── page.tsx
│       └── settings/
│           └── page.tsx
├── layout.tsx                       # Root layout (providers only)
└── page.tsx                         # Redirect to default workspace
```

### State Management Updates

**File**: `src/lib/store.ts`

Add new stores:

```typescript
// Workspace Store
interface WorkspaceState {
  currentWorkspace: Workspace | null;
  workspaces: Workspace[];
  isLoadingWorkspaces: boolean;

  setCurrentWorkspace: (workspace: Workspace | null) => void;
  setWorkspaces: (workspaces: Workspace[]) => void;
  loadWorkspaces: () => Promise<void>;
  createWorkspace: (name: string) => Promise<Workspace>;
  deleteWorkspace: (id: string) => Promise<void>;
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  currentWorkspace: null,
  workspaces: [],
  isLoadingWorkspaces: false,
  // ... actions
}));

// Extend Generator Store
interface GeneratorState {
  selectedSizes: string[];
  generatedBanners: Array<{ size: string; imageUrl: string; prompt: string }>;
  isGenerating: boolean;

  // NEW: HTML5 state
  bannerMode: 'image' | 'html5';
  html5Configs: Map<string, HTML5BannerConfig>;
  selectedPreset: string | null;
  customAnimationPrompt: string;
  previewHtml: string | null;
  isPreviewPlaying: boolean;
  isExporting: boolean;

  setBannerMode: (mode: 'image' | 'html5') => void;
  setHTML5Config: (size: string, config: HTML5BannerConfig) => void;
  setSelectedPreset: (presetId: string | null) => void;
  // ... other actions
}
```

**New Components**:
- `src/components/workspace/WorkspaceSwitcher.tsx` - Dropdown switcher
- `src/components/workspace/WorkspaceDialog.tsx` - Create/edit workspace
- `src/components/layout/WorkspaceSidebar.tsx` - Updated navigation

**Critical Files**:
- `/src/lib/store.ts` - Restructure stores
- `/src/app/layout.tsx` - Refactor for workspace/global separation
- `/src/components/layout/Sidebar.tsx` - Add workspace switcher

---

## Phase 3: HTML5 Banner System (Weeks 3-4)

### Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend (React)                          │
├─────────────────────────────────────────────────────────────────┤
│  Generator Page                                                  │
│  ├── Banner Type Toggle (Image | HTML5)                         │
│  ├── HTML5 Settings Panel                                        │
│  │   ├── Animation Preset Selector                              │
│  │   ├── Duration/Timing Controls                                │
│  │   └── Custom Animation Toggle                                 │
│  ├── HTML5 Preview Component (iframe sandbox)                   │
│  └── Export Options (Single HTML / ZIP)                         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     API Routes (Next.js)                         │
├─────────────────────────────────────────────────────────────────┤
│  /api/generate-html5-banner                                      │
│  ├── Generates GSAP animation config via AI                     │
│  ├── Builds HTML template with inline CSS/JS                    │
│  └── Returns complete HTML5 banner                              │
│                                                                  │
│  /api/export-html5-banners                                       │
│  ├── Packages multiple banners                                   │
│  └── Returns ZIP or single HTML files                           │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    HTML5 Template Engine                         │
├─────────────────────────────────────────────────────────────────┤
│  lib/html5/template-builder.ts                                   │
│  ├── buildHTML5Banner() - Generates complete HTML file          │
│  ├── inlineGSAP() - Bundles GSAP library                        │
│  ├── generateCSS() - Creates inline styles from brand config    │
│  └── generateAnimationScript() - Converts config to GSAP code   │
└─────────────────────────────────────────────────────────────────┘
```

### New Files

```
src/lib/html5/
├── template-builder.ts       # Generates complete HTML file
├── animation-presets.ts      # Pre-defined GSAP animations
├── gsap-bundler.ts           # Inlines GSAP library
├── layer-generator.ts        # Layer HTML/CSS generation
├── export-packager.ts        # ZIP export with JSZip
├── validators.ts             # Zod schemas for config validation

src/components/generator/
├── HTML5Settings.tsx         # Animation preset selector, duration controls
├── HTML5Preview.tsx          # Iframe preview with play/pause/restart
├── AnimationPresetSelector.tsx
├── LayerEditor.tsx           # Visual layer management
├── TimelineEditor.tsx        # Animation timeline UI
├── ExportDialog.tsx          # Export options modal
```

### API Routes

**New**: `/api/generate-html5-banner/route.ts`

```typescript
export async function POST(request: NextRequest) {
  const {
    provider,
    sizes,
    brandConfig,
    headline,
    subhead,
    animationPresetId,
    customAnimationPrompt,
    layers,
    exportSettings,
  } = await request.json();

  // Validate inputs
  // Generate or load animation config
  // Build HTML5 banner for each size
  // Return array of { size, htmlContent, prompt }
}
```

**New**: `/api/export-html5-banners/route.ts`

```typescript
export async function POST(request: NextRequest) {
  const { banners, exportFormat, brandConfig } = await request.json();

  if (exportFormat === 'single-html') {
    // Return array of HTML strings
  }

  if (exportFormat === 'zip-package') {
    // Create ZIP with JSZip
    // Include manifest for Google Ads if needed
    // Return ZIP buffer
  }
}
```

### AI Animation Generation

The AI generates a declarative JSON animation config that gets validated and converted to GSAP:

```typescript
// AI prompt for animation generation
const systemPrompt = `You are an expert HTML5 banner animation designer specializing in GSAP.
Create professional, smooth animations for digital advertising.
Return ONLY valid JSON matching the specified schema.`;

// AI returns:
{
  "totalDuration": 10,
  "loop": true,
  "loopDelay": 3,
  "defaultEase": "power2.out",
  "timeline": [
    {
      "id": "anim-1",
      "targetLayerId": "headline",
      "startTime": 0.5,
      "duration": 0.8,
      "from": { "opacity": 0, "y": 20 },
      "to": { "opacity": 1, "y": 0 },
      "ease": "power2.out"
    }
  ]
}
```

### GSAP Features Included

**Core (Required)**:
- `gsap.to()`, `gsap.from()`, `gsap.fromTo()`
- `gsap.timeline()`
- Basic transforms: x, y, scale, rotation, opacity
- CSS properties: backgroundColor, color, etc.

**Easing (Essential for Ads)**:
- `power1`, `power2`, `power3`, `power4` (in/out/inOut)
- `back` (slight overshoot for playful brands)
- `elastic` (bouncy effects, use sparingly)
- `expo` (dramatic entrances)

**Timeline Features**:
- `repeat: -1` for looping
- `repeatDelay` for pause between loops
- Relative positioning (`<`, `+=`, `-=`)
- `stagger` for animating multiple elements

**NOT Including** (Not Needed for Ads):
- ScrollTrigger (no scrolling in ads)
- MotionPath (too complex for typical ads)
- SplitText (can handle text differently)

### HTML5 Template Builder

```typescript
// src/lib/html5/template-builder.ts

export async function buildHTML5Banner(
  config: HTML5BannerConfig,
  brandConfig: BrandConfig
): Promise<string> {
  const { size, layers, animation, exportSettings } = config;
  const [width, height] = size.split('x').map(Number);

  // Fetch and inline GSAP
  const gsapScript = await fetchAndInlineGSAP();

  // Generate CSS from brand config
  const css = generateBannerCSS(layers, brandConfig, width, height);

  // Generate layer HTML
  const layersHTML = generateLayersHTML(layers);

  // Generate animation script
  const animationScript = generateAnimationScript(animation, layers);

  // Build click tag
  const clickTagScript = exportSettings.includeClickTag
    ? generateClickTagScript(exportSettings.adPlatform, exportSettings.clickTagUrl)
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="ad.size" content="width=${width},height=${height}">
  <title>HTML5 Banner ${size}</title>
  <style>${css}</style>
</head>
<body>
  <div id="banner" class="banner-container">
    ${layersHTML}
  </div>
  <script>${gsapScript}</script>
  <script>${clickTagScript}${animationScript}</script>
</body>
</html>`;
}
```

**Critical Files**:
- `/src/app/generator/page.tsx` - Add banner type toggle, HTML5 components
- `/src/lib/constants.ts` - Add ANIMATION_PRESETS

---

## Phase 4: Template Library (Weeks 5-6)

### Template Categories

| Type | Examples | Purpose |
|------|----------|---------|
| Industry | E-commerce, SaaS, Healthcare | AI prompt modifiers, visual style guidance |
| Layout | Hero+CTA, Product Showcase, Testimonial | Zone positions, element placement |
| Animation | Fade Sequence, Slide In, Bounce | GSAP timeline presets |

### System Templates Storage

```
src/lib/templates/
├── index.ts                    # Main exports
├── schema.ts                   # Validation schemas
├── loader.ts                   # Template loading utilities
├── templateService.ts          # Template application logic
│
├── system/
│   ├── industry/
│   │   ├── ecommerce.ts
│   │   ├── saas.ts
│   │   ├── real-estate.ts
│   │   ├── healthcare.ts
│   │   ├── finance.ts
│   │   ├── education.ts
│   │   ├── travel.ts
│   │   ├── food-beverage.ts
│   │   ├── automotive.ts
│   │   ├── fitness.ts
│   │   └── index.ts
│   │
│   ├── layouts/
│   │   ├── hero-cta.ts
│   │   ├── product-showcase.ts
│   │   ├── testimonial.ts
│   │   ├── comparison.ts
│   │   ├── feature-highlight.ts
│   │   ├── countdown-offer.ts
│   │   ├── minimalist.ts
│   │   ├── split-screen.ts
│   │   └── index.ts
│   │
│   └── animations/
│       ├── fade-sequence.ts
│       ├── slide-in-left.ts
│       ├── slide-in-right.ts
│       ├── bounce-attention.ts
│       ├── scale-reveal.ts
│       ├── kinetic-typography.ts
│       ├── parallax-layers.ts
│       ├── stagger-cascade.ts
│       └── index.ts
```

### UI Components

```
src/components/templates/
├── TemplateLibrary.tsx       # Main browser modal/page
├── TemplatePicker.tsx        # Inline picker for generator
├── TemplateCard.tsx          # Grid item with preview
├── TemplatePreview.tsx       # Full preview modal
├── TemplateFilters.tsx       # Category/search filters
├── TemplateCustomizer.tsx    # Pre-generation customization
├── AnimationPreview.tsx      # Animated GIF/video preview
├── SaveTemplateDialog.tsx    # Save customized template
```

### Template Service

```typescript
// src/lib/templates/templateService.ts

export class TemplateService {
  // Apply brand config to template
  static applyBrandToTemplate(
    template: IndustryTemplate | LayoutTemplate,
    brandConfig: BrandConfig
  ): AppliedTemplate {
    return {
      ...template,
      applied_colors: this.mapBrandColors(template, brandConfig.colors),
      applied_typography: this.mapBrandTypography(template, brandConfig.typography),
      applied_tone: this.mapBrandTone(template, brandConfig.tone),
    };
  }

  // Generate enhanced prompt from template + brand
  static generateTemplatePrompt(
    template: IndustryTemplate | LayoutTemplate,
    brandConfig: BrandConfig,
    adSize: AdSize,
    userInputs: { headline?: string; subhead?: string }
  ): string {
    const basePrompt = this.buildBasePrompt(brandConfig, adSize);
    const templateEnhancements = this.extractTemplateEnhancements(template);
    const layoutInstructions = this.getLayoutInstructions(template, adSize);

    return `${basePrompt}\n\n${templateEnhancements}\n\n${layoutInstructions}`;
  }

  // Convert animation preset to GSAP timeline config
  static buildGSAPTimeline(
    preset: AnimationPreset,
    elementRefs: Record<string, HTMLElement>
  ): gsap.core.Timeline {
    // Build GSAP timeline from preset
  }
}
```

### Template Application Flow

1. User selects template in generator
2. Template modifies AI prompt with industry context
3. Layout template provides zone positioning hints
4. Animation preset applied to HTML5 output (if selected)
5. Brand colors/typography override template defaults

### Starter Templates

**Industry (10)**:
- E-commerce
- SaaS
- Real Estate
- Healthcare
- Finance
- Education
- Travel
- Food & Beverage
- Automotive
- Fitness

**Layouts (8)**:
- Hero+CTA
- Product Showcase
- Testimonial
- Comparison
- Feature Highlight
- Countdown Offer
- Minimalist
- Split Screen

**Animations (8)**:
- Fade Sequence
- Slide In Left
- Slide In Right
- Bounce Attention
- Scale Reveal
- Kinetic Typography
- Parallax Layers
- Stagger Cascade

**Critical Files**:
- `/src/lib/ai/openai.ts` - Accept template parameter for enhanced prompts
- `/src/lib/ai/gemini.ts` - Same enhancement

---

## Phase 5: Integration & Polish (Week 7)

### Generator Page Updates

Add to `/src/app/generator/page.tsx`:

1. **Template Picker Section** (before Generation Settings)
```tsx
<Card>
  <CardHeader>
    <CardTitle>Start from Template</CardTitle>
    <CardDescription>Choose a template to guide your banner generation</CardDescription>
  </CardHeader>
  <CardContent>
    <TemplatePicker
      selectedTemplate={selectedTemplate}
      onSelectTemplate={setSelectedTemplate}
      targetSizes={selectedSizes}
    />
  </CardContent>
</Card>
```

2. **Banner Type Toggle** (in Generation Settings)
```tsx
<div className="flex gap-2">
  <Button
    variant={bannerMode === 'image' ? 'default' : 'outline'}
    onClick={() => setBannerMode('image')}
  >
    <Image className="mr-2 h-4 w-4" />
    Static Image
  </Button>
  <Button
    variant={bannerMode === 'html5' ? 'default' : 'outline'}
    onClick={() => setBannerMode('html5')}
  >
    <Play className="mr-2 h-4 w-4" />
    HTML5 Animated
  </Button>
</div>
```

3. **HTML5 Settings Panel** (conditional on banner type)
```tsx
{bannerMode === 'html5' && (
  <HTML5Settings
    selectedPreset={selectedPreset}
    onPresetChange={setSelectedPreset}
    duration={animationDuration}
    onDurationChange={setAnimationDuration}
    exportSettings={exportSettings}
    onExportSettingsChange={setExportSettings}
  />
)}
```

4. **Export Button** for HTML5 banners
```tsx
{bannerMode === 'html5' && generatedBanners.length > 0 && (
  <Button onClick={() => setShowExportDialog(true)}>
    <Download className="mr-2 h-4 w-4" />
    Export HTML5 Banners
  </Button>
)}
```

### Dependencies to Add

```json
{
  "dependencies": {
    "jszip": "^3.10.1"
  }
}
```

Note: GSAP fetched from CDN and inlined (not npm dependency)

### Migration for Existing Data

1. Create workspaces for existing brands:
```sql
INSERT INTO workspaces (brand_id, slug, display_name)
SELECT
  id,
  LOWER(REGEXP_REPLACE(name, '[^a-zA-Z0-9]+', '-', 'g')),
  name
FROM brands;
```

2. Set first workspace as default:
```sql
UPDATE workspaces
SET is_default = TRUE
WHERE id = (SELECT id FROM workspaces ORDER BY created_at LIMIT 1);
```

3. Add middleware for route redirects:
```typescript
// src/middleware.ts
export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  const redirectMap: Record<string, string> = {
    '/brand-config': '/workspace/default/brand-config',
    '/generator': '/workspace/default/generator',
    '/customers': '/workspace/default/customers',
    '/api-keys': '/workspace/default/api-keys',
  };

  if (redirectMap[pathname]) {
    const defaultSlug = request.cookies.get('default-workspace')?.value || 'default';
    return NextResponse.redirect(new URL(redirectMap[pathname].replace('default', defaultSlug), request.url));
  }
}
```

---

## Verification Plan

### Manual Testing

1. **Workspaces**
   - Create new workspace
   - Switch between workspaces
   - Verify data isolation (brands, banners, templates)
   - Set default workspace
   - Delete workspace

2. **HTML5 Banners**
   - Generate HTML5 banner with preset animation
   - Generate HTML5 banner with AI-generated animation
   - Preview animation in iframe (play/pause/restart)
   - Export as single HTML file
   - Export as ZIP package
   - Test click tags work on Google Ads
   - Test all 11 ad sizes

3. **Templates**
   - Browse template library by category
   - Search/filter templates
   - Apply industry template, verify prompt changes
   - Apply layout template, verify zone positioning
   - Apply animation preset to HTML5 banner
   - Save custom template
   - Mark template as favorite

### Automated Tests

- Unit tests for template application logic
- Unit tests for GSAP timeline generation
- Unit tests for HTML5 template builder
- E2E tests for workspace switching
- E2E tests for banner generation flow
- E2E tests for export functionality

---

## File Summary

### Files to Modify

| File | Changes |
|------|---------|
| `src/lib/types.ts` | Add Workspace, HTML5, Template types |
| `src/lib/store.ts` | Add workspaceStore, html5State |
| `src/lib/constants.ts` | Add ANIMATION_PRESETS |
| `src/app/generator/page.tsx` | Add template picker, HTML5 toggle |
| `src/lib/ai/openai.ts` | Accept template for enhanced prompts |
| `src/lib/ai/gemini.ts` | Accept template for enhanced prompts |
| `src/components/layout/Sidebar.tsx` | Add workspace switcher |
| `supabase/schema.sql` | Add workspaces, html5_banners, user_templates tables |
| `package.json` | Add jszip dependency |

### New Files to Create

| File | Purpose |
|------|---------|
| `src/app/workspace/[slug]/layout.tsx` | Workspace-scoped layout |
| `src/app/workspace/[slug]/page.tsx` | Workspace dashboard |
| `src/app/workspace/[slug]/brand-config/page.tsx` | Brand config (moved) |
| `src/app/workspace/[slug]/generator/page.tsx` | Generator (moved) |
| `src/app/workspace/[slug]/banners/page.tsx` | Banner gallery |
| `src/app/workspace/[slug]/templates/page.tsx` | Template library |
| `src/app/(global)/workspaces/page.tsx` | Workspace list |
| `src/app/(global)/all/banners/page.tsx` | Cross-workspace banners |
| `src/lib/html5/template-builder.ts` | HTML5 banner generation |
| `src/lib/html5/animation-presets.ts` | GSAP preset definitions |
| `src/lib/html5/gsap-bundler.ts` | GSAP library inlining |
| `src/lib/html5/layer-generator.ts` | Layer HTML/CSS generation |
| `src/lib/html5/export-packager.ts` | ZIP export functionality |
| `src/lib/html5/validators.ts` | Zod validation schemas |
| `src/lib/templates/index.ts` | Template exports |
| `src/lib/templates/loader.ts` | Template loading |
| `src/lib/templates/templateService.ts` | Template application |
| `src/lib/templates/system/industry/*.ts` | Industry templates |
| `src/lib/templates/system/layouts/*.ts` | Layout templates |
| `src/lib/templates/system/animations/*.ts` | Animation presets |
| `src/components/workspace/WorkspaceSwitcher.tsx` | Workspace dropdown |
| `src/components/workspace/WorkspaceDialog.tsx` | Create/edit workspace |
| `src/components/generator/HTML5Settings.tsx` | HTML5 config UI |
| `src/components/generator/HTML5Preview.tsx` | Iframe preview |
| `src/components/generator/AnimationPresetSelector.tsx` | Preset picker |
| `src/components/generator/ExportDialog.tsx` | Export options |
| `src/components/templates/TemplateLibrary.tsx` | Template browser |
| `src/components/templates/TemplatePicker.tsx` | Inline picker |
| `src/components/templates/TemplateCard.tsx` | Template grid item |
| `src/components/templates/TemplatePreview.tsx` | Full preview |
| `src/components/templates/TemplateFilters.tsx` | Filters |
| `src/components/templates/AnimationPreview.tsx` | Animation preview |
| `src/app/api/generate-html5-banner/route.ts` | HTML5 generation API |
| `src/app/api/export-html5-banners/route.ts` | ZIP export API |
| `src/middleware.ts` | Route redirects |
