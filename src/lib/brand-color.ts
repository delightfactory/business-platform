import type { CSSProperties } from 'react';

/**
 * One chosen colour becomes every tone the interface needs, in light and dark.
 * A Tenant may pick any colour, so contrast is worked out here rather than trusted:
 * the filled key keeps the chosen colour as closely as readable text allows, and
 * text tones move along lightness only, so hue and character survive.
 */

type Oklch = { l: number; c: number; h: number };
type BrandTones = { key: string; keyHot: string; keyInk: string; accent: string; lamp: string; lampHot: string };

export const DEFAULT_BRAND_COLOR = 'teal';

/** Colours saved before the palette existed. The stored names stay valid. */
const namedColors: Record<string, string> = {
  teal: '#126b68', blue: '#2563eb', violet: '#7c3aed', emerald: '#047857',
};

/** The least favourable surfaces that accent text is set on, tints included. */
const lightGround = '#d9dfe6';
const darkGround = '#2c343b';

/** Returns the value to store: a known name, a lowercase #rrggbb, or null when it is neither. */
export function normalizeBrandColor(value: string): string | null {
  const text = value.trim().toLowerCase();
  if (Object.hasOwn(namedColors, text)) return text;
  const hex = text.startsWith('#') ? text : `#${text}`;
  return /^#[0-9a-f]{6}$/.test(hex) ? hex : null;
}

/** Anything unreadable falls back to the platform colour instead of breaking the workspace. */
export function brandHex(value: unknown): string {
  const color = typeof value === 'string' ? normalizeBrandColor(value) : null;
  return color === null ? namedColors[DEFAULT_BRAND_COLOR] : namedColors[color] ?? color;
}

// Colour maths ---------------------------------------------------------------

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const toLinear = (value: number) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
const toGamma = (value: number) => (value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055);
const linearRgb = (hex: string) => [1, 3, 5].map((start) => toLinear(parseInt(hex.slice(start, start + 2), 16) / 255));

export function hexToOklch(hex: string): Oklch {
  const [r, g, b] = linearRgb(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(a, bb),
    h: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360,
  };
}

function oklchToLinear({ l, c, h }: Oklch) {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const x = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const y = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const z = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,
    -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,
    -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z,
  ];
}

/** Out-of-gamut colours give up chroma, never hue or lightness. */
export function oklchToHex(color: Oklch): string {
  const fits = (c: number) => oklchToLinear({ ...color, c }).every((value) => value > -0.0005 && value < 1.0005);
  let c = color.c;
  if (!fits(c)) {
    let low = 0;
    for (let step = 0; step < 18; step += 1) {
      const middle = (low + c) / 2;
      if (fits(middle)) low = middle; else c = middle;
    }
    c = low;
  }
  return `#${oklchToLinear({ ...color, c })
    .map((value) => Math.round(clamp(toGamma(clamp(value, 0, 1)), 0, 1) * 255).toString(16).padStart(2, '0')).join('')}`;
}

export function contrast(first: string, second: string): number {
  const luminance = (hex: string) => {
    const [r, g, b] = linearRgb(hex);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [a, b] = [luminance(first), luminance(second)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** Moves lightness one small step at a time until the colour reads against its ground. */
function readable(color: Oklch, ground: string, ratio: number, direction: 1 | -1): string {
  let l = color.l;
  let hex = oklchToHex(color);
  while (contrast(hex, ground) < ratio && l > 0 && l < 1) {
    l = clamp(l + direction * 0.005, 0, 1);
    hex = oklchToHex({ ...color, l });
  }
  return hex;
}

// Tones ----------------------------------------------------------------------

export function brandTones(value: unknown): { light: BrandTones; dark: BrandTones } {
  const hex = brandHex(value);
  const base = hexToOklch(hex);
  // A grey stays grey: lifting its chroma would invent a colour nobody picked.
  const lift = (least: number) => (base.c < 0.035 ? base.c : Math.max(base.c, least));
  const tone = (l: number, c: number) => ({ l, c, h: base.h });
  const darkInk = oklchToHex(tone(0.17, Math.min(base.c, 0.035)));

  const face = tone(clamp(base.l, 0.24, 0.9), base.c);
  const faceHex = face.l === base.l ? hex : oklchToHex(face);
  const lighter = (color: string) => { const next = hexToOklch(color); return oklchToHex({ ...next, l: Math.min(0.96, next.l + 0.035) }); };
  let key = faceHex;
  let keyInk = darkInk;
  if (contrast('#ffffff', faceHex) >= 4) {
    keyInk = '#ffffff';
    for (let l = face.l; contrast(keyInk, lighter(key)) < 4.55; l -= 0.005) key = oklchToHex({ ...face, l });
  }

  const lampLight = readable(tone(0.48 + 0.24 * base.l, lift(0.11)), '#ebeef2', 3, -1);
  const lampLightTone = hexToOklch(lampLight);
  const darkKey = tone(clamp(0.6 + 0.3 * base.l, 0.67, 0.87), lift(0.12));
  return {
    light: {
      key, keyHot: lighter(key), keyInk,
      accent: readable(tone(clamp(base.l * 0.86, 0.2, 0.55), base.c), lightGround, 4.7, -1),
      lamp: lampLight, lampHot: oklchToHex({ ...lampLightTone, l: lampLightTone.l + 0.15 }),
    },
    dark: {
      key: oklchToHex(darkKey), keyHot: oklchToHex({ ...darkKey, l: Math.min(0.95, darkKey.l + 0.11) }), keyInk: darkInk,
      accent: readable(tone(clamp(0.71 + 0.21 * base.l, 0.75, 0.9), Math.min(base.c, 0.115)), darkGround, 4.7, 1),
      lamp: oklchToHex(tone(clamp(0.57 + 0.3 * base.l, 0.63, 0.84), lift(0.14))),
      lampHot: oklchToHex(tone(0.94, Math.min(base.c, 0.045))),
    },
  };
}

/** Custom properties for the scope that carries the Tenant identity. */
export function brandStyle(value: unknown): CSSProperties {
  const { light, dark } = brandTones(value);
  const entries = Object.entries({ light, dark }).flatMap(([mode, tones]) => Object.entries(tones)
    .map(([name, hex]) => [`--brand-${mode}-${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`, hex]));
  return Object.fromEntries([['--color-brand', brandHex(value)], ...entries]) as CSSProperties;
}

export function inkOn(hex: string) {
  return contrast('#ffffff', hex) >= 3.6 ? '#ffffff' : '#10181d';
}

// Palette --------------------------------------------------------------------

const shadeLightness = [0.84, 0.76, 0.68, 0.6, 0.52, 0.43, 0.34];
export const shadeNames = ['فاتح جدًا', 'فاتح', 'فاتح متوسط', 'متوسط', 'غامق متوسط', 'غامق', 'غامق جدًا'];

type Family = { id: string; name: string; shades: string[]; lead: number };

/** A family built around an existing named colour contains that exact colour as one of its shades. */
function family(id: string, name: string, source: { h: number; c: number } | string): Family {
  const anchor = typeof source === 'string' ? source : null;
  const { h, c } = typeof source === 'string' ? hexToOklch(source) : source;
  const shades = shadeLightness.map((l) => oklchToHex({ l, c, h }));
  let lead = 3;
  if (anchor) {
    const { l } = hexToOklch(anchor);
    lead = shadeLightness.reduce((best, step, index) => (Math.abs(step - l) < Math.abs(shadeLightness[best] - l) ? index : best), 0);
    shades[lead] = anchor;
  }
  return { id, name, shades, lead };
}

export const palette: Family[] = [
  family('red', 'أحمر', { h: 26, c: 0.2 }),
  family('orange', 'برتقالي', { h: 48, c: 0.17 }),
  family('amber', 'كهرماني', { h: 78, c: 0.15 }),
  family('green', 'أخضر', { h: 146, c: 0.17 }),
  family('emerald', 'زمردي', namedColors.emerald),
  family('teal', 'فيروزي', namedColors.teal),
  family('cyan', 'سماوي', { h: 228, c: 0.13 }),
  family('blue', 'أزرق', namedColors.blue),
  family('indigo', 'نيلي', { h: 277, c: 0.19 }),
  family('violet', 'بنفسجي', namedColors.violet),
  family('fuchsia', 'فوشيا', { h: 325, c: 0.21 }),
  family('rose', 'وردي', { h: 5, c: 0.19 }),
  family('brown', 'بني', { h: 52, c: 0.075 }),
  family('slate', 'رمادي', { h: 245, c: 0.025 }),
];

export function findInPalette(hex: string): { family: Family; shade: number } | null {
  for (const entry of palette) {
    const shade = entry.shades.indexOf(hex);
    if (shade >= 0) return { family: entry, shade };
  }
  return null;
}

/** For an exact code outside the palette: the family whose shades are the closest alternatives. */
export function nearestFamily(hex: string): Family {
  const target = hexToOklch(hex);
  const distance = (entry: Family) => Math.min(...entry.shades.map((shade) => {
    const { l, c, h } = hexToOklch(shade);
    const hue = ((h - target.h) * Math.PI) / 180;
    return (l - target.l) ** 2 * 0.25 + c ** 2 + target.c ** 2 - 2 * c * target.c * Math.cos(hue);
  }));
  return palette.reduce((best, entry) => (distance(entry) < distance(best) ? entry : best));
}

/** Keeps the original name when the colour did not really change, so nothing false is audited. */
export function storedBrandColor(hex: string): string {
  return Object.keys(namedColors).find((name) => namedColors[name] === hex) ?? hex;
}
