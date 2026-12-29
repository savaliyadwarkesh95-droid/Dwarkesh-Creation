export const INVOICE_TEMPLATES = [
  {
    id: 'classic',
    name: 'Classic Heritage',
    description: 'Traditional Dwarkesh Creation bill book layout',
    defaultBg: '#f6e9a6',
    defaultAccent: '#8f0b0b',
  },
  {
    id: 'modern-atelier',
    name: 'Modern Atelier',
    description: 'Sleek banner header, rounded cards & clean GST summary',
    defaultBg: '#fcfaf5',
    defaultAccent: '#8f0b0b',
  },
  {
    id: 'royal-minimal',
    name: 'Royal Minimal',
    description: 'Framed luxury grid with crisp monochrome/accent lines',
    defaultBg: '#ffffff',
    defaultAccent: '#1e3a5f',
  },
];

export const BACKGROUND_SWATCHES = [
  { name: 'Classic Cream Gold', hex: '#f6e9a6' },
  { name: 'Warm Ivory', hex: '#fcf8ec' },
  { name: 'Pure White', hex: '#ffffff' },
  { name: 'Blush Silk', hex: '#fdf0ed' },
  { name: 'Mint Linen', hex: '#eef7f1' },
  { name: 'Sky Pastel', hex: '#eef5fc' },
  { name: 'Champagne Sand', hex: '#f5ebd6' },
  { name: 'Lavender Mist', hex: '#f4f0fa' },
];

export const ACCENT_SWATCHES = [
  { name: 'Heritage Maroon', hex: '#8f0b0b' },
  { name: 'Royal Navy', hex: '#1e3a5f' },
  { name: 'Emerald Green', hex: '#14532d' },
  { name: 'Royal Plum', hex: '#581c57' },
  { name: 'Charcoal Slate', hex: '#1f2937' },
];

export function hexToRgb(hex, fallback = [143, 11, 11]) {
  if (!hex || typeof hex !== 'string') return fallback;
  const clean = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return fallback;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export function rgbaFromHex(hex, alpha = 1) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function mixRgb(rgb1, rgb2, weight = 0.5) {
  return [
    Math.round(rgb1[0] * (1 - weight) + rgb2[0] * weight),
    Math.round(rgb1[1] * (1 - weight) + rgb2[1] * weight),
    Math.round(rgb1[2] * (1 - weight) + rgb2[2] * weight),
  ];
}

export function isDarkHex(hex) {
  const [r, g, b] = hexToRgb(hex, [255, 255, 255]);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.48;
}

export function getTemplateMeta(templateId) {
  return (
    INVOICE_TEMPLATES.find((t) => t.id === templateId) || INVOICE_TEMPLATES[0]
  );
}
