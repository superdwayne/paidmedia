import { NextRequest, NextResponse } from 'next/server';
import JSZip from 'jszip';
import {
  HTML5Layer,
  AnimationConfig,
  ExportSettings,
  BrandConfig,
} from '@/lib/types';
import {
  generateHTML5Banner,
  minifyHTML5Banner,
} from '@/lib/html5/template-builder';
import { CLICK_TAG_CONFIGS } from '@/lib/constants';

interface ExportRequest {
  banners: Array<{
    size: string;
    name?: string;
    layers: HTML5Layer[];
    animation: AnimationConfig;
  }>;
  exportSettings: ExportSettings;
  brandConfig?: BrandConfig;
  exportFormat: 'single' | 'zip';
  platform?: 'google' | 'meta' | 'doubleclick' | 'generic';
}

export async function POST(request: NextRequest) {
  try {
    const body: ExportRequest = await request.json();

    const {
      banners,
      exportSettings,
      brandConfig,
      exportFormat,
      platform,
    } = body;

    if (!banners || banners.length === 0) {
      return NextResponse.json(
        { error: 'At least one banner is required' },
        { status: 400 }
      );
    }

    // Override export settings for specific platform
    const finalExportSettings: ExportSettings = platform
      ? {
          ...exportSettings,
          includeClickTag: true,
          clickTagType: platform,
        }
      : exportSettings;

    if (exportFormat === 'single' && banners.length === 1) {
      // Single HTML file export
      const banner = banners[0];
      let html = generateHTML5Banner(
        banner.size,
        banner.layers,
        banner.animation,
        finalExportSettings,
        brandConfig
      );

      if (finalExportSettings.minifyHtml) {
        html = minifyHTML5Banner(html);
      }

      const filename = banner.name
        ? `${sanitizeFilename(banner.name)}_${banner.size}.html`
        : `banner_${banner.size}.html`;

      return new NextResponse(html, {
        headers: {
          'Content-Type': 'text/html',
          'Content-Disposition': `attachment; filename="${filename}"`,
        },
      });
    }

    // ZIP export for multiple banners
    const zip = new JSZip();

    for (const banner of banners) {
      let html = generateHTML5Banner(
        banner.size,
        banner.layers,
        banner.animation,
        finalExportSettings,
        brandConfig
      );

      if (finalExportSettings.minifyHtml) {
        html = minifyHTML5Banner(html);
      }

      const folderName = banner.name
        ? `${sanitizeFilename(banner.name)}_${banner.size}`
        : `banner_${banner.size}`;

      // Add main HTML file
      zip.file(`${folderName}/index.html`, html);

      // Add manifest
      const manifest = {
        size: banner.size,
        dimensions: {
          width: parseInt(banner.size.split('x')[0]),
          height: parseInt(banner.size.split('x')[1]),
        },
        clickTag: finalExportSettings.includeClickTag
          ? finalExportSettings.clickTagType
          : 'none',
        animation: {
          duration: banner.animation.totalDuration,
          loop: banner.animation.loop,
          loopDelay: banner.animation.loopDelay,
        },
        generatedAt: new Date().toISOString(),
        platform: platform || 'generic',
      };
      zip.file(`${folderName}/manifest.json`, JSON.stringify(manifest, null, 2));
    }

    // Add README
    const readme = generateReadme(banners, finalExportSettings, platform);
    zip.file('README.md', readme);

    // Generate ZIP buffer
    const zipBuffer = await zip.generateAsync({
      type: 'arraybuffer',
      compression: 'DEFLATE',
      compressionOptions: { level: 9 },
    });

    const zipFilename = platform
      ? `html5-banners-${platform}.zip`
      : 'html5-banners.zip';

    return new NextResponse(zipBuffer, {
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${zipFilename}"`,
      },
    });
  } catch (error) {
    console.error('Error exporting HTML5 banners:', error);
    return NextResponse.json(
      { error: 'Failed to export HTML5 banners' },
      { status: 500 }
    );
  }
}

function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function generateReadme(
  banners: ExportRequest['banners'],
  settings: ExportSettings,
  platform?: string
): string {
  const sizeList = banners.map((b) => `- ${b.size}`).join('\n');
  const clickTagInfo = settings.includeClickTag
    ? `Click tags are configured for: ${CLICK_TAG_CONFIGS[settings.clickTagType]?.name || settings.clickTagType}`
    : 'No click tags configured';

  const platformInstructions = getPlatformInstructions(platform || settings.clickTagType);

  return `# HTML5 Banner Package

## Included Sizes
${sizeList}

## Click Tag Configuration
${clickTagInfo}

## Platform-Specific Instructions

${platformInstructions}

## Animation Details
- Duration: ${banners[0]?.animation?.totalDuration || 10} seconds
- Looping: ${banners[0]?.animation?.loop ? 'Yes' : 'No'}
${banners[0]?.animation?.loop ? `- Loop Delay: ${banners[0]?.animation?.loopDelay || 2} seconds` : ''}

## Technical Specifications
- Format: HTML5
- Animation Library: GSAP (loaded from CDN)
- No Flash dependencies
- Mobile compatible

## File Structure
Each banner is in its own folder with:
- \`index.html\` - The banner file
- \`manifest.json\` - Banner metadata

## Testing
1. Open the \`index.html\` file in a browser
2. Click the banner to test the click tag
3. Verify animation plays correctly

## Generated
${new Date().toISOString()}

## Support
For modifications, regenerate using the Banner Generator tool.
`;
}

function getPlatformInstructions(platform: string): string {
  switch (platform) {
    case 'google':
      return `### Google Ads
1. Upload the ZIP file directly to Google Ads
2. The click tag variable \`clickTag\` is pre-configured
3. Ensure total file size is under 150KB per banner
4. Test in Google Ads preview before publishing`;

    case 'meta':
      return `### Meta (Facebook/Instagram)
1. Extract the ZIP and upload individual HTML files
2. Click tags use the \`{{click_url}}\` macro
3. Ensure banners meet Meta's HTML5 ad specifications
4. Maximum file size: 2MB per creative
5. Test in Meta Ads Manager preview`;

    case 'doubleclick':
      return `### DoubleClick / Campaign Manager
1. Upload via Campaign Manager's creative upload
2. Click tags use \`%%CLICK_URL_UNESC%%\` macro
3. Verify tracking pixels are properly configured
4. Enable exits are configured correctly
5. Test in Campaign Manager preview`;

    default:
      return `### Generic
1. Upload to your ad platform
2. Configure click tracking as needed
3. The \`clickTag\` variable can be set to your destination URL
4. Test click functionality before publishing`;
  }
}
