import test from 'node:test';
import assert from 'node:assert/strict';
import type { UIPattern } from '../types/pattern';
import {
  addAnnotationToScreenshot,
  addPatternsToCollection,
  batchAddTag,
  batchDeletePatterns,
  batchSetBookmark,
  buildCollectionExportPayload,
  createCollection,
  deleteTagGlobally,
  mergeTagsGlobally,
  removeAnnotationFromScreenshot,
  removePatternFromCollection,
  renameCollection,
  renameTagGlobally,
  updateAnnotationNote,
} from './libraryTools';
import { buildExportPayload, validateAndParseImport } from './patternLogic';

function samplePatterns(): UIPattern[] {
  return [
    {
      id: 'pat-1',
      title: 'Wallet Onboarding',
      category: 'Onboarding Flows',
      orientation: 'Portrait',
      appName: 'FinFlow',
      appPlatform: 'Android',
      description: 'Clean steps.',
      designNotes: 'Use 8dp spacing.',
      accessibilityTips: 'Label progress steps.',
      tags: ['onboarding', 'cards', 'm3'],
      screenshots: [{ id: 's-1', caption: 'Welcome', orientation: 'Portrait', variant: 'onboarding-welcome' }],
      savesCount: 10,
      isBookmarked: false,
      isUserCreated: false,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    },
    {
      id: 'pat-2',
      title: 'Analytics Split',
      category: 'Dashboard Designs',
      orientation: 'Landscape',
      appName: 'PulseBI',
      appPlatform: 'Cross-Platform',
      description: 'Split metrics.',
      designNotes: 'Align KPIs.',
      accessibilityTips: 'Use tabular numerals.',
      tags: ['dashboard', 'cards', 'material-3'],
      screenshots: [{ id: 's-2', caption: 'Overview', orientation: 'Landscape', variant: 'dashboard-split' }],
      savesCount: 5,
      isBookmarked: true,
      isUserCreated: false,
      createdAt: '2026-01-02T00:00:00Z',
      updatedAt: '2026-01-02T00:00:00Z',
    },
  ];
}

test('renameTagGlobally, mergeTagsGlobally, and deleteTagGlobally update patterns cleanly', () => {
  const renamed = renameTagGlobally(samplePatterns(), 'cards', 'card-ui');
  assert.deepEqual(renamed[0].tags, ['onboarding', 'card-ui', 'm3']);
  assert.deepEqual(renamed[1].tags, ['dashboard', 'card-ui', 'material-3']);

  const merged = mergeTagsGlobally(renamed, 'm3', 'material-3');
  assert.ok(merged[0].tags.includes('material-3'));
  assert.ok(!merged[0].tags.includes('m3'));

  const deleted = deleteTagGlobally(merged, 'card-ui');
  assert.ok(!deleted[0].tags.includes('card-ui'));
  assert.ok(!deleted[1].tags.includes('card-ui'));
});

test('batch actions modify only targeted pattern IDs', () => {
  const target = new Set(['pat-1']);
  const bookmarked = batchSetBookmark(samplePatterns(), target, true);
  assert.equal(bookmarked[0].isBookmarked, true);
  assert.equal(bookmarked[0].savesCount, 11);
  assert.equal(bookmarked[1].isBookmarked, true);
  assert.equal(bookmarked[1].savesCount, 5);

  const tagged = batchAddTag(bookmarked, new Set(['pat-1', 'pat-2']), 'Q1 Audit');
  assert.ok(tagged[0].tags.includes('q1-audit'));
  assert.ok(tagged[1].tags.includes('q1-audit'));

  const remaining = batchDeletePatterns(tagged, target);
  assert.equal(remaining.length, 1);
  assert.equal(remaining[0].id, 'pat-2');
});

test('annotations CRUD clamps coordinates and round-trips through JSON export/import', () => {
  const { patterns: added, annotationId } = addAnnotationToScreenshot(
    samplePatterns(),
    'pat-1',
    's-1',
    -15,
    120,
    'Primary CTA sits inside thumb zone'
  );
  const pin = added[0].screenshots[0].annotations?.[0];
  assert.ok(pin);
  assert.equal(pin.xPct, 2);
  assert.equal(pin.yPct, 98);

  const updated = updateAnnotationNote(added, 'pat-1', 's-1', annotationId, 'Adjusted CTA height');
  assert.equal(updated[0].screenshots[0].annotations?.[0].note, 'Adjusted CTA height');

  const payload = buildExportPayload(updated);
  const parsed = validateAndParseImport(JSON.stringify(payload));
  assert.equal(parsed.valid, true);
  assert.equal(parsed.patterns[0].screenshots[0].annotations?.[0].note, 'Adjusted CTA height');

  const removed = removeAnnotationFromScreenshot(updated, 'pat-1', 's-1', annotationId);
  assert.equal(removed[0].screenshots[0].annotations?.length, 0);
});

test('collections CRUD and board JSON export round-trip cleanly', () => {
  const board = createCollection('Onboarding Audit', 'Top flows for Q2', ['pat-1']);
  const expanded = addPatternsToCollection([board], board.id, ['pat-1', 'pat-2']);
  assert.deepEqual(expanded[0].patternIds, ['pat-1', 'pat-2']);

  const renamed = renameCollection(expanded, board.id, 'Flow Benchmark');
  assert.equal(renamed[0].name, 'Flow Benchmark');

  const trimmed = removePatternFromCollection(renamed, board.id, 'pat-2');
  assert.deepEqual(trimmed[0].patternIds, ['pat-1']);

  const payload = buildCollectionExportPayload(trimmed[0], samplePatterns());
  assert.equal(payload.patternCount, 1);
  assert.equal(payload.collections?.[0].name, 'Flow Benchmark');

  const parsed = validateAndParseImport(JSON.stringify(payload));
  assert.equal(parsed.valid, true);
  assert.equal(parsed.collections?.[0].name, 'Flow Benchmark');
  assert.deepEqual(parsed.collections?.[0].patternIds, ['pat-1']);
});
