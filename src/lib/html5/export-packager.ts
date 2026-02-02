import JSZip from 'jszip';
import { HTML5Layer, AnimationConfig, ExportSettings, BrandConfig } from '../types';
import {
  generateHTML5Banner,
  minifyHTML5Banner,
  generateInlineHTML5Banner,
} from './template-builder';

export interface BannerExportItem {
  size: string;
  layers: HTML5Layer[];
  animation: AnimationConfig;
  name?: string;
}

export interface ExportResult {
  filename: string;
  content: string | Blob;
  type: 'html' | 'zip';
  sizeKb: number;
}

/**
 * Exports a single HTML5 banner as an HTML file
 */
export function exportSingleBanner(
  banner: BannerExportItem,
  exportSettings: ExportSettings,
  brandConfig?: BrandConfig
): ExportResult {
  let html = generateHTML5Banner(
    banner.size,
    banner.layers,
    banner.animation,
    exportSettings,
    brandConfig
  );

  if (exportSettings.minifyHtml) {
    html = minifyHTML5Banner(html);
  }

  const filename = banner.name
    ? `${sanitizeFilename(banner.name)}_${banner.size}.html`
    : `banner_${banner.size}.html`;

  return {
    filename,
    content: html,
    type: 'html',
    sizeKb: new Blob([html]).size / 1024,
  };
}

/**
 * Exports multiple HTML5 banners as a ZIP file
 */
export async function exportBannersAsZip(
  banners: BannerExportItem[],
  exportSettings: ExportSettings,
  brandConfig?: BrandConfig,
  zipName: string = 'html5-banners'
): Promise<ExportResult> {
  const zip = new JSZip();

  // Create a folder for each banner size
  for (const banner of banners) {
    let html = generateHTML5Banner(
      banner.size,
      banner.layers,
      banner.animation,
      exportSettings,
      brandConfig
    );

    if (exportSettings.minifyHtml) {
      html = minifyHTML5Banner(html);
    }

    const folderName = banner.name
      ? `${sanitizeFilename(banner.name)}_${banner.size}`
      : `banner_${banner.size}`;

    // Add main HTML file
    zip.file(`${folderName}/index.html`, html);

    // Add a manifest file with metadata
    const manifest = {
      size: banner.size,
      dimensions: {
        width: parseInt(banner.size.split('x')[0]),
        height: parseInt(banner.size.split('x')[1]),
      },
      clickTag: exportSettings.includeClickTag ? exportSettings.clickTagType : 'none',
      animation: {
        duration: banner.animation.totalDuration,
        loop: banner.animation.loop,
      },
      generatedAt: new Date().toISOString(),
    };
    zip.file(`${folderName}/manifest.json`, JSON.stringify(manifest, null, 2));
  }

  // Add a README file
  const readme = generateReadme(banners, exportSettings);
  zip.file('README.md', readme);

  // Generate the ZIP blob
  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });

  return {
    filename: `${zipName}.zip`,
    content: blob,
    type: 'zip',
    sizeKb: blob.size / 1024,
  };
}

/**
 * Exports banners with assets inlined (no external dependencies except GSAP CDN)
 */
export async function exportBannersInline(
  banners: BannerExportItem[],
  exportSettings: ExportSettings
): Promise<ExportResult> {
  const zip = new JSZip();

  for (const banner of banners) {
    let html = generateInlineHTML5Banner(
      banner.size,
      banner.layers,
      banner.animation,
      exportSettings
    );

    if (exportSettings.minifyHtml) {
      html = minifyHTML5Banner(html);
    }

    const filename = banner.name
      ? `${sanitizeFilename(banner.name)}_${banner.size}.html`
      : `banner_${banner.size}.html`;

    zip.file(filename, html);
  }

  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });

  return {
    filename: 'html5-banners-inline.zip',
    content: blob,
    type: 'zip',
    sizeKb: blob.size / 1024,
  };
}

/**
 * Generates platform-specific export packages
 */
export async function exportForPlatform(
  banners: BannerExportItem[],
  platform: 'google' | 'meta' | 'doubleclick' | 'generic',
  brandConfig?: BrandConfig
): Promise<ExportResult> {
  const exportSettings: ExportSettings = {
    includeClickTag: true,
    clickTagType: platform,
    clickTagUrl: '',
    minifyHtml: true,
    minifyJs: true,
    inlineAssets: platform === 'google', // Google Ads prefers inlined assets
  };

  return exportBannersAsZip(banners, exportSettings, brandConfig, `banners-${platform}`);
}

/**
 * Generates a README file for the export package
 */
function generateReadme(banners: BannerExportItem[], settings: ExportSettings): string {
  const sizeList = banners.map((b) => `- ${b.size}`).join('\n');
  const clickTagInfo = settings.includeClickTag
    ? `Click tags are configured for: ${settings.clickTagType}`
    : 'No click tags configured';

  return `# HTML5 Banner Package

## Included Sizes
${sizeList}

## Click Tag Configuration
${clickTagInfo}

## Usage Instructions

### Google Ads
1. Upload the ZIP file directly to Google Ads
2. The click tag variable \`clickTag\` is pre-configured
3. Ensure total file size is under 150KB per banner

### Meta (Facebook/Instagram)
1. Extract the ZIP and upload individual HTML files
2. Click tags use the \`{{click_url}}\` macro
3. Ensure banners meet Meta's HTML5 ad specs

### DoubleClick / Campaign Manager
1. Upload via Campaign Manager's creative upload
2. Click tags use \`%%CLICK_URL_UNESC%%\` macro
3. Verify tracking pixels are properly configured

## Animation
- All banners use GSAP for animations
- GSAP is loaded from CDN: cdnjs.cloudflare.com
- Animations are configured to loop with a ${banners[0]?.animation?.loopDelay || 2}s delay

## Technical Details
- HTML5 compliant
- No Flash dependencies
- Mobile-responsive within specified dimensions
- Generated: ${new Date().toISOString()}

## Support
For issues or modifications, regenerate using the Banner Generator tool.
`;
}

/**
 * Sanitizes a filename to remove invalid characters
 */
function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Calculates the total size of all banners
 */
export function calculateTotalSize(banners: BannerExportItem[], exportSettings: ExportSettings): {
  totalSizeKb: number;
  bannerSizes: Array<{ size: string; sizeKb: number }>;
} {
  const bannerSizes = banners.map((banner) => {
    let html = generateHTML5Banner(
      banner.size,
      banner.layers,
      banner.animation,
      exportSettings
    );

    if (exportSettings.minifyHtml) {
      html = minifyHTML5Banner(html);
    }

    return {
      size: banner.size,
      sizeKb: new Blob([html]).size / 1024,
    };
  });

  return {
    totalSizeKb: bannerSizes.reduce((sum, b) => sum + b.sizeKb, 0),
    bannerSizes,
  };
}

/**
 * Triggers a browser download for the export result
 */
export function downloadExport(result: ExportResult): void {
  const blob =
    result.content instanceof Blob
      ? result.content
      : new Blob([result.content], { type: 'text/html' });

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = result.filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
