import { HTML5Layer, AnimationConfig, ExportSettings, BrandConfig } from '../types';
import { generateAllLayersHTML } from './layer-generator';
import { generateGSAPTimeline } from './animation-presets';
import { CLICK_TAG_CONFIGS, ClickTagType } from '../constants';

// GSAP CDN URL - using the minified core version
const GSAP_CDN_URL = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js';

/**
 * Generates the complete HTML5 banner file
 */
export function generateHTML5Banner(
  size: string,
  layers: HTML5Layer[],
  animation: AnimationConfig,
  exportSettings: ExportSettings,
  brandConfig?: BrandConfig
): string {
  const [width, height] = size.split('x').map(Number);

  const layersHtml = generateAllLayersHTML(layers);
  const animationJs = generateGSAPTimeline(animation);
  const clickTagScript = generateClickTagScript(exportSettings);
  const baseStyles = generateBaseStyles(width, height, brandConfig);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=${width}, height=${height}">
  <meta name="ad.size" content="width=${width},height=${height}">
  <title>Banner ${width}x${height}</title>
  <style>
${baseStyles}
  </style>
</head>
<body>
  <div id="banner" class="banner-container" style="width: ${width}px; height: ${height}px;">
${layersHtml}
  </div>

  <!-- GSAP Animation Library -->
  <script src="${GSAP_CDN_URL}"></script>

  <!-- Click Tag Configuration -->
  <script>
${clickTagScript}
  </script>

  <!-- Animation Timeline -->
  <script>
    document.addEventListener('DOMContentLoaded', function() {
      ${animationJs}
    });
  </script>
</body>
</html>`;
}

/**
 * Generates base CSS styles for the banner
 */
function generateBaseStyles(width: number, height: number, brandConfig?: BrandConfig): string {
  // Extract brand fonts if available
  const headingFont = brandConfig?.typography?.find(t => t.type === 'heading')?.font_family || 'Inter';
  const bodyFont = brandConfig?.typography?.find(t => t.type === 'body')?.font_family || 'Inter';

  return `
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      margin: 0;
      padding: 0;
      overflow: hidden;
    }

    .banner-container {
      position: relative;
      width: ${width}px;
      height: ${height}px;
      overflow: hidden;
      cursor: pointer;
      font-family: '${bodyFont}', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    .layer-wrapper {
      position: absolute;
      overflow: hidden;
    }

    .layer {
      width: 100%;
      height: 100%;
    }

    .layer-text {
      display: flex;
      align-items: center;
      word-wrap: break-word;
      overflow-wrap: break-word;
    }

    .layer-image {
      display: block;
    }

    .layer-background {
      width: 100%;
      height: 100%;
    }

    .layer-cta {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      white-space: nowrap;
    }

    .layer-shape {
      width: 100%;
      height: 100%;
    }

    /* Import Google Fonts */
    @import url('https://fonts.googleapis.com/css2?family=${headingFont.replace(/\s+/g, '+')}:wght@400;500;600;700&family=${bodyFont.replace(/\s+/g, '+')}:wght@400;500;600&display=swap');
  `.trim();
}

/**
 * Generates click tag JavaScript based on ad platform
 */
function generateClickTagScript(settings: ExportSettings): string {
  const { includeClickTag, clickTagType, clickTagUrl } = settings;

  if (!includeClickTag) {
    return `
    function handleClick() {
      // No click tag configured
      console.log('Banner clicked');
    }
    `;
  }

  const config = CLICK_TAG_CONFIGS[clickTagType];
  const clickUrl = clickTagUrl || config.script;

  return `
    ${clickUrl}

    function handleClick() {
      ${config.onclick}
    }

    // Add click handler to entire banner
    document.addEventListener('DOMContentLoaded', function() {
      document.getElementById('banner').addEventListener('click', handleClick);
    });
  `;
}

/**
 * Generates a minified version of the HTML5 banner
 */
export function minifyHTML5Banner(html: string): string {
  return html
    // Remove comments
    .replace(/<!--[\s\S]*?-->/g, '')
    // Remove whitespace between tags
    .replace(/>\s+</g, '><')
    // Remove leading/trailing whitespace from lines
    .replace(/^\s+|\s+$/gm, '')
    // Collapse multiple spaces
    .replace(/\s{2,}/g, ' ')
    // Remove newlines
    .replace(/\n/g, '');
}

/**
 * Generates inline CSS version (no external fonts)
 */
export function generateInlineHTML5Banner(
  size: string,
  layers: HTML5Layer[],
  animation: AnimationConfig,
  exportSettings: ExportSettings,
  gsapInline?: string
): string {
  const [width, height] = size.split('x').map(Number);

  const layersHtml = generateAllLayersHTML(layers);
  const animationJs = generateGSAPTimeline(animation);
  const clickTagScript = generateClickTagScript(exportSettings);

  const inlineStyles = `
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { margin: 0; padding: 0; overflow: hidden; }
    .banner-container {
      position: relative;
      width: ${width}px;
      height: ${height}px;
      overflow: hidden;
      cursor: pointer;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    .layer-wrapper { position: absolute; overflow: hidden; }
    .layer { width: 100%; height: 100%; }
    .layer-text { display: flex; align-items: center; word-wrap: break-word; }
    .layer-image { display: block; }
    .layer-background { width: 100%; height: 100%; }
    .layer-cta { display: inline-flex; align-items: center; justify-content: center; text-align: center; white-space: nowrap; }
    .layer-shape { width: 100%; height: 100%; }
  `.trim();

  // If GSAP inline code provided, embed it; otherwise use CDN
  const gsapScript = gsapInline
    ? `<script>${gsapInline}</script>`
    : `<script src="${GSAP_CDN_URL}"></script>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=${width}, height=${height}">
<meta name="ad.size" content="width=${width},height=${height}">
<title>Banner ${width}x${height}</title>
<style>${inlineStyles}</style>
</head>
<body>
<div id="banner" class="banner-container" style="width:${width}px;height:${height}px;">
${layersHtml}
</div>
${gsapScript}
<script>${clickTagScript}
document.addEventListener('DOMContentLoaded',function(){${animationJs}});</script>
</body>
</html>`;
}

/**
 * Validates that the generated HTML meets file size requirements
 */
export function validateBannerSize(
  html: string,
  maxSizeKb: number = 150
): { valid: boolean; sizeKb: number; message: string } {
  const sizeBytes = new Blob([html]).size;
  const sizeKb = sizeBytes / 1024;

  return {
    valid: sizeKb <= maxSizeKb,
    sizeKb: Math.round(sizeKb * 100) / 100,
    message: sizeKb <= maxSizeKb
      ? `Banner size: ${sizeKb.toFixed(2)}KB (within ${maxSizeKb}KB limit)`
      : `Banner size: ${sizeKb.toFixed(2)}KB exceeds ${maxSizeKb}KB limit`,
  };
}

/**
 * Generates preview HTML for the editor (non-exportable)
 */
export function generatePreviewHTML(
  size: string,
  layers: HTML5Layer[],
  animation: AnimationConfig
): string {
  const [width, height] = size.split('x').map(Number);

  const layersHtml = generateAllLayersHTML(layers);
  const animationJs = generateGSAPTimeline(animation);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { margin: 0; padding: 0; overflow: hidden; background: #f0f0f0; }
    .banner-container {
      position: relative;
      width: ${width}px;
      height: ${height}px;
      overflow: hidden;
      background: #ffffff;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    .layer-wrapper { position: absolute; overflow: hidden; }
    .layer { width: 100%; height: 100%; }
    .layer-text { display: flex; align-items: center; word-wrap: break-word; }
    .layer-image { display: block; }
    .layer-background { width: 100%; height: 100%; }
    .layer-cta { display: inline-flex; align-items: center; justify-content: center; text-align: center; white-space: nowrap; }
    .layer-shape { width: 100%; height: 100%; }
  </style>
</head>
<body>
  <div id="banner" class="banner-container">
${layersHtml}
  </div>
  <script src="${GSAP_CDN_URL}"></script>
  <script>
    document.addEventListener('DOMContentLoaded', function() {
      ${animationJs}
    });

    // Listen for postMessage commands from parent window
    window.addEventListener('message', function(event) {
      if (!event.data || !event.data.type) return;
      
      switch (event.data.type) {
        case 'play':
          if (window.tl) window.tl.play();
          break;
        case 'pause':
          if (window.tl) window.tl.pause();
          break;
        case 'restart':
          if (window.tl) window.tl.restart();
          break;
        case 'seek':
          if (window.tl && typeof event.data.time === 'number') {
            window.tl.seek(event.data.time);
          }
          break;
      }
    });
    
    // Notify parent that iframe is ready
    window.parent.postMessage({ type: 'ready' }, '*');
  </script>
</body>
</html>`;
}
