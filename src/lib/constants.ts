import { AdSize } from './types';

export const AD_SIZES: AdSize[] = [
  // Display ads
  { name: 'Medium Rectangle', width: 300, height: 250, category: 'display' },
  { name: 'Large Rectangle', width: 336, height: 280, category: 'display' },
  { name: 'Leaderboard', width: 728, height: 90, category: 'display' },
  { name: 'Half Page', width: 300, height: 600, category: 'display' },
  { name: 'Mobile Banner', width: 320, height: 50, category: 'display' },
  { name: 'Wide Skyscraper', width: 160, height: 600, category: 'display' },
  { name: 'Billboard', width: 970, height: 250, category: 'display' },
  
  // Social ads
  { name: 'Facebook Feed', width: 1200, height: 628, category: 'social', platform: 'Facebook' },
  { name: 'Instagram Square', width: 1080, height: 1080, category: 'social', platform: 'Instagram' },
  { name: 'LinkedIn Feed', width: 1200, height: 675, category: 'social', platform: 'LinkedIn' },
  
  // Stories
  { name: 'Stories', width: 1080, height: 1920, category: 'stories', platform: 'Instagram/Facebook' },
];

/**
 * Banner size analysis for aspect ratio mapping:
 * 
 * | Size | Dimensions | Ratio | Gemini AR | OpenAI Size | Category |
 * |------|------------|-------|-----------|-------------|----------|
 * | Medium Rectangle | 300x250 | 1.20 | 4:3 | 1024x1024 | display |
 * | Large Rectangle | 336x280 | 1.20 | 4:3 | 1024x1024 | display |
 * | Leaderboard | 728x90 | 8.09 | 16:9 | 1536x1024 | display |
 * | Half Page | 300x600 | 0.50 | 3:4 | 1024x1536 | display |
 * | Mobile Banner | 320x50 | 6.40 | 16:9 | 1536x1024 | display |
 * | Wide Skyscraper | 160x600 | 0.27 | 9:16 | 1024x1536 | display |
 * | Billboard | 970x250 | 3.88 | 16:9 | 1536x1024 | display |
 * | Facebook Feed | 1200x628 | 1.91 | 16:9 | 1536x1024 | social |
 * | Instagram Square | 1080x1080 | 1.00 | 1:1 | 1024x1024 | social |
 * | LinkedIn Feed | 1200x675 | 1.78 | 16:9 | 1536x1024 | social |
 * | Stories | 1080x1920 | 0.56 | 9:16 | 1024x1536 | stories |
 */

export const LAYOUT_TEMPLATES: Record<string, {
  size: string;
  name: string;
  zones: {
    logo: { position: string; maxWidth: string; margin: string };
    headline: { position: string; maxChars: number; fontSize: string };
    subhead: { position: string; maxChars: number; fontSize: string };
    cta: { position: string; style: string; margin: string };
    imagery: { position: string; safeZone: string };
  };
  guidelines: string[];
}> = {
  '300x250': {
    size: '300x250',
    name: 'Medium Rectangle',
    zones: {
      logo: { position: 'top-left', maxWidth: '25%', margin: '10px' },
      headline: { position: 'center-top', maxChars: 25, fontSize: '18-24px' },
      subhead: { position: 'center', maxChars: 50, fontSize: '12-14px' },
      cta: { position: 'bottom-center', style: 'button', margin: '15px' },
      imagery: { position: 'background', safeZone: '10px' },
    },
    guidelines: ['Keep text under 20% of image', 'High contrast CTA', 'Logo always visible'],
  },
  '728x90': {
    size: '728x90',
    name: 'Leaderboard',
    zones: {
      logo: { position: 'left', maxWidth: '15%', margin: '10px' },
      headline: { position: 'center-left', maxChars: 40, fontSize: '16-20px' },
      subhead: { position: 'center', maxChars: 60, fontSize: '12-14px' },
      cta: { position: 'right', style: 'button', margin: '15px' },
      imagery: { position: 'background-right', safeZone: '10px' },
    },
    guidelines: ['Horizontal layout', 'CTA on right side', 'Concise messaging'],
  },
  '300x600': {
    size: '300x600',
    name: 'Half Page',
    zones: {
      logo: { position: 'top-center', maxWidth: '40%', margin: '15px' },
      headline: { position: 'upper-center', maxChars: 35, fontSize: '22-28px' },
      subhead: { position: 'center', maxChars: 80, fontSize: '14-16px' },
      cta: { position: 'bottom-center', style: 'button', margin: '20px' },
      imagery: { position: 'background', safeZone: '15px' },
    },
    guidelines: ['Vertical storytelling', 'Strong visual hierarchy', 'Multiple content sections possible'],
  },
  '1200x628': {
    size: '1200x628',
    name: 'Facebook Feed',
    zones: {
      logo: { position: 'top-left', maxWidth: '20%', margin: '20px' },
      headline: { position: 'center', maxChars: 40, fontSize: '28-36px' },
      subhead: { position: 'center-bottom', maxChars: 90, fontSize: '16-20px' },
      cta: { position: 'bottom-right', style: 'button', margin: '25px' },
      imagery: { position: 'background', safeZone: '20px' },
    },
    guidelines: ['Minimal text overlay', 'Bold visuals', 'Clear value proposition'],
  },
  '1080x1080': {
    size: '1080x1080',
    name: 'Instagram Square',
    zones: {
      logo: { position: 'top-center', maxWidth: '30%', margin: '20px' },
      headline: { position: 'center', maxChars: 30, fontSize: '32-40px' },
      subhead: { position: 'center-bottom', maxChars: 60, fontSize: '18-22px' },
      cta: { position: 'bottom-center', style: 'button', margin: '25px' },
      imagery: { position: 'background', safeZone: '20px' },
    },
    guidelines: ['Square format optimization', 'Eye-catching visuals', 'Minimal text'],
  },
  '1080x1920': {
    size: '1080x1920',
    name: 'Stories',
    zones: {
      logo: { position: 'top-center', maxWidth: '35%', margin: '40px' },
      headline: { position: 'upper-center', maxChars: 25, fontSize: '36-48px' },
      subhead: { position: 'center', maxChars: 50, fontSize: '20-24px' },
      cta: { position: 'bottom-center', style: 'swipe-up', margin: '80px' },
      imagery: { position: 'full-bleed', safeZone: '30px' },
    },
    guidelines: ['Full-screen vertical', 'Safe zones for UI elements', 'Swipe-up CTA area'],
  },
  '336x280': {
    size: '336x280',
    name: 'Large Rectangle',
    zones: {
      logo: { position: 'top-left', maxWidth: '25%', margin: '12px' },
      headline: { position: 'center-top', maxChars: 30, fontSize: '20-26px' },
      subhead: { position: 'center', maxChars: 55, fontSize: '13-15px' },
      cta: { position: 'bottom-center', style: 'button', margin: '15px' },
      imagery: { position: 'background', safeZone: '12px' },
    },
    guidelines: ['Similar to medium rectangle but slightly larger', 'More room for text', 'High contrast CTA'],
  },
  '320x50': {
    size: '320x50',
    name: 'Mobile Banner',
    zones: {
      logo: { position: 'left', maxWidth: '15%', margin: '5px' },
      headline: { position: 'center', maxChars: 20, fontSize: '12-14px' },
      subhead: { position: 'none', maxChars: 0, fontSize: '0' },
      cta: { position: 'right', style: 'text-link', margin: '8px' },
      imagery: { position: 'background-subtle', safeZone: '5px' },
    },
    guidelines: ['Extremely compact', 'NO subheadline', 'Single line headline only', 'Minimal design'],
  },
  '160x600': {
    size: '160x600',
    name: 'Wide Skyscraper',
    zones: {
      logo: { position: 'top-center', maxWidth: '80%', margin: '10px' },
      headline: { position: 'upper-center', maxChars: 20, fontSize: '16-20px' },
      subhead: { position: 'center', maxChars: 40, fontSize: '12-14px' },
      cta: { position: 'bottom-center', style: 'button', margin: '15px' },
      imagery: { position: 'background', safeZone: '8px' },
    },
    guidelines: ['Extremely narrow vertical', 'Stack text vertically', 'Short words per line', 'Use full height'],
  },
  '970x250': {
    size: '970x250',
    name: 'Billboard',
    zones: {
      logo: { position: 'left', maxWidth: '12%', margin: '20px' },
      headline: { position: 'center-left', maxChars: 45, fontSize: '24-32px' },
      subhead: { position: 'center', maxChars: 70, fontSize: '14-18px' },
      cta: { position: 'right', style: 'button', margin: '25px' },
      imagery: { position: 'background-right', safeZone: '15px' },
    },
    guidelines: ['Wide horizontal format', 'Room for imagery on right', 'Prominent headline'],
  },
  '1200x675': {
    size: '1200x675',
    name: 'LinkedIn Feed',
    zones: {
      logo: { position: 'top-left', maxWidth: '18%', margin: '20px' },
      headline: { position: 'center', maxChars: 40, fontSize: '28-36px' },
      subhead: { position: 'center-bottom', maxChars: 80, fontSize: '16-20px' },
      cta: { position: 'bottom-right', style: 'button', margin: '25px' },
      imagery: { position: 'background', safeZone: '20px' },
    },
    guidelines: ['Professional tone', 'Clean business aesthetic', 'Clear value proposition'],
  },
};

export const AI_PROVIDERS = [
  { id: 'gpt-5', name: 'GPT-5', description: 'OpenAI GPT-5 with image generation' },
  { id: 'gemini-pro', name: 'Gemini Pro', description: 'Google Gemini Pro with Imagen' },
] as const;

export const DEFAULT_BRAND_COLORS = [
  { name: 'Primary', type: 'primary' as const },
  { name: 'Secondary', type: 'secondary' as const },
  { name: 'Accent', type: 'accent' as const },
  { name: 'Background', type: 'background' as const },
];

// =====================================================
// ANIMATION PRESETS FOR HTML5 BANNERS
// =====================================================

export const GSAP_EASING_OPTIONS = [
  { value: 'none', label: 'Linear' },
  { value: 'power1.out', label: 'Power1 Out' },
  { value: 'power1.inOut', label: 'Power1 InOut' },
  { value: 'power2.out', label: 'Power2 Out (Default)' },
  { value: 'power2.inOut', label: 'Power2 InOut' },
  { value: 'power3.out', label: 'Power3 Out' },
  { value: 'power3.inOut', label: 'Power3 InOut' },
  { value: 'power4.out', label: 'Power4 Out' },
  { value: 'power4.inOut', label: 'Power4 InOut' },
  { value: 'back.out(1.7)', label: 'Back Out' },
  { value: 'back.inOut(1.7)', label: 'Back InOut' },
  { value: 'elastic.out(1, 0.3)', label: 'Elastic Out' },
  { value: 'bounce.out', label: 'Bounce Out' },
  { value: 'expo.out', label: 'Expo Out' },
  { value: 'expo.inOut', label: 'Expo InOut' },
] as const;

export const ANIMATION_PRESETS = {
  'fade-sequence': {
    id: 'fade-sequence',
    name: 'Fade Sequence',
    description: 'Elements fade in one after another with smooth transitions',
    totalDuration: 10,
    loop: true,
    loopDelay: 2,
    defaultEase: 'power2.out',
    elements: [
      { type: 'background', delay: 0, duration: 0.8, from: { opacity: 0 }, to: { opacity: 1 } },
      { type: 'image', delay: 0.3, duration: 0.8, from: { opacity: 0, scale: 1.1 }, to: { opacity: 1, scale: 1 } },
      { type: 'text', role: 'headline', delay: 0.8, duration: 0.6, from: { opacity: 0, y: 20 }, to: { opacity: 1, y: 0 } },
      { type: 'text', role: 'subheadline', delay: 1.2, duration: 0.6, from: { opacity: 0, y: 15 }, to: { opacity: 1, y: 0 } },
      { type: 'cta', delay: 1.6, duration: 0.5, from: { opacity: 0, scale: 0.9 }, to: { opacity: 1, scale: 1 } },
    ],
  },
  'slide-in-left': {
    id: 'slide-in-left',
    name: 'Slide In Left',
    description: 'Elements slide in from the left side of the banner',
    totalDuration: 10,
    loop: true,
    loopDelay: 2,
    defaultEase: 'power3.out',
    elements: [
      { type: 'background', delay: 0, duration: 0.6, from: { opacity: 0 }, to: { opacity: 1 } },
      { type: 'image', delay: 0.2, duration: 0.8, from: { x: -100, opacity: 0 }, to: { x: 0, opacity: 1 } },
      { type: 'text', role: 'headline', delay: 0.5, duration: 0.7, from: { x: -80, opacity: 0 }, to: { x: 0, opacity: 1 } },
      { type: 'text', role: 'subheadline', delay: 0.8, duration: 0.6, from: { x: -60, opacity: 0 }, to: { x: 0, opacity: 1 } },
      { type: 'cta', delay: 1.2, duration: 0.5, from: { x: -40, opacity: 0 }, to: { x: 0, opacity: 1 } },
    ],
  },
  'slide-in-right': {
    id: 'slide-in-right',
    name: 'Slide In Right',
    description: 'Elements slide in from the right side of the banner',
    totalDuration: 10,
    loop: true,
    loopDelay: 2,
    defaultEase: 'power3.out',
    elements: [
      { type: 'background', delay: 0, duration: 0.6, from: { opacity: 0 }, to: { opacity: 1 } },
      { type: 'image', delay: 0.2, duration: 0.8, from: { x: 100, opacity: 0 }, to: { x: 0, opacity: 1 } },
      { type: 'text', role: 'headline', delay: 0.5, duration: 0.7, from: { x: 80, opacity: 0 }, to: { x: 0, opacity: 1 } },
      { type: 'text', role: 'subheadline', delay: 0.8, duration: 0.6, from: { x: 60, opacity: 0 }, to: { x: 0, opacity: 1 } },
      { type: 'cta', delay: 1.2, duration: 0.5, from: { x: 40, opacity: 0 }, to: { x: 0, opacity: 1 } },
    ],
  },
  'bounce-attention': {
    id: 'bounce-attention',
    name: 'Bounce Attention',
    description: 'CTA bounces to grab attention after other elements appear',
    totalDuration: 10,
    loop: true,
    loopDelay: 2,
    defaultEase: 'power2.out',
    elements: [
      { type: 'background', delay: 0, duration: 0.5, from: { opacity: 0 }, to: { opacity: 1 } },
      { type: 'image', delay: 0.2, duration: 0.6, from: { opacity: 0 }, to: { opacity: 1 } },
      { type: 'text', role: 'headline', delay: 0.5, duration: 0.5, from: { opacity: 0, y: -20 }, to: { opacity: 1, y: 0 } },
      { type: 'text', role: 'subheadline', delay: 0.8, duration: 0.5, from: { opacity: 0 }, to: { opacity: 1 } },
      { type: 'cta', delay: 1.2, duration: 0.8, ease: 'bounce.out', from: { opacity: 0, scale: 0.3, y: 30 }, to: { opacity: 1, scale: 1, y: 0 } },
    ],
  },
  'scale-reveal': {
    id: 'scale-reveal',
    name: 'Scale Reveal',
    description: 'Elements scale up from center as they appear',
    totalDuration: 10,
    loop: true,
    loopDelay: 2,
    defaultEase: 'back.out(1.7)',
    elements: [
      { type: 'background', delay: 0, duration: 0.6, from: { opacity: 0, scale: 1.2 }, to: { opacity: 1, scale: 1 } },
      { type: 'image', delay: 0.3, duration: 0.7, from: { opacity: 0, scale: 0.8 }, to: { opacity: 1, scale: 1 } },
      { type: 'text', role: 'headline', delay: 0.6, duration: 0.6, from: { opacity: 0, scale: 0.5 }, to: { opacity: 1, scale: 1 } },
      { type: 'text', role: 'subheadline', delay: 0.9, duration: 0.5, from: { opacity: 0, scale: 0.7 }, to: { opacity: 1, scale: 1 } },
      { type: 'cta', delay: 1.3, duration: 0.5, from: { opacity: 0, scale: 0.5 }, to: { opacity: 1, scale: 1 } },
    ],
  },
  'kinetic-typography': {
    id: 'kinetic-typography',
    name: 'Kinetic Typography',
    description: 'Text animates with character-level effects',
    totalDuration: 10,
    loop: true,
    loopDelay: 2,
    defaultEase: 'power4.out',
    elements: [
      { type: 'background', delay: 0, duration: 0.4, from: { opacity: 0 }, to: { opacity: 1 } },
      { type: 'image', delay: 0.2, duration: 0.5, from: { opacity: 0 }, to: { opacity: 0.3 } },
      { type: 'text', role: 'headline', delay: 0.4, duration: 1, stagger: 0.03, from: { opacity: 0, y: 50, rotationX: -90 }, to: { opacity: 1, y: 0, rotationX: 0 } },
      { type: 'text', role: 'subheadline', delay: 1.2, duration: 0.6, from: { opacity: 0, x: -30 }, to: { opacity: 1, x: 0 } },
      { type: 'cta', delay: 1.8, duration: 0.5, from: { opacity: 0, y: 20 }, to: { opacity: 1, y: 0 } },
    ],
  },
  'parallax-layers': {
    id: 'parallax-layers',
    name: 'Parallax Layers',
    description: 'Creates depth with layers moving at different speeds',
    totalDuration: 10,
    loop: true,
    loopDelay: 2,
    defaultEase: 'power2.inOut',
    elements: [
      { type: 'background', delay: 0, duration: 1, from: { opacity: 0, scale: 1.1 }, to: { opacity: 1, scale: 1 } },
      { type: 'image', delay: 0.1, duration: 1.2, from: { opacity: 0, y: 40, scale: 1.05 }, to: { opacity: 1, y: 0, scale: 1 } },
      { type: 'text', role: 'headline', delay: 0.3, duration: 0.9, from: { opacity: 0, y: 30 }, to: { opacity: 1, y: 0 } },
      { type: 'text', role: 'subheadline', delay: 0.5, duration: 0.8, from: { opacity: 0, y: 20 }, to: { opacity: 1, y: 0 } },
      { type: 'cta', delay: 0.7, duration: 0.7, from: { opacity: 0, y: 15 }, to: { opacity: 1, y: 0 } },
    ],
  },
  'stagger-cascade': {
    id: 'stagger-cascade',
    name: 'Stagger Cascade',
    description: 'Elements cascade in with staggered timing',
    totalDuration: 10,
    loop: true,
    loopDelay: 2,
    defaultEase: 'power3.out',
    elements: [
      { type: 'background', delay: 0, duration: 0.5, from: { opacity: 0 }, to: { opacity: 1 } },
      { type: 'image', delay: 0.15, duration: 0.6, from: { opacity: 0, y: -30, rotationZ: -5 }, to: { opacity: 1, y: 0, rotationZ: 0 } },
      { type: 'text', role: 'headline', delay: 0.3, duration: 0.6, from: { opacity: 0, y: -25, rotationZ: -3 }, to: { opacity: 1, y: 0, rotationZ: 0 } },
      { type: 'text', role: 'subheadline', delay: 0.45, duration: 0.6, from: { opacity: 0, y: -20, rotationZ: -2 }, to: { opacity: 1, y: 0, rotationZ: 0 } },
      { type: 'cta', delay: 0.6, duration: 0.6, from: { opacity: 0, y: -15, rotationZ: -1 }, to: { opacity: 1, y: 0, rotationZ: 0 } },
    ],
  },
} as const;

export type AnimationPresetKey = keyof typeof ANIMATION_PRESETS;

// =====================================================
// INDUSTRY TEMPLATES
// =====================================================

export const INDUSTRY_TEMPLATES = {
  'ecommerce': {
    id: 'ecommerce',
    name: 'E-commerce',
    description: 'Product-focused templates optimized for online retail',
    visual_style: 'Clean, product-centric layouts with high-quality imagery and clear pricing/offers',
    imagery_suggestions: ['Product hero shots', 'Lifestyle product usage', 'Promotional badges', 'Sale/discount graphics'],
    tone_modifiers: ['Urgency-driven', 'Value-focused', 'Trust-building'],
    color_recommendations: ['Contrast for CTAs', 'Brand-consistent backgrounds', 'Price highlight colors'],
    headline_templates: ['Save {X}% on {Product}', 'New Arrival: {Product}', 'Limited Time: {Offer}', 'Shop {Category} Now'],
    cta_templates: ['Shop Now', 'Buy Now', 'Add to Cart', 'Get the Deal', 'Claim Offer'],
  },
  'saas': {
    id: 'saas',
    name: 'SaaS',
    description: 'Software-as-a-Service focused templates for tech products',
    visual_style: 'Modern, clean interfaces with product screenshots and abstract tech elements',
    imagery_suggestions: ['Dashboard previews', 'Feature illustrations', 'Integration logos', 'Abstract tech patterns'],
    tone_modifiers: ['Professional', 'Innovative', 'Efficiency-focused', 'Data-driven'],
    color_recommendations: ['Tech blues', 'Modern gradients', 'Clean whites', 'Accent greens'],
    headline_templates: ['Streamline Your {Process}', 'The Future of {Industry}', '{X}% More Efficient', 'Transform Your {Workflow}'],
    cta_templates: ['Start Free Trial', 'Get Started', 'Book a Demo', 'Try for Free', 'Learn More'],
  },
  'real-estate': {
    id: 'real-estate',
    name: 'Real Estate',
    description: 'Property-focused templates for real estate marketing',
    visual_style: 'Elegant, aspirational imagery with property highlights and location context',
    imagery_suggestions: ['Property exteriors', 'Interior highlights', 'Neighborhood views', 'Lifestyle imagery'],
    tone_modifiers: ['Aspirational', 'Trust-building', 'Location-focused', 'Investment-minded'],
    color_recommendations: ['Sophisticated neutrals', 'Luxury golds', 'Trust blues', 'Nature greens'],
    headline_templates: ['Your Dream Home Awaits', 'Prime Location in {Area}', 'Luxury Living at {Price}', 'New Listings in {City}'],
    cta_templates: ['Schedule Viewing', 'View Property', 'Contact Agent', 'Get Details', 'Book Tour'],
  },
  'healthcare': {
    id: 'healthcare',
    name: 'Healthcare',
    description: 'Medical and wellness focused templates',
    visual_style: 'Clean, trustworthy imagery with calming colors and professional aesthetics',
    imagery_suggestions: ['Medical professionals', 'Wellness imagery', 'Facility photos', 'Patient care moments'],
    tone_modifiers: ['Trustworthy', 'Caring', 'Professional', 'Reassuring'],
    color_recommendations: ['Medical blues', 'Clean whites', 'Calming greens', 'Warm accents'],
    headline_templates: ['Your Health, Our Priority', 'Expert Care for {Condition}', 'Book Your {Service} Today', 'Trusted by {X} Patients'],
    cta_templates: ['Book Appointment', 'Learn More', 'Find a Doctor', 'Get Care Now', 'Contact Us'],
  },
  'finance': {
    id: 'finance',
    name: 'Finance',
    description: 'Financial services and banking templates',
    visual_style: 'Professional, trustworthy imagery with data visualizations and security elements',
    imagery_suggestions: ['Growth charts', 'Security icons', 'Professional settings', 'Family/lifestyle goals'],
    tone_modifiers: ['Trustworthy', 'Secure', 'Growth-focused', 'Professional'],
    color_recommendations: ['Trust blues', 'Success greens', 'Serious navys', 'Gold accents'],
    headline_templates: ['Grow Your Wealth', 'Secure Your Future', '{X}% APY Available', 'Smart Money Management'],
    cta_templates: ['Open Account', 'Get Started', 'Apply Now', 'Learn More', 'Calculate Savings'],
  },
  'education': {
    id: 'education',
    name: 'Education',
    description: 'Educational institutions and learning platforms',
    visual_style: 'Inspiring, diverse imagery with academic elements and learning environments',
    imagery_suggestions: ['Students learning', 'Campus scenes', 'Online learning', 'Achievement moments'],
    tone_modifiers: ['Inspiring', 'Accessible', 'Achievement-focused', 'Supportive'],
    color_recommendations: ['Academic blues', 'Growth greens', 'Energetic oranges', 'Classic neutrals'],
    headline_templates: ['Unlock Your Potential', 'Learn {Subject} Today', 'Join {X} Students', 'Your Future Starts Here'],
    cta_templates: ['Enroll Now', 'Start Learning', 'Get Course Info', 'Apply Today', 'Download Syllabus'],
  },
  'travel': {
    id: 'travel',
    name: 'Travel',
    description: 'Travel and hospitality focused templates',
    visual_style: 'Stunning destination imagery with aspirational experiences and adventure themes',
    imagery_suggestions: ['Destination landscapes', 'Hotel/resort imagery', 'Travel experiences', 'Local culture'],
    tone_modifiers: ['Adventurous', 'Aspirational', 'Relaxing', 'Exciting'],
    color_recommendations: ['Ocean blues', 'Sunset oranges', 'Nature greens', 'Sandy neutrals'],
    headline_templates: ['Discover {Destination}', 'Your Adventure Awaits', 'Save {X}% on {Trip}', 'Escape to Paradise'],
    cta_templates: ['Book Now', 'Explore Deals', 'Plan Your Trip', 'Get Quote', 'View Packages'],
  },
  'food-beverage': {
    id: 'food-beverage',
    name: 'Food & Beverage',
    description: 'Restaurant and food product templates',
    visual_style: 'Appetizing food photography with warm, inviting colors and lifestyle contexts',
    imagery_suggestions: ['Food close-ups', 'Restaurant ambiance', 'Cooking scenes', 'Social dining'],
    tone_modifiers: ['Appetizing', 'Inviting', 'Fresh', 'Indulgent'],
    color_recommendations: ['Warm reds', 'Fresh greens', 'Appetizing oranges', 'Clean whites'],
    headline_templates: ['Taste the Difference', 'Fresh & Delicious', 'Order {Dish} Now', 'Savor the Flavor'],
    cta_templates: ['Order Now', 'View Menu', 'Make Reservation', 'Get Delivery', 'Find Location'],
  },
  'automotive': {
    id: 'automotive',
    name: 'Automotive',
    description: 'Vehicle and automotive services templates',
    visual_style: 'Dynamic vehicle imagery with motion and lifestyle contexts',
    imagery_suggestions: ['Vehicle hero shots', 'Interior details', 'Driving scenes', 'Feature highlights'],
    tone_modifiers: ['Dynamic', 'Reliable', 'Premium', 'Performance-focused'],
    color_recommendations: ['Sleek blacks', 'Premium silvers', 'Brand colors', 'Accent metallics'],
    headline_templates: ['Drive Your Dream', 'The New {Model}', '{X}% APR Financing', 'Built for Performance'],
    cta_templates: ['Build & Price', 'Schedule Test Drive', 'Get Quote', 'View Inventory', 'Learn More'],
  },
  'fitness': {
    id: 'fitness',
    name: 'Fitness',
    description: 'Health and fitness focused templates',
    visual_style: 'Energetic, motivational imagery with active lifestyles and transformation themes',
    imagery_suggestions: ['Active workout scenes', 'Before/after results', 'Gym facilities', 'Outdoor fitness'],
    tone_modifiers: ['Motivational', 'Energetic', 'Results-driven', 'Empowering'],
    color_recommendations: ['Energetic oranges', 'Power reds', 'Fresh greens', 'Dynamic blacks'],
    headline_templates: ['Transform Your Body', 'Join the Movement', '{X}-Day Challenge', 'Get Fit Today'],
    cta_templates: ['Join Now', 'Start Free Trial', 'Get Your Plan', 'Book Class', 'Download App'],
  },
} as const;

export type IndustryTemplateKey = keyof typeof INDUSTRY_TEMPLATES;

// =====================================================
// LAYOUT TEMPLATES
// =====================================================

export const BANNER_LAYOUT_TEMPLATES = {
  'hero-cta': {
    id: 'hero-cta',
    name: 'Hero + CTA',
    description: 'Large hero image with prominent call-to-action',
    compatible_sizes: ['300x250', '336x280', '728x90', '300x600', '970x250', '1200x628', '1080x1080', '1080x1920'],
    layout_prompt: 'Full-bleed hero image with bold headline overlay and prominent CTA button',
    visual_hierarchy: ['background', 'image', 'headline', 'cta'],
    zones: [
      { id: 'bg', name: 'Background', type: 'background', position: { x: 0, y: 0, width: '100%', height: '100%' } },
      { id: 'hero', name: 'Hero Image', type: 'image', position: { x: 0, y: 0, width: '100%', height: '70%' } },
      { id: 'headline', name: 'Headline', type: 'text', position: { x: '5%', y: '10%', width: '90%', height: 'auto' } },
      { id: 'cta', name: 'CTA Button', type: 'cta', position: { x: '50%', y: '80%', width: 'auto', height: 'auto' } },
    ],
  },
  'product-showcase': {
    id: 'product-showcase',
    name: 'Product Showcase',
    description: 'Product image with features and pricing',
    compatible_sizes: ['300x250', '336x280', '300x600', '1080x1080'],
    layout_prompt: 'Clean product image on one side with text and pricing on the other',
    visual_hierarchy: ['background', 'image', 'headline', 'subheadline', 'cta'],
    zones: [
      { id: 'bg', name: 'Background', type: 'background', position: { x: 0, y: 0, width: '100%', height: '100%' } },
      { id: 'product', name: 'Product Image', type: 'image', position: { x: '5%', y: '10%', width: '45%', height: '60%' } },
      { id: 'headline', name: 'Headline', type: 'text', position: { x: '55%', y: '15%', width: '40%', height: 'auto' } },
      { id: 'subhead', name: 'Subheadline', type: 'text', position: { x: '55%', y: '40%', width: '40%', height: 'auto' } },
      { id: 'cta', name: 'CTA Button', type: 'cta', position: { x: '55%', y: '70%', width: 'auto', height: 'auto' } },
    ],
  },
  'testimonial': {
    id: 'testimonial',
    name: 'Testimonial',
    description: 'Customer quote with photo and attribution',
    compatible_sizes: ['300x250', '336x280', '728x90', '1200x628', '1080x1080'],
    layout_prompt: 'Customer photo with quote, name, and company attribution',
    visual_hierarchy: ['background', 'image', 'headline', 'subheadline', 'cta'],
    zones: [
      { id: 'bg', name: 'Background', type: 'background', position: { x: 0, y: 0, width: '100%', height: '100%' } },
      { id: 'photo', name: 'Customer Photo', type: 'image', position: { x: '5%', y: '20%', width: '25%', height: 'auto' } },
      { id: 'quote', name: 'Quote', type: 'text', position: { x: '35%', y: '15%', width: '60%', height: 'auto' } },
      { id: 'attribution', name: 'Attribution', type: 'text', position: { x: '35%', y: '60%', width: '60%', height: 'auto' } },
      { id: 'cta', name: 'CTA Button', type: 'cta', position: { x: '35%', y: '80%', width: 'auto', height: 'auto' } },
    ],
  },
  'comparison': {
    id: 'comparison',
    name: 'Comparison',
    description: 'Side-by-side comparison layout',
    compatible_sizes: ['728x90', '970x250', '1200x628'],
    layout_prompt: 'Two-column comparison with vs. divider and CTA',
    visual_hierarchy: ['background', 'image', 'image', 'headline', 'cta'],
    zones: [
      { id: 'bg', name: 'Background', type: 'background', position: { x: 0, y: 0, width: '100%', height: '100%' } },
      { id: 'left', name: 'Left Option', type: 'image', position: { x: '5%', y: '15%', width: '40%', height: '60%' } },
      { id: 'right', name: 'Right Option', type: 'image', position: { x: '55%', y: '15%', width: '40%', height: '60%' } },
      { id: 'vs', name: 'VS Text', type: 'text', position: { x: '45%', y: '40%', width: '10%', height: 'auto' } },
      { id: 'cta', name: 'CTA Button', type: 'cta', position: { x: '50%', y: '85%', width: 'auto', height: 'auto' } },
    ],
  },
  'feature-highlight': {
    id: 'feature-highlight',
    name: 'Feature Highlight',
    description: 'Single feature focus with icon and description',
    compatible_sizes: ['300x250', '336x280', '300x600', '160x600'],
    layout_prompt: 'Icon or image with feature headline and brief description',
    visual_hierarchy: ['background', 'image', 'headline', 'subheadline', 'cta'],
    zones: [
      { id: 'bg', name: 'Background', type: 'background', position: { x: 0, y: 0, width: '100%', height: '100%' } },
      { id: 'icon', name: 'Feature Icon', type: 'image', position: { x: '50%', y: '15%', width: '30%', height: 'auto' } },
      { id: 'headline', name: 'Feature Name', type: 'text', position: { x: '10%', y: '45%', width: '80%', height: 'auto' } },
      { id: 'desc', name: 'Description', type: 'text', position: { x: '10%', y: '60%', width: '80%', height: 'auto' } },
      { id: 'cta', name: 'CTA Button', type: 'cta', position: { x: '50%', y: '85%', width: 'auto', height: 'auto' } },
    ],
  },
  'countdown-offer': {
    id: 'countdown-offer',
    name: 'Countdown Offer',
    description: 'Urgency-driven with timer and offer details',
    compatible_sizes: ['300x250', '336x280', '728x90', '970x250', '1200x628'],
    layout_prompt: 'Bold offer with countdown timer and urgency messaging',
    visual_hierarchy: ['background', 'headline', 'subheadline', 'cta'],
    zones: [
      { id: 'bg', name: 'Background', type: 'background', position: { x: 0, y: 0, width: '100%', height: '100%' } },
      { id: 'offer', name: 'Offer Text', type: 'text', position: { x: '10%', y: '10%', width: '80%', height: 'auto' } },
      { id: 'timer', name: 'Countdown', type: 'text', position: { x: '10%', y: '40%', width: '80%', height: 'auto' } },
      { id: 'urgency', name: 'Urgency Text', type: 'text', position: { x: '10%', y: '65%', width: '80%', height: 'auto' } },
      { id: 'cta', name: 'CTA Button', type: 'cta', position: { x: '50%', y: '85%', width: 'auto', height: 'auto' } },
    ],
  },
  'minimalist': {
    id: 'minimalist',
    name: 'Minimalist',
    description: 'Clean, simple layout with focus on message',
    compatible_sizes: ['300x250', '336x280', '728x90', '300x600', '970x250', '160x600', '1080x1080'],
    layout_prompt: 'Clean background with centered text and subtle CTA',
    visual_hierarchy: ['background', 'headline', 'cta'],
    zones: [
      { id: 'bg', name: 'Background', type: 'background', position: { x: 0, y: 0, width: '100%', height: '100%' } },
      { id: 'headline', name: 'Headline', type: 'text', position: { x: '10%', y: '35%', width: '80%', height: 'auto' } },
      { id: 'cta', name: 'CTA Button', type: 'cta', position: { x: '50%', y: '70%', width: 'auto', height: 'auto' } },
    ],
  },
  'split-screen': {
    id: 'split-screen',
    name: 'Split Screen',
    description: 'Two distinct sections for image and content',
    compatible_sizes: ['300x250', '336x280', '728x90', '300x600', '970x250', '1200x628', '1080x1080'],
    layout_prompt: 'Half image, half content with clear visual divide',
    visual_hierarchy: ['background', 'image', 'headline', 'subheadline', 'cta'],
    zones: [
      { id: 'bg', name: 'Background', type: 'background', position: { x: 0, y: 0, width: '100%', height: '100%' } },
      { id: 'image', name: 'Image Section', type: 'image', position: { x: 0, y: 0, width: '50%', height: '100%' } },
      { id: 'headline', name: 'Headline', type: 'text', position: { x: '55%', y: '20%', width: '40%', height: 'auto' } },
      { id: 'subhead', name: 'Subheadline', type: 'text', position: { x: '55%', y: '45%', width: '40%', height: 'auto' } },
      { id: 'cta', name: 'CTA Button', type: 'cta', position: { x: '55%', y: '75%', width: 'auto', height: 'auto' } },
    ],
  },
} as const;

export type LayoutTemplateKey = keyof typeof BANNER_LAYOUT_TEMPLATES;

// =====================================================
// CLICK TAG CONFIGURATIONS
// =====================================================

export const CLICK_TAG_CONFIGS = {
  google: {
    name: 'Google Ads',
    script: `var clickTag = "%CLICK_URL%";`,
    onclick: `window.open(clickTag, '_blank');`,
  },
  meta: {
    name: 'Meta (Facebook/Instagram)',
    script: `var clickTag = "{{click_url}}";`,
    onclick: `window.open(clickTag, '_blank');`,
  },
  doubleclick: {
    name: 'DoubleClick/Campaign Manager',
    script: `var clickTag = "%%CLICK_URL_UNESC%%";`,
    onclick: `window.open(clickTag, '_blank');`,
  },
  generic: {
    name: 'Generic',
    script: `var clickTag = "";`,
    onclick: `if(clickTag) window.open(clickTag, '_blank');`,
  },
} as const;

export type ClickTagType = keyof typeof CLICK_TAG_CONFIGS;
