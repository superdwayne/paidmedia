import { AnimationConfig, AnimationTimelineEntry, HTML5Layer } from '../types';
import { ANIMATION_PRESETS, AnimationPresetKey } from '../constants';
import { v4 as uuidv4 } from 'uuid';

/**
 * Converts an animation preset to a full AnimationConfig for specific layers
 */
export function applyAnimationPreset(
  presetKey: AnimationPresetKey,
  layers: HTML5Layer[]
): AnimationConfig {
  const preset = ANIMATION_PRESETS[presetKey];

  if (!preset) {
    return getDefaultAnimationConfig();
  }

  const timeline: AnimationTimelineEntry[] = [];

  // Map preset elements to actual layers
  for (const element of preset.elements) {
    // Find matching layer by type
    const matchingLayers = layers.filter((layer) => {
      if (element.type === 'text') {
        // For text, also match by role if specified
        if (element.role === 'headline') {
          return layer.type === 'text' && layer.name.toLowerCase().includes('headline');
        }
        if (element.role === 'subheadline') {
          return layer.type === 'text' &&
            (layer.name.toLowerCase().includes('subhead') || layer.name.toLowerCase().includes('subtitle'));
        }
        return layer.type === 'text';
      }
      return layer.type === element.type;
    });

    // Create animation entry for each matching layer
    for (const layer of matchingLayers) {
      const entry: AnimationTimelineEntry = {
        id: uuidv4(),
        targetLayerId: layer.id,
        startTime: element.delay,
        duration: element.duration,
        from: element.from as Record<string, number | string>,
        to: element.to as Record<string, number | string>,
        ease: (element as { ease?: string }).ease || preset.defaultEase,
      };

      // Add stagger if specified
      if ('stagger' in element && element.stagger) {
        entry.stagger = element.stagger;
      }

      timeline.push(entry);
    }
  }

  return {
    totalDuration: preset.totalDuration,
    loop: preset.loop,
    loopDelay: preset.loopDelay,
    timeline,
    defaultEase: preset.defaultEase,
  };
}

/**
 * Returns a default animation configuration
 */
export function getDefaultAnimationConfig(): AnimationConfig {
  return {
    totalDuration: 10,
    loop: true,
    loopDelay: 2,
    timeline: [],
    defaultEase: 'power2.out',
  };
}

/**
 * Generates GSAP timeline code from AnimationConfig
 */
export function generateGSAPTimeline(config: AnimationConfig): string {
  const { timeline, loop, loopDelay, defaultEase } = config;

  if (timeline.length === 0) {
    return `
      // No animations configured
      gsap.set('.banner-container', { autoAlpha: 1 });
    `;
  }

  const repeatConfig = loop ? `repeat: -1, repeatDelay: ${loopDelay}` : '';

  let code = `
    gsap.registerPlugin();

    const tl = gsap.timeline({
      defaults: { ease: "${defaultEase}" },
      ${repeatConfig}
    });

    // Set initial state
    gsap.set('.banner-container', { autoAlpha: 1 });
  `;

  // Sort timeline entries by start time
  const sortedTimeline = [...timeline].sort((a, b) => a.startTime - b.startTime);

  for (const entry of sortedTimeline) {
    const { targetLayerId, startTime, duration, from, to, ease, stagger } = entry;
    const selector = `#layer-${targetLayerId}`;

    // Build the fromTo animation
    const fromProps = JSON.stringify(from);
    const toProps = {
      ...to,
      duration,
      ease: ease || defaultEase,
      ...(stagger ? { stagger } : {}),
    };
    const toPropsStr = JSON.stringify(toProps);

    code += `
    tl.fromTo('${selector}', ${fromProps}, ${toPropsStr}, ${startTime});`;
  }

  return code;
}

/**
 * Validates animation config against layers
 */
export function validateAnimationConfig(
  config: AnimationConfig,
  layers: HTML5Layer[]
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const layerIds = new Set(layers.map((l) => l.id));

  for (const entry of config.timeline) {
    if (!layerIds.has(entry.targetLayerId)) {
      errors.push(`Animation references non-existent layer: ${entry.targetLayerId}`);
    }

    if (entry.startTime < 0) {
      errors.push(`Animation start time cannot be negative: ${entry.startTime}`);
    }

    if (entry.duration <= 0) {
      errors.push(`Animation duration must be positive: ${entry.duration}`);
    }

    if (entry.startTime + entry.duration > config.totalDuration) {
      errors.push(
        `Animation exceeds total duration: ${entry.startTime + entry.duration} > ${config.totalDuration}`
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Creates a simple fade-in animation for a layer
 */
export function createFadeInAnimation(
  layerId: string,
  startTime: number,
  duration: number = 0.5
): AnimationTimelineEntry {
  return {
    id: uuidv4(),
    targetLayerId: layerId,
    startTime,
    duration,
    from: { opacity: 0 },
    to: { opacity: 1 },
    ease: 'power2.out',
  };
}

/**
 * Creates a slide animation for a layer
 */
export function createSlideAnimation(
  layerId: string,
  startTime: number,
  direction: 'left' | 'right' | 'up' | 'down',
  distance: number = 50,
  duration: number = 0.6
): AnimationTimelineEntry {
  const directionMap = {
    left: { x: -distance },
    right: { x: distance },
    up: { y: -distance },
    down: { y: distance },
  };

  return {
    id: uuidv4(),
    targetLayerId: layerId,
    startTime,
    duration,
    from: { ...directionMap[direction], opacity: 0 },
    to: { x: 0, y: 0, opacity: 1 },
    ease: 'power3.out',
  };
}

/**
 * Creates a scale animation for a layer
 */
export function createScaleAnimation(
  layerId: string,
  startTime: number,
  fromScale: number = 0.8,
  duration: number = 0.5
): AnimationTimelineEntry {
  return {
    id: uuidv4(),
    targetLayerId: layerId,
    startTime,
    duration,
    from: { scale: fromScale, opacity: 0 },
    to: { scale: 1, opacity: 1 },
    ease: 'back.out(1.7)',
  };
}

/**
 * Auto-generates animation timeline for layers based on their order
 */
export function autoGenerateTimeline(
  layers: HTML5Layer[],
  preset: AnimationPresetKey = 'fade-sequence'
): AnimationConfig {
  return applyAnimationPreset(preset, layers);
}
