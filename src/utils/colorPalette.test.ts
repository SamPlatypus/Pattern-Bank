import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateContrastRatio,
  colorDistance,
  evaluateContrast,
  extractPaletteFromPixels,
  findBestContrastPair,
  getContrastTextColor,
  getMockupPalette,
  hexToRgb,
  rgbToHex,
} from './colorPalette';

function makeRgba(blocks: Array<{ r: number; g: number; b: number; a?: number; count: number }>): Uint8ClampedArray {
  const arr: number[] = [];
  for (const block of blocks) {
    for (let i = 0; i < block.count; i++) {
      arr.push(block.r, block.g, block.b, block.a ?? 255);
    }
  }
  return new Uint8ClampedArray(arr);
}

test('rgbToHex and hexToRgb convert accurately and clamp bounds', () => {
  assert.equal(rgbToHex(37, 78, 219), '#254EDB');
  assert.equal(rgbToHex(-10, 300, 128), '#00FF80');
  assert.deepEqual(hexToRgb('#254EDB'), [37, 78, 219]);
  assert.equal(hexToRgb('invalid'), null);
});

test('getContrastTextColor selects readable ink for light and dark swatches', () => {
  assert.equal(getContrastTextColor(255, 255, 255), '#111318');
  assert.equal(getContrastTextColor(18, 22, 28), '#FFFFFF');
  assert.equal(getContrastTextColor(37, 78, 219), '#FFFFFF');
});

test('extractPaletteFromPixels returns dominant distinct swatches ignoring transparent pixels', () => {
  const pixels = makeRgba([
    { r: 245, g: 246, b: 248, count: 50 },
    { r: 37, g: 78, b: 219, count: 30 },
    { r: 17, g: 19, b: 24, count: 15 },
    { r: 255, g: 0, b: 0, a: 0, count: 100 }, // fully transparent must be ignored
  ]);

  const swatches = extractPaletteFromPixels(pixels, 3);
  assert.equal(swatches.length, 3);
  assert.ok(swatches[0].percentage >= swatches[1].percentage);
  assert.ok(colorDistance(swatches[0].rgb, swatches[1].rgb) >= 38);
  assert.ok(!swatches.some((s) => s.hex === '#FF0000'));
});

test('getMockupPalette returns dark surface palette for dark-mode variants and light palette otherwise', () => {
  const darkPalette = getMockupPalette({
    id: 'd1',
    caption: 'Dark Player',
    orientation: 'Portrait',
    variant: 'dark-player',
    accentColor: '#3B6EF5',
  });
  assert.equal(darkPalette.length, 5);
  assert.equal(darkPalette[0].hex, '#12161C');
  assert.equal(darkPalette[2].hex, '#3B6EF5');

  const lightPalette = getMockupPalette({
    id: 'l1',
    caption: 'Light Dashboard',
    orientation: 'Portrait',
    variant: 'dashboard-finance',
    accentColor: '#254EDB',
  });
  assert.equal(lightPalette[0].hex, '#FFFFFF');
  assert.equal(lightPalette[2].hex, '#254EDB');
});

test('calculateContrastRatio and evaluateContrast return accurate WCAG grades', () => {
  assert.equal(calculateContrastRatio('#000000', '#FFFFFF'), 21);
  const bw = evaluateContrast('#111318', '#FFFFFF');
  assert.equal(bw.grade, 'AAA');
  assert.equal(bw.aaNormal, true);
  assert.equal(bw.aaaNormal, true);
  assert.equal(bw.uiComponent, true);

  const low = evaluateContrast('#94A3B8', '#FFFFFF');
  assert.equal(low.aaNormal, false);
  assert.equal(low.aaLarge, false);
  assert.equal(low.grade, 'Fail');

  const mid = evaluateContrast('#254EDB', '#FFFFFF');
  assert.equal(mid.aaNormal, true);
  assert.ok(mid.ratio >= 4.5);
});

test('findBestContrastPair chooses the highest-contrast swatch pair', () => {
  const palette = getMockupPalette({
    id: 'p1',
    caption: 'Test',
    orientation: 'Portrait',
    variant: 'dashboard-finance',
    accentColor: '#254EDB',
  });
  const pair = findBestContrastPair(palette);
  assert.ok(pair !== null);
  assert.ok(calculateContrastRatio(pair[0], pair[1]) >= 15);
  assert.equal(findBestContrastPair(palette.slice(0, 1)), null);
});

