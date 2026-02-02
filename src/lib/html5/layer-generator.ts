import {
  HTML5Layer,
  LayerType,
  TextContent,
  ImageContent,
  BackgroundContent,
  CTAContent,
  ShapeContent,
  LayerPosition,
  LayerStyle,
} from '../types';
import { v4 as uuidv4 } from 'uuid';

/**
 * Generates CSS for a layer's position
 */
export function generatePositionCSS(position: LayerPosition): string {
  const { x, y, width, height, zIndex, rotation } = position;

  let css = `
    position: absolute;
    left: ${x}px;
    top: ${y}px;
    width: ${width}px;
    height: ${height}px;
    z-index: ${zIndex};
  `;

  if (rotation) {
    css += `transform: rotate(${rotation}deg);`;
  }

  return css;
}

/**
 * Generates CSS for layer styles
 */
export function generateStyleCSS(style: LayerStyle): string {
  const { opacity, borderRadius, boxShadow, border, filter } = style;

  let css = `opacity: ${opacity};`;

  if (borderRadius) css += `border-radius: ${borderRadius}px;`;
  if (boxShadow) css += `box-shadow: ${boxShadow};`;
  if (border) css += `border: ${border};`;
  if (filter) css += `filter: ${filter};`;

  return css;
}

/**
 * Generates HTML for a text layer
 */
export function generateTextHTML(content: TextContent, layerId: string): string {
  const {
    text,
    fontSize,
    fontFamily,
    fontWeight,
    color,
    textAlign,
    lineHeight,
    letterSpacing,
  } = content;

  const style = `
    font-size: ${fontSize}px;
    font-family: '${fontFamily}', sans-serif;
    font-weight: ${fontWeight};
    color: ${color};
    text-align: ${textAlign};
    ${lineHeight ? `line-height: ${lineHeight};` : ''}
    ${letterSpacing ? `letter-spacing: ${letterSpacing}px;` : ''}
    margin: 0;
    padding: 0;
  `;

  return `<div id="layer-${layerId}" class="layer layer-text" style="${style.replace(/\n/g, ' ').trim()}">${escapeHtml(text)}</div>`;
}

/**
 * Generates HTML for an image layer
 */
export function generateImageHTML(content: ImageContent, layerId: string): string {
  const { src, alt, objectFit } = content;

  return `<img id="layer-${layerId}" class="layer layer-image" src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" style="width: 100%; height: 100%; object-fit: ${objectFit};" />`;
}

/**
 * Generates HTML for a background layer
 */
export function generateBackgroundHTML(content: BackgroundContent, layerId: string): string {
  const { type, color, gradient, image } = content;

  let style = '';

  switch (type) {
    case 'solid':
      style = `background-color: ${color || '#ffffff'};`;
      break;

    case 'gradient':
      if (gradient) {
        const { type: gradientType, angle, colors } = gradient;
        const colorStops = colors
          .map((c) => `${c.color} ${c.position}%`)
          .join(', ');

        if (gradientType === 'linear') {
          style = `background: linear-gradient(${angle || 0}deg, ${colorStops});`;
        } else {
          style = `background: radial-gradient(circle, ${colorStops});`;
        }
      }
      break;

    case 'image':
      if (image) {
        style = `
          background-image: url('${image.src}');
          background-size: ${image.objectFit};
          background-position: center;
          background-repeat: no-repeat;
        `;
      }
      break;
  }

  return `<div id="layer-${layerId}" class="layer layer-background" style="${style.replace(/\n/g, ' ').trim()}"></div>`;
}

/**
 * Generates HTML for a CTA button layer
 */
export function generateCTAHTML(content: CTAContent, layerId: string): string {
  const {
    text,
    fontSize,
    fontFamily,
    fontWeight,
    textColor,
    backgroundColor,
    borderRadius,
    padding,
    hoverColor,
  } = content;

  const paddingStr = `${padding.top}px ${padding.right}px ${padding.bottom}px ${padding.left}px`;

  const style = `
    display: inline-block;
    font-size: ${fontSize}px;
    font-family: '${fontFamily}', sans-serif;
    font-weight: ${fontWeight};
    color: ${textColor};
    background-color: ${backgroundColor};
    border-radius: ${borderRadius}px;
    padding: ${paddingStr};
    cursor: pointer;
    text-decoration: none;
    border: none;
    transition: background-color 0.2s ease;
  `;

  const hoverStyle = hoverColor
    ? `onmouseover="this.style.backgroundColor='${hoverColor}'" onmouseout="this.style.backgroundColor='${backgroundColor}'"`
    : '';

  return `<button id="layer-${layerId}" class="layer layer-cta" style="${style.replace(/\n/g, ' ').trim()}" ${hoverStyle} onclick="handleClick()">${escapeHtml(text)}</button>`;
}

/**
 * Generates HTML for a shape layer
 */
export function generateShapeHTML(content: ShapeContent, layerId: string): string {
  const { type, fill, stroke, strokeWidth, borderRadius } = content;

  let style = '';

  switch (type) {
    case 'rectangle':
      style = `
        background-color: ${fill || 'transparent'};
        ${stroke ? `border: ${strokeWidth || 1}px solid ${stroke};` : ''}
        ${borderRadius ? `border-radius: ${borderRadius}px;` : ''}
      `;
      break;

    case 'circle':
      style = `
        background-color: ${fill || 'transparent'};
        ${stroke ? `border: ${strokeWidth || 1}px solid ${stroke};` : ''}
        border-radius: 50%;
      `;
      break;

    case 'line':
      style = `
        background-color: ${stroke || '#000000'};
        height: ${strokeWidth || 1}px;
      `;
      break;
  }

  return `<div id="layer-${layerId}" class="layer layer-shape" style="${style.replace(/\n/g, ' ').trim()}"></div>`;
}

/**
 * Generates complete HTML for a layer
 */
export function generateLayerHTML(layer: HTML5Layer): string {
  if (!layer.visible) {
    return '';
  }

  const { id, type, content, position, style } = layer;

  let innerHtml = '';

  switch (type) {
    case 'text':
      innerHtml = generateTextHTML(content as TextContent, id);
      break;
    case 'image':
      innerHtml = generateImageHTML(content as ImageContent, id);
      break;
    case 'background':
      innerHtml = generateBackgroundHTML(content as BackgroundContent, id);
      break;
    case 'cta':
      innerHtml = generateCTAHTML(content as CTAContent, id);
      break;
    case 'shape':
      innerHtml = generateShapeHTML(content as ShapeContent, id);
      break;
    default:
      return '';
  }

  // Wrap with position and style container
  const positionCss = generatePositionCSS(position);
  const styleCss = generateStyleCSS(style);

  return `
    <div class="layer-wrapper" style="${positionCss.replace(/\n/g, ' ').trim()} ${styleCss}">
      ${innerHtml}
    </div>
  `;
}

/**
 * Generates HTML for all layers
 */
export function generateAllLayersHTML(layers: HTML5Layer[]): string {
  // Sort by z-index
  const sortedLayers = [...layers].sort(
    (a, b) => a.position.zIndex - b.position.zIndex
  );

  return sortedLayers.map((layer) => generateLayerHTML(layer)).join('\n');
}

/**
 * Escapes HTML special characters
 */
function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

/**
 * Creates a default text layer
 */
export function createTextLayer(
  text: string,
  options: {
    name?: string;
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    fontSize?: number;
    fontFamily?: string;
    fontWeight?: string;
    color?: string;
    textAlign?: 'left' | 'center' | 'right';
    zIndex?: number;
  } = {}
): HTML5Layer {
  return {
    id: uuidv4(),
    name: options.name || 'Text Layer',
    type: 'text',
    visible: true,
    locked: false,
    position: {
      x: options.x || 0,
      y: options.y || 0,
      width: options.width || 200,
      height: options.height || 50,
      zIndex: options.zIndex || 1,
    },
    content: {
      text,
      fontSize: options.fontSize || 24,
      fontFamily: options.fontFamily || 'Inter',
      fontWeight: options.fontWeight || '600',
      color: options.color || '#000000',
      textAlign: options.textAlign || 'left',
    } as TextContent,
    style: {
      opacity: 1,
    },
  };
}

/**
 * Creates a default image layer
 */
export function createImageLayer(
  src: string,
  options: {
    name?: string;
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    objectFit?: 'cover' | 'contain' | 'fill';
    zIndex?: number;
  } = {}
): HTML5Layer {
  return {
    id: uuidv4(),
    name: options.name || 'Image Layer',
    type: 'image',
    visible: true,
    locked: false,
    position: {
      x: options.x || 0,
      y: options.y || 0,
      width: options.width || 100,
      height: options.height || 100,
      zIndex: options.zIndex || 0,
    },
    content: {
      src,
      alt: 'Banner image',
      objectFit: options.objectFit || 'cover',
    } as ImageContent,
    style: {
      opacity: 1,
    },
  };
}

/**
 * Creates a default background layer
 */
export function createBackgroundLayer(
  options: {
    name?: string;
    type?: 'solid' | 'gradient' | 'image';
    color?: string;
    gradient?: BackgroundContent['gradient'];
    image?: ImageContent;
    width?: number;
    height?: number;
  } = {}
): HTML5Layer {
  return {
    id: uuidv4(),
    name: options.name || 'Background',
    type: 'background',
    visible: true,
    locked: false,
    position: {
      x: 0,
      y: 0,
      width: options.width || 300,
      height: options.height || 250,
      zIndex: 0,
    },
    content: {
      type: options.type || 'solid',
      color: options.color || '#ffffff',
      gradient: options.gradient,
      image: options.image,
    } as BackgroundContent,
    style: {
      opacity: 1,
    },
  };
}

/**
 * Creates a default CTA layer
 */
export function createCTALayer(
  text: string,
  options: {
    name?: string;
    x?: number;
    y?: number;
    fontSize?: number;
    fontFamily?: string;
    fontWeight?: string;
    textColor?: string;
    backgroundColor?: string;
    borderRadius?: number;
    zIndex?: number;
  } = {}
): HTML5Layer {
  return {
    id: uuidv4(),
    name: options.name || 'CTA Button',
    type: 'cta',
    visible: true,
    locked: false,
    position: {
      x: options.x || 0,
      y: options.y || 0,
      width: 120,
      height: 40,
      zIndex: options.zIndex || 10,
    },
    content: {
      text,
      fontSize: options.fontSize || 14,
      fontFamily: options.fontFamily || 'Inter',
      fontWeight: options.fontWeight || '600',
      textColor: options.textColor || '#ffffff',
      backgroundColor: options.backgroundColor || '#2563eb',
      borderRadius: options.borderRadius || 6,
      padding: { top: 10, right: 20, bottom: 10, left: 20 },
    } as CTAContent,
    style: {
      opacity: 1,
    },
  };
}
