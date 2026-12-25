import type { PatternScreenshot } from '../types/pattern';

export interface PaletteSwatch {
  hex: string;
  rgb: [number, number, number];
  percentage: number;
  label: string;
  contrastText: '#111318' | '#FFFFFF';
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export function getRelativeLuminance(r: number, g: number, b: number): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export interface ContrastEvaluation {
  ratio: number;
  aaNormal: boolean;
  aaLarge: boolean;
  aaaNormal: boolean;
  aaaLarge: boolean;
  uiComponent: boolean;
  grade: 'AAA' | 'AA' | 'AA Large' | 'Fail';
}

export function getContrastTextColor(r: number, g: number, b: number): '#111318' | '#FFFFFF' {
  const lum = getRelativeLuminance(r, g, b);
  return lum > 0.42 ? '#111318' : '#FFFFFF';
}

export function calculateContrastRatio(hexA: string, hexB: string): number {
  const rgbA = hexToRgb(hexA);
  const rgbB = hexToRgb(hexB);
  if (!rgbA || !rgbB) return 1;
  const lumA = getRelativeLuminance(rgbA[0], rgbA[1], rgbA[2]);
  const lumB = getRelativeLuminance(rgbB[0], rgbB[1], rgbB[2]);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export function evaluateContrast(hexA: string, hexB: string): ContrastEvaluation {
  const ratio = calculateContrastRatio(hexA, hexB);
  const aaNormal = ratio >= 4.5;
  const aaLarge = ratio >= 3.0;
  const aaaNormal = ratio >= 7.0;
  const aaaLarge = ratio >= 4.5;
  const uiComponent = ratio >= 3.0;
  const grade = aaaNormal ? 'AAA' : aaNormal ? 'AA' : aaLarge ? 'AA Large' : 'Fail';
  return { ratio, aaNormal, aaLarge, aaaNormal, aaaLarge, uiComponent, grade };
}

export function findBestContrastPair(swatches: PaletteSwatch[]): [string, string] | null {
  if (swatches.length < 2) return null;
  let best: [string, string] = [swatches[0].hex, swatches[1].hex];
  let bestRatio = -1;
  for (let i = 0; i < swatches.length; i++) {
    for (let j = i + 1; j < swatches.length; j++) {
      const ratio = calculateContrastRatio(swatches[i].hex, swatches[j].hex);
      if (ratio > bestRatio) {
        bestRatio = ratio;
        best = [swatches[i].hex, swatches[j].hex];
      }
    }
  }
  return best;
}

export function colorDistance(a: [number, number, number], b: [number, number, number]): number {
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function describeSwatchRole(r: number, g: number, b: number, index: number): string {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const sat = max === 0 ? 0 : (max - min) / max;
  const lum = getRelativeLuminance(r, g, b);

  if (sat > 0.28) {
    return index === 0 ? 'Primary' : 'Accent';
  }
  if (lum > 0.72) return 'Surface';
  if (lum < 0.08) return 'Ink';
  return 'Neutral';
}

interface ColorBucket {
  rSum: number;
  gSum: number;
  bSum: number;
  count: number;
}

/**
 * Pure, deterministic dominant color extractor using quantized RGB buckets
 * with minimum Euclidean separation so swatches remain visually distinct.
 */
export function extractPaletteFromPixels(
  rgba: ArrayLike<number>,
  maxColors = 5,
  minDistance = 38
): PaletteSwatch[] {
  const buckets = new Map<string, ColorBucket>();
  let totalOpaquePixels = 0;
  const step = 24;

  for (let i = 0; i + 3 < rgba.length; i += 4) {
    const alpha = rgba[i + 3];
    if (alpha < 128) continue;

    const r = rgba[i];
    const g = rgba[i + 1];
    const b = rgba[i + 2];

    const key = `${Math.floor(r / step)}-${Math.floor(g / step)}-${Math.floor(b / step)}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.rSum += r;
      existing.gSum += g;
      existing.bSum += b;
      existing.count += 1;
    } else {
      buckets.set(key, { rSum: r, gSum: g, bSum: b, count: 1 });
    }
    totalOpaquePixels += 1;
  }

  if (totalOpaquePixels === 0 || buckets.size === 0) {
    return [];
  }

  const sorted = Array.from(buckets.values()).sort((a, b) => b.count - a.count);
  const picked: Array<{ rgb: [number, number, number]; count: number }> = [];

  for (const bucket of sorted) {
    if (picked.length >= maxColors) break;
    const rgb: [number, number, number] = [
      Math.round(bucket.rSum / bucket.count),
      Math.round(bucket.gSum / bucket.count),
      Math.round(bucket.bSum / bucket.count),
    ];

    const tooClose = picked.some((item) => colorDistance(item.rgb, rgb) < minDistance);
    if (!tooClose) {
      picked.push({ rgb, count: bucket.count });
    }
  }

  // Relax distance constraint if image has very few distinct tones
  if (picked.length < Math.min(maxColors, sorted.length)) {
    for (const bucket of sorted) {
      if (picked.length >= maxColors) break;
      const rgb: [number, number, number] = [
        Math.round(bucket.rSum / bucket.count),
        Math.round(bucket.gSum / bucket.count),
        Math.round(bucket.bSum / bucket.count),
      ];
      const alreadyHex = new Set(picked.map((p) => rgbToHex(...p.rgb)));
      if (!alreadyHex.has(rgbToHex(...rgb))) {
        picked.push({ rgb, count: bucket.count });
      }
    }
  }

  const represented = picked.reduce((acc, item) => acc + item.count, 0) || 1;

  return picked.map((item, idx) => {
    const [r, g, b] = item.rgb;
    return {
      hex: rgbToHex(r, g, b),
      rgb: item.rgb,
      percentage: Math.max(1, Math.round((item.count / represented) * 100)),
      label: describeSwatchRole(r, g, b, idx),
      contrastText: getContrastTextColor(r, g, b),
    };
  });
}

/**
 * Generates an accurate palette matching our offline inline device-frame mockups
 * when a pattern screenshot uses a vector/CSS mockup instead of a raster file.
 */
export function getMockupPalette(screenshot: PatternScreenshot): PaletteSwatch[] {
  const accentHex = screenshot.accentColor ?? '#254EDB';
  const accentRgb = hexToRgb(accentHex) ?? [37, 78, 219];
  const isDarkVariant = (screenshot.variant ?? '').startsWith('dark-');

  const rawSwatches: Array<{ hex: string; pct: number; label: string }> = isDarkVariant
    ? [
        { hex: '#12161C', pct: 46, label: 'Surface' },
        { hex: '#1C222B', pct: 22, label: 'Container' },
        { hex: accentHex.toUpperCase(), pct: 16, label: 'Accent' },
        { hex: '#E2E8F0', pct: 10, label: 'Ink' },
        { hex: '#475569', pct: 6, label: 'Outline' },
      ]
    : [
        { hex: '#FFFFFF', pct: 44, label: 'Surface' },
        { hex: '#ECEEF2', pct: 24, label: 'Container' },
        { hex: accentHex.toUpperCase(), pct: 16, label: 'Primary' },
        { hex: '#111318', pct: 10, label: 'Ink' },
        { hex: '#64748B', pct: 6, label: 'Muted' },
      ];

  return rawSwatches.map((entry) => {
    const rgb = hexToRgb(entry.hex) ?? accentRgb;
    return {
      hex: rgbToHex(rgb[0], rgb[1], rgb[2]),
      rgb,
      percentage: entry.pct,
      label: entry.label,
      contrastText: getContrastTextColor(rgb[0], rgb[1], rgb[2]),
    };
  });
}

/**
 * Loads a local or data-URI screenshot into an offscreen canvas and extracts
 * the dominant Material Design 3 color palette without external network calls.
 */
export function extractDominantColorsFromImage(
  imageUrl: string,
  maxColors = 5
): Promise<PaletteSwatch[]> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxDim = 96;
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
        const width = Math.max(1, Math.round((img.naturalWidth || 1) * scale));
        const height = Math.max(1, Math.round((img.naturalHeight || 1) * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const { data } = ctx.getImageData(0, 0, width, height);
        resolve(extractPaletteFromPixels(data, maxColors));
      } catch (err) {
        reject(err instanceof Error ? err : new Error('Could not read image pixels'));
      }
    };
    img.onerror = () => reject(new Error('Failed to load screenshot for palette extraction'));
    img.src = imageUrl;
  });
}
