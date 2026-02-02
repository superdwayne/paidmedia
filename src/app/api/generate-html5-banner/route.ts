import { NextRequest, NextResponse } from 'next/server';
import {
  HTML5Layer,
  AnimationConfig,
  ExportSettings,
  BrandConfig,
  IndustryTemplate,
  LayoutTemplate,
  AnimationPreset,
} from '@/lib/types';
import {
  generateHTML5Banner,
  minifyHTML5Banner,
  validateBannerSize,
} from '@/lib/html5/template-builder';
import {
  applyAnimationPreset,
  getDefaultAnimationConfig,
} from '@/lib/html5/animation-presets';
import {
  createTextLayer,
  createBackgroundLayer,
  createCTALayer,
  createImageLayer,
} from '@/lib/html5/layer-generator';
import { ANIMATION_PRESETS, AnimationPresetKey } from '@/lib/constants';
import { v4 as uuidv4 } from 'uuid';

interface GenerateHTML5BannerRequest {
  sizes: string[];
  brandConfig?: BrandConfig;
  animationPreset?: string;
  layoutTemplate?: string;
  industryTemplate?: string;
  headline?: string;
  subheadline?: string;
  ctaText?: string;
  logoUrl?: string;
  backgroundType?: 'solid' | 'gradient';
  backgroundColor?: string;
  gradientColors?: string[];
  exportSettings?: Partial<ExportSettings>;
}

interface GenerateHTML5BannerResponse {
  banners: Array<{
    size: string;
    html: string;
    layers: HTML5Layer[];
    animation: AnimationConfig;
    sizeKb: number;
  }>;
}

export async function POST(request: NextRequest) {
  try {
    const body: GenerateHTML5BannerRequest = await request.json();

    const {
      sizes,
      brandConfig,
      animationPreset,
      headline = 'Your Headline Here',
      subheadline = 'Supporting text goes here',
      ctaText = 'Learn More',
      logoUrl,
      backgroundType = 'solid',
      backgroundColor = '#ffffff',
      gradientColors = ['#6366f1', '#8b5cf6'],
      exportSettings: customExportSettings,
    } = body;

    if (!sizes || sizes.length === 0) {
      return NextResponse.json(
        { error: 'At least one banner size is required' },
        { status: 400 }
      );
    }

    // Get brand colors if available
    const primaryColor = brandConfig?.colors?.find((c) => c.type === 'primary')?.hex_value || '#2563eb';
    const secondaryColor = brandConfig?.colors?.find((c) => c.type === 'secondary')?.hex_value || '#64748b';
    const accentColor = brandConfig?.colors?.find((c) => c.type === 'accent')?.hex_value || '#f97316';
    const bgColor = brandConfig?.colors?.find((c) => c.type === 'background')?.hex_value || backgroundColor;

    // Get typography if available
    const headingFont = brandConfig?.typography?.find((t) => t.type === 'heading')?.font_family || 'Inter';
    const bodyFont = brandConfig?.typography?.find((t) => t.type === 'body')?.font_family || 'Inter';

    // Default export settings
    const exportSettings: ExportSettings = {
      includeClickTag: true,
      clickTagType: 'google',
      clickTagUrl: '',
      minifyHtml: true,
      minifyJs: true,
      inlineAssets: true,
      ...customExportSettings,
    };

    const banners: GenerateHTML5BannerResponse['banners'] = [];

    for (const size of sizes) {
      const [width, height] = size.split('x').map(Number);

      // Create layers for this size
      const layers: HTML5Layer[] = [];

      // Background layer
      const backgroundLayer = createBackgroundLayer({
        name: 'Background',
        type: backgroundType,
        color: backgroundType === 'solid' ? bgColor : undefined,
        gradient: backgroundType === 'gradient' ? {
          type: 'linear',
          angle: 135,
          colors: [
            { color: gradientColors[0] || primaryColor, position: 0 },
            { color: gradientColors[1] || secondaryColor, position: 100 },
          ],
        } : undefined,
        width,
        height,
      });
      layers.push(backgroundLayer);

      // Calculate positions based on banner size
      const isVertical = height > width;
      const isWide = width / height > 3; // Leaderboard, mobile banner
      const isNarrow = height / width > 2; // Skyscraper

      // Headline layer
      let headlineX = width * 0.05;
      let headlineY = isVertical ? height * 0.15 : height * 0.2;
      let headlineWidth = width * 0.9;
      let headlineFontSize = Math.min(Math.max(width * 0.08, 14), 48);

      if (isWide) {
        headlineX = width * 0.15;
        headlineY = height * 0.25;
        headlineWidth = width * 0.5;
        headlineFontSize = Math.min(height * 0.4, 24);
      }

      if (isNarrow) {
        headlineFontSize = Math.min(width * 0.12, 20);
      }

      const headlineLayer = createTextLayer(headline, {
        name: 'Headline',
        x: headlineX,
        y: headlineY,
        width: headlineWidth,
        height: headlineFontSize * 1.5,
        fontSize: headlineFontSize,
        fontFamily: headingFont,
        fontWeight: '700',
        color: secondaryColor,
        textAlign: isWide ? 'left' : 'center',
        zIndex: 2,
      });
      layers.push(headlineLayer);

      // Subheadline layer (skip for very small banners)
      if (height > 50 && !isWide) {
        const subheadFontSize = Math.max(headlineFontSize * 0.6, 12);
        const subheadY = headlineY + headlineFontSize * 1.8;

        const subheadlineLayer = createTextLayer(subheadline, {
          name: 'Subheadline',
          x: headlineX,
          y: subheadY,
          width: headlineWidth,
          height: subheadFontSize * 2,
          fontSize: subheadFontSize,
          fontFamily: bodyFont,
          fontWeight: '400',
          color: '#64748b',
          textAlign: isNarrow ? 'center' : 'center',
          zIndex: 2,
        });
        layers.push(subheadlineLayer);
      }

      // Logo layer (if provided)
      if (logoUrl) {
        const logoSize = Math.min(width * 0.2, height * 0.15, 80);
        const logoX = isWide ? width * 0.02 : width * 0.05;
        const logoY = isWide ? (height - logoSize) / 2 : height * 0.05;

        const logoLayer = createImageLayer(logoUrl, {
          name: 'Logo',
          x: logoX,
          y: logoY,
          width: logoSize,
          height: logoSize,
          objectFit: 'contain',
          zIndex: 5,
        });
        layers.push(logoLayer);
      }

      // CTA layer
      let ctaX = isWide ? width * 0.75 : (width - 120) / 2;
      let ctaY = isWide ? (height - 36) / 2 : height * 0.75;

      if (isVertical) {
        ctaY = height * 0.8;
      }

      if (isNarrow) {
        ctaX = (width - 100) / 2;
        ctaY = height * 0.85;
      }

      const ctaLayer = createCTALayer(ctaText, {
        name: 'CTA Button',
        x: ctaX,
        y: ctaY,
        fontSize: Math.max(12, Math.min(16, width * 0.05)),
        fontFamily: bodyFont,
        fontWeight: '600',
        textColor: '#ffffff',
        backgroundColor: primaryColor,
        borderRadius: 6,
        zIndex: 10,
      });
      layers.push(ctaLayer);

      // Apply animation preset or use default
      let animation: AnimationConfig;
      if (animationPreset && ANIMATION_PRESETS[animationPreset as AnimationPresetKey]) {
        animation = applyAnimationPreset(animationPreset as AnimationPresetKey, layers);
      } else {
        animation = getDefaultAnimationConfig();
        // Add simple fade-in animations for each layer
        layers.forEach((layer, index) => {
          animation.timeline.push({
            id: uuidv4(),
            targetLayerId: layer.id,
            startTime: index * 0.3,
            duration: 0.6,
            from: { opacity: 0, y: 20 },
            to: { opacity: 1, y: 0 },
            ease: 'power2.out',
          });
        });
      }

      // Generate HTML
      let html = generateHTML5Banner(size, layers, animation, exportSettings, brandConfig);

      if (exportSettings.minifyHtml) {
        html = minifyHTML5Banner(html);
      }

      // Validate size
      const sizeValidation = validateBannerSize(html);

      banners.push({
        size,
        html,
        layers,
        animation,
        sizeKb: sizeValidation.sizeKb,
      });
    }

    return NextResponse.json({ banners });
  } catch (error) {
    console.error('Error generating HTML5 banners:', error);
    return NextResponse.json(
      { error: 'Failed to generate HTML5 banners' },
      { status: 500 }
    );
  }
}
