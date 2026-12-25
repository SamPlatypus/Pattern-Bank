import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addTagToPattern,
  buildExportPayload,
  filterPatterns,
  getTagCounts,
  getTrendingPatterns,
  mergePatterns,
  normalizeTag,
  parseTagsInput,
  removeTagFromPattern,
  validateAndParseImport,
} from './patternLogic';
import { SEED_PATTERNS } from '../data/seedPatterns';
import { PATTERN_CATEGORIES } from '../types/pattern';

test('seed catalog contains exactly 50 patterns spanning all 11 required categories', () => {
  assert.equal(SEED_PATTERNS.length, 50);
  const categoriesPresent = new Set(SEED_PATTERNS.map((p) => p.category));
  assert.equal(categoriesPresent.size, 11);
  for (const cat of PATTERN_CATEGORIES) {
    assert.ok(categoriesPresent.has(cat), `Missing category: ${cat}`);
  }
});

test('tag normalization and parsing deduplicate cleanly', () => {
  assert.equal(normalizeTag('  Bottom Sheet!! '), 'bottom-sheet');
  assert.deepEqual(parseTagsInput('OLED, dark theme, oled,  Thumb Zone '), ['oled', 'dark-theme', 'thumb-zone']);
});

test('filterPatterns filters by query, category, orientation, and tag accurately', () => {
  const onboarding = filterPatterns(SEED_PATTERNS, {
    query: '',
    category: 'Onboarding Flows',
    orientation: 'All',
    tag: null,
    onlyBookmarked: false,
  });
  assert.ok(onboarding.length >= 4);
  assert.ok(onboarding.every((p) => p.category === 'Onboarding Flows'));

  const landscape = filterPatterns(SEED_PATTERNS, {
    query: '',
    category: 'All',
    orientation: 'Landscape',
    tag: null,
    onlyBookmarked: false,
  });
  assert.ok(landscape.length >= 10);
  assert.ok(landscape.every((p) => p.orientation === 'Landscape' || p.orientation === 'Both'));

  const byTag = filterPatterns(SEED_PATTERNS, {
    query: '',
    category: 'All',
    orientation: 'All',
    tag: 'foldable',
    onlyBookmarked: false,
  });
  assert.ok(byTag.length >= 1);
  assert.ok(byTag.some((p) => p.id === 'pat-05'));

  const byQuery = filterPatterns(SEED_PATTERNS, {
    query: 'sparkline mercury',
    category: 'All',
    orientation: 'All',
    tag: null,
    onlyBookmarked: false,
  });
  assert.equal(byQuery.length, 1);
  assert.equal(byQuery[0].appName, 'Mercury');
});

test('getTrendingPatterns returns top 50 sorted strictly by rank', () => {
  const trending = getTrendingPatterns(SEED_PATTERNS, 50);
  assert.equal(trending.length, 50);
  assert.equal(trending[0].trendingRank, 1);
  assert.equal(trending[49].trendingRank, 50);
});

test('JSON export and import round-trip preserves valid patterns', () => {
  const sample = SEED_PATTERNS.slice(0, 3);
  const payload = buildExportPayload(sample);
  const serialized = JSON.stringify(payload);
  const result = validateAndParseImport(serialized);

  assert.equal(result.valid, true);
  assert.equal(result.patterns.length, 3);
  assert.equal(result.skippedCount, 0);
  assert.equal(result.patterns[0].title, sample[0].title);
});

test('validateAndParseImport rejects malformed JSON and invalid categories', () => {
  const badSyntax = validateAndParseImport('{not valid json');
  assert.equal(badSyntax.valid, false);
  assert.ok(badSyntax.error);

  const badCategory = validateAndParseImport(JSON.stringify([{ title: 'Test', category: 'Unknown Category' }]));
  assert.equal(badCategory.valid, false);
  assert.equal(badCategory.skippedCount, 1);
});

test('mergePatterns supports merge deduplication and full replace', () => {
  const firstTwo = SEED_PATTERNS.slice(0, 2);
  const modified = { ...firstTwo[0], title: 'Updated Title' };
  const third = SEED_PATTERNS[2];

  const merged = mergePatterns(firstTwo, [modified, third], 'merge');
  assert.equal(merged.length, 3);
  assert.equal(merged.find((p) => p.id === firstTwo[0].id)?.title, 'Updated Title');

  const replaced = mergePatterns(firstTwo, [third], 'replace');
  assert.equal(replaced.length, 1);
  assert.equal(replaced[0].id, third.id);
});

test('addTagToPattern and removeTagFromPattern manage tags cleanly', () => {
  const base = SEED_PATTERNS[0];
  const withTag = addTagToPattern(base, 'My Custom Tag');
  assert.ok(withTag.tags.includes('my-custom-tag'));
  const deduped = addTagToPattern(withTag, 'my-custom-tag');
  assert.equal(deduped.tags.filter((t) => t === 'my-custom-tag').length, 1);
  const removed = removeTagFromPattern(withTag, 'my-custom-tag');
  assert.ok(!removed.tags.includes('my-custom-tag'));
});

test('validateAndParseImport strips legacy external appUrl fields for offline safety', () => {
  const legacyPayload = JSON.stringify([
    {
      title: 'Legacy Entry',
      category: 'Onboarding Flows',
      appName: 'Reference App',
      appUrl: 'https://example.com/external',
    },
  ]);
  const result = validateAndParseImport(legacyPayload);
  assert.equal(result.valid, true);
  assert.equal('appUrl' in result.patterns[0], false);
});

test('getTagCounts returns descending frequency sorted list', () => {
  const counts = getTagCounts(SEED_PATTERNS);
  assert.ok(counts.length > 20);
  for (let i = 1; i < counts.length; i++) {
    assert.ok(counts[i - 1].count >= counts[i].count);
  }
});
