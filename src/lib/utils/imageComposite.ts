/**
 * Resizes a banner image to exact target dimensions using Canvas API
 * Uses cover-fit to fill the entire canvas without distortion
 */
export async function resizeBannerToExactSize(
  imageUrl: string,
  targetWidth: number,
  targetHeight: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      reject(new Error('Could not get canvas context'));
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      // Calculate cover-fit dimensions (fill entire canvas, crop excess)
      const imgRatio = img.width / img.height;
      const targetRatio = targetWidth / targetHeight;
      
      let drawWidth, drawHeight, offsetX, offsetY;
      
      if (imgRatio > targetRatio) {
        // Image is wider than target - fit height, crop width
        drawHeight = targetHeight;
        drawWidth = img.width * (targetHeight / img.height);
        offsetX = (targetWidth - drawWidth) / 2;
        offsetY = 0;
      } else {
        // Image is taller than target - fit width, crop height
        drawWidth = targetWidth;
        drawHeight = img.height * (targetWidth / img.width);
        offsetX = 0;
        offsetY = (targetHeight - drawHeight) / 2;
      }
      
      // Fill with white background first
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetWidth, targetHeight);
      
      // Draw the image with cover-fit
      ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
      
      const result = canvas.toDataURL('image/png');
      resolve(result);
    };
    
    img.onerror = () => {
      reject(new Error('Failed to load image for resizing'));
    };
    
    img.src = imageUrl;
  });
}

/**
 * Composites a logo onto a banner image using Canvas API
 * Places the logo in the bottom-right corner with padding
 */
export async function compositeLogoOnBanner(
  bannerUrl: string,
  logoUrl: string,
  size: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    const [width, height] = size.split('x').map(Number);
    
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      reject(new Error('Could not get canvas context'));
      return;
    }

    const bannerImg = new Image();
    bannerImg.crossOrigin = 'anonymous';
    
    bannerImg.onload = () => {
      // Draw the banner, scaling to fit the target size
      ctx.drawImage(bannerImg, 0, 0, width, height);
      
      const logoImg = new Image();
      logoImg.crossOrigin = 'anonymous';
      
      logoImg.onload = () => {
        // Calculate logo size - max 15% of banner width or height
        const maxLogoWidth = width * 0.15;
        const maxLogoHeight = height * 0.15;
        
        let logoWidth = logoImg.width;
        let logoHeight = logoImg.height;
        
        // Scale down if needed while maintaining aspect ratio
        if (logoWidth > maxLogoWidth) {
          const scale = maxLogoWidth / logoWidth;
          logoWidth *= scale;
          logoHeight *= scale;
        }
        if (logoHeight > maxLogoHeight) {
          const scale = maxLogoHeight / logoHeight;
          logoWidth *= scale;
          logoHeight *= scale;
        }
        
        // Position in bottom-right corner with padding
        const padding = Math.min(width, height) * 0.03;
        const x = width - logoWidth - padding;
        const y = height - logoHeight - padding;
        
        // Draw the logo
        ctx.drawImage(logoImg, x, y, logoWidth, logoHeight);
        
        // Convert to data URL
        const result = canvas.toDataURL('image/png');
        resolve(result);
      };
      
      logoImg.onerror = () => {
        // If logo fails to load, return the original banner
        console.warn('Failed to load logo, returning original banner');
        resolve(bannerUrl);
      };
      
      logoImg.src = logoUrl;
    };
    
    bannerImg.onerror = () => {
      reject(new Error('Failed to load banner image'));
    };
    
    bannerImg.src = bannerUrl;
  });
}
