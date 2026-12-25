import type {
  PatternBankExportPayload,
  PatternCollection,
  ScreenshotAnnotation,
  UIPattern,
} from '../types/pattern';
import { normalizeTag } from './patternLogic';

export function renameTagGlobally(
  patterns: UIPattern[],
  oldTag: string,
  rawNewTag: string
): UIPattern[] {
  const source = normalizeTag(oldTag);
  const target = normalizeTag(rawNewTag);
  if (!source || !target || source === target) return patterns;

  const now = new Date().toISOString();
  return patterns.map((pattern) => {
    const hasSource = pattern.tags.some((t) => normalizeTag(t) === source);
    if (!hasSource) return pattern;
    const deduped = Array.from(
      new Set(pattern.tags.map((t) => (normalizeTag(t) === source ? target : normalizeTag(t))).filter(Boolean))
    );
    return { ...pattern, tags: deduped, updatedAt: now };
  });
}

export function mergeTagsGlobally(
  patterns: UIPattern[],
  sourceTag: string,
  targetTag: string
): UIPattern[] {
  return renameTagGlobally(patterns, sourceTag, targetTag);
}

export function deleteTagGlobally(patterns: UIPattern[], targetTag: string): UIPattern[] {
  const target = normalizeTag(targetTag);
  if (!target) return patterns;
  const now = new Date().toISOString();
  return patterns.map((pattern) => {
    const nextTags = pattern.tags.filter((t) => normalizeTag(t) !== target);
    if (nextTags.length === pattern.tags.length) return pattern;
    return { ...pattern, tags: nextTags, updatedAt: now };
  });
}

export function batchSetBookmark(
  patterns: UIPattern[],
  ids: Set<string>,
  bookmarked: boolean
): UIPattern[] {
  if (ids.size === 0) return patterns;
  const now = new Date().toISOString();
  return patterns.map((pattern) => {
    if (!ids.has(pattern.id) || pattern.isBookmarked === bookmarked) return pattern;
    return {
      ...pattern,
      isBookmarked: bookmarked,
      savesCount: bookmarked ? pattern.savesCount + 1 : Math.max(0, pattern.savesCount - 1),
      updatedAt: now,
    };
  });
}

export function batchAddTag(
  patterns: UIPattern[],
  ids: Set<string>,
  rawTag: string
): UIPattern[] {
  const tag = normalizeTag(rawTag);
  if (!tag || ids.size === 0) return patterns;
  const now = new Date().toISOString();
  return patterns.map((pattern) => {
    if (!ids.has(pattern.id) || pattern.tags.some((t) => normalizeTag(t) === tag)) {
      return pattern;
    }
    return { ...pattern, tags: [...pattern.tags, tag], updatedAt: now };
  });
}

export function batchDeletePatterns(patterns: UIPattern[], ids: Set<string>): UIPattern[] {
  if (ids.size === 0) return patterns;
  return patterns.filter((pattern) => !ids.has(pattern.id));
}

export function addAnnotationToScreenshot(
  patterns: UIPattern[],
  patternId: string,
  screenshotId: string,
  xPct: number,
  yPct: number,
  note: string
): { patterns: UIPattern[]; annotationId: string } {
  const clampedX = Math.max(2, Math.min(98, Math.round(xPct * 10) / 10));
  const clampedY = Math.max(2, Math.min(98, Math.round(yPct * 10) / 10));
  const annotationId = `pin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const now = new Date().toISOString();
  const nextAnnotation: ScreenshotAnnotation = {
    id: annotationId,
    xPct: clampedX,
    yPct: clampedY,
    note: note.trim(),
    createdAt: now,
  };

  const nextPatterns = patterns.map((pattern) => {
    if (pattern.id !== patternId) return pattern;
    return {
      ...pattern,
      updatedAt: now,
      screenshots: pattern.screenshots.map((shot) => {
        if (shot.id !== screenshotId) return shot;
        return { ...shot, annotations: [...(shot.annotations ?? []), nextAnnotation] };
      }),
    };
  });

  return { patterns: nextPatterns, annotationId };
}

export function updateAnnotationNote(
  patterns: UIPattern[],
  patternId: string,
  screenshotId: string,
  annotationId: string,
  note: string
): UIPattern[] {
  const now = new Date().toISOString();
  return patterns.map((pattern) => {
    if (pattern.id !== patternId) return pattern;
    return {
      ...pattern,
      updatedAt: now,
      screenshots: pattern.screenshots.map((shot) => {
        if (shot.id !== screenshotId) return shot;
        return {
          ...shot,
          annotations: (shot.annotations ?? []).map((pin) =>
            pin.id === annotationId ? { ...pin, note: note.trim() } : pin
          ),
        };
      }),
    };
  });
}

export function removeAnnotationFromScreenshot(
  patterns: UIPattern[],
  patternId: string,
  screenshotId: string,
  annotationId: string
): UIPattern[] {
  const now = new Date().toISOString();
  return patterns.map((pattern) => {
    if (pattern.id !== patternId) return pattern;
    return {
      ...pattern,
      updatedAt: now,
      screenshots: pattern.screenshots.map((shot) => {
        if (shot.id !== screenshotId) return shot;
        return {
          ...shot,
          annotations: (shot.annotations ?? []).filter((pin) => pin.id !== annotationId),
        };
      }),
    };
  });
}

export function createCollection(name: string, description = '', patternIds: string[] = []): PatternCollection {
  const now = new Date().toISOString();
  return {
    id: `board-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: name.trim(),
    description: description.trim(),
    patternIds: Array.from(new Set(patternIds)),
    createdAt: now,
    updatedAt: now,
  };
}

export function addPatternsToCollection(
  collections: PatternCollection[],
  collectionId: string,
  patternIds: string[]
): PatternCollection[] {
  const now = new Date().toISOString();
  return collections.map((col) => {
    if (col.id !== collectionId) return col;
    return {
      ...col,
      patternIds: Array.from(new Set([...col.patternIds, ...patternIds])),
      updatedAt: now,
    };
  });
}

export function removePatternFromCollection(
  collections: PatternCollection[],
  collectionId: string,
  patternId: string
): PatternCollection[] {
  const now = new Date().toISOString();
  return collections.map((col) => {
    if (col.id !== collectionId) return col;
    return {
      ...col,
      patternIds: col.patternIds.filter((id) => id !== patternId),
      updatedAt: now,
    };
  });
}

export function renameCollection(
  collections: PatternCollection[],
  collectionId: string,
  name: string,
  description?: string
): PatternCollection[] {
  const cleanName = name.trim();
  if (!cleanName) return collections;
  const now = new Date().toISOString();
  return collections.map((col) =>
    col.id === collectionId
      ? {
          ...col,
          name: cleanName,
          description: description !== undefined ? description.trim() : col.description,
          updatedAt: now,
        }
      : col
  );
}

export function buildCollectionExportPayload(
  collection: PatternCollection,
  allPatterns: UIPattern[]
): PatternBankExportPayload {
  const memberIds = new Set(collection.patternIds);
  const subset = allPatterns.filter((p) => memberIds.has(p.id));
  return {
    schemaVersion: 1,
    appName: 'PatternBank',
    exportedAt: new Date().toISOString(),
    patternCount: subset.length,
    patterns: subset,
    collections: [collection],
  };
}
