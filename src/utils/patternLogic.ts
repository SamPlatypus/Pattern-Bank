import {
  PATTERN_CATEGORIES,
  type ImportValidationResult,
  type Orientation,
  type PatternBankExportPayload,
  type PatternCategory,
  type PatternCollection,
  type PatternFilterState,
  type ScreenshotAnnotation,
  type UIPattern,
} from '../types/pattern';

export function normalizeTag(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-_]/g, '');
}

export function parseTagsInput(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(',')) {
    const tag = normalizeTag(part);
    if (tag && !seen.has(tag)) {
      seen.add(tag);
      result.push(tag);
    }
  }
  return result;
}

export function isValidCategory(value: unknown): value is PatternCategory {
  return typeof value === 'string' && (PATTERN_CATEGORIES as readonly string[]).includes(value);
}

export function isValidOrientation(value: unknown): value is Orientation {
  return value === 'Portrait' || value === 'Landscape' || value === 'Both';
}

export function filterPatterns(patterns: UIPattern[], filter: PatternFilterState): UIPattern[] {
  const q = filter.query.trim().toLowerCase();
  const activeTag = filter.tag ? normalizeTag(filter.tag) : null;

  return patterns.filter((pattern) => {
    if (filter.category !== 'All' && pattern.category !== filter.category) {
      return false;
    }

    if (filter.orientation !== 'All') {
      if (filter.orientation === 'Both') {
        if (pattern.orientation !== 'Both') return false;
      } else if (pattern.orientation !== filter.orientation && pattern.orientation !== 'Both') {
        return false;
      }
    }

    if (activeTag) {
      const hasTag = pattern.tags.some((t) => normalizeTag(t) === activeTag);
      if (!hasTag) return false;
    }

    if (filter.onlyBookmarked && !pattern.isBookmarked) {
      return false;
    }

    if (!q) return true;

    const haystack = [
      pattern.title,
      pattern.category,
      pattern.appName,
      pattern.orientation,
      pattern.description,
      pattern.designNotes,
      pattern.accessibilityTips,
      pattern.tags.join(' '),
    ]
      .join(' ')
      .toLowerCase();

    return q.split(/\s+/).every((token) => haystack.includes(token));
  });
}

export function getTrendingPatterns(patterns: UIPattern[], limit = 50): UIPattern[] {
  return [...patterns]
    .sort((a, b) => {
      const rankA = a.trendingRank ?? Number.MAX_SAFE_INTEGER;
      const rankB = b.trendingRank ?? Number.MAX_SAFE_INTEGER;
      if (rankA !== rankB) return rankA - rankB;
      return b.savesCount - a.savesCount;
    })
    .slice(0, limit);
}

export function getTagCounts(patterns: UIPattern[]): Array<{ tag: string; count: number }> {
  const map = new Map<string, number>();
  for (const pattern of patterns) {
    for (const raw of pattern.tags) {
      const tag = normalizeTag(raw);
      if (!tag) continue;
      map.set(tag, (map.get(tag) ?? 0) + 1);
    }
  }
  return Array.from(map.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function buildExportPayload(
  patterns: UIPattern[],
  collections?: PatternCollection[]
): PatternBankExportPayload {
  const payload: PatternBankExportPayload = {
    schemaVersion: 1,
    appName: 'PatternBank',
    exportedAt: new Date().toISOString(),
    patternCount: patterns.length,
    patterns,
  };
  if (collections && collections.length > 0) {
    payload.collections = collections;
  }
  return payload;
}

export function validateAndParseImport(rawJson: string): ImportValidationResult {
  const trimmed = rawJson.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please provide a JSON file or paste JSON content.', patterns: [], skippedCount: 0 };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { valid: false, error: 'Invalid JSON syntax. Check brackets, quotes, and commas.', patterns: [], skippedCount: 0 };
  }

  let rawList: unknown[] | null = null;
  if (Array.isArray(parsed)) {
    rawList = parsed;
  } else if (parsed && typeof parsed === 'object' && Array.isArray((parsed as Record<string, unknown>).patterns)) {
    rawList = (parsed as Record<string, unknown>).patterns as unknown[];
  }

  if (!rawList) {
    return {
      valid: false,
      error: 'Expected a PatternBank JSON object with a "patterns" array or a top-level array.',
      patterns: [],
      skippedCount: 0,
    };
  }

  const validPatterns: UIPattern[] = [];
  let skippedCount = 0;
  const now = new Date().toISOString();

  for (const item of rawList) {
    if (!item || typeof item !== 'object') {
      skippedCount++;
      continue;
    }
    const obj = item as Record<string, unknown>;
    const title = typeof obj.title === 'string' ? obj.title.trim() : '';
    if (!title || !isValidCategory(obj.category)) {
      skippedCount++;
      continue;
    }

    const orientation: Orientation = isValidOrientation(obj.orientation) ? obj.orientation : 'Portrait';
    const rawTags = Array.isArray(obj.tags) ? obj.tags.filter((t): t is string => typeof t === 'string') : [];
    const normalizedTags = Array.from(new Set(rawTags.map(normalizeTag).filter(Boolean)));

    const rawScreenshots = Array.isArray(obj.screenshots) ? obj.screenshots : [];
    const screenshots: UIPattern['screenshots'] = rawScreenshots
      .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
      .map((s, idx) => {
        const rawAnnotations = Array.isArray(s.annotations) ? s.annotations : [];
        const annotations: ScreenshotAnnotation[] = rawAnnotations
          .filter((a): a is Record<string, unknown> => Boolean(a && typeof a === 'object'))
          .map((a, aIdx) => ({
            id: typeof a.id === 'string' && a.id.trim() ? a.id.trim() : `imp-pin-${idx + 1}-${aIdx + 1}`,
            xPct: typeof a.xPct === 'number' ? Math.max(2, Math.min(98, Math.round(a.xPct * 10) / 10)) : 50,
            yPct: typeof a.yPct === 'number' ? Math.max(2, Math.min(98, Math.round(a.yPct * 10) / 10)) : 50,
            note: typeof a.note === 'string' ? a.note.trim() : '',
            createdAt: typeof a.createdAt === 'string' ? a.createdAt : now,
          }))
          .filter((a) => a.note.length > 0);

        return {
          id: typeof s.id === 'string' && s.id.trim() ? s.id.trim() : `imp-shot-${idx + 1}`,
          caption: typeof s.caption === 'string' && s.caption.trim() ? s.caption.trim() : `Screen ${idx + 1}`,
          orientation: (s.orientation === 'Landscape' ? 'Landscape' : 'Portrait') as 'Portrait' | 'Landscape',
          imageUrl: typeof s.imageUrl === 'string' ? s.imageUrl : undefined,
          variant: typeof s.variant === 'string' ? (s.variant as UIPattern['screenshots'][number]['variant']) : 'layout-bento',
          accentColor: typeof s.accentColor === 'string' ? s.accentColor : undefined,
          ...(annotations.length > 0 ? { annotations } : {}),
        };
      });

    if (screenshots.length === 0) {
      screenshots.push({
        id: `imp-default-${validPatterns.length + 1}`,
        caption: `${title} Overview`,
        orientation: orientation === 'Landscape' ? 'Landscape' : 'Portrait',
        variant: 'layout-bento',
      });
    }

    validPatterns.push({
      id: typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : `imported-${Date.now()}-${validPatterns.length}`,
      title,
      category: obj.category,
      orientation,
      appName: typeof obj.appName === 'string' && obj.appName.trim() ? obj.appName.trim() : 'Custom Reference',
      appPlatform:
        obj.appPlatform === 'Android' || obj.appPlatform === 'iOS' || obj.appPlatform === 'Cross-Platform'
          ? obj.appPlatform
          : 'Cross-Platform',
      description: typeof obj.description === 'string' ? obj.description : '',
      designNotes: typeof obj.designNotes === 'string' ? obj.designNotes : '',
      accessibilityTips: typeof obj.accessibilityTips === 'string' ? obj.accessibilityTips : '',
      tags: normalizedTags,
      screenshots,
      trendingRank: typeof obj.trendingRank === 'number' && obj.trendingRank > 0 ? Math.floor(obj.trendingRank) : undefined,
      savesCount: typeof obj.savesCount === 'number' && obj.savesCount >= 0 ? Math.floor(obj.savesCount) : 0,
      isBookmarked: Boolean(obj.isBookmarked),
      isUserCreated: obj.isUserCreated !== undefined ? Boolean(obj.isUserCreated) : true,
      createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : now,
      updatedAt: now,
    });
  }

  if (validPatterns.length === 0) {
    return {
      valid: false,
      error: 'No valid pattern entries found. Each pattern needs a "title" and a supported "category".',
      patterns: [],
      skippedCount,
    };
  }

  let parsedCollections: PatternCollection[] | undefined;
  if (
    parsed &&
    typeof parsed === 'object' &&
    !Array.isArray(parsed) &&
    Array.isArray((parsed as Record<string, unknown>).collections)
  ) {
    const rawCols = (parsed as Record<string, unknown>).collections as unknown[];
    const validCols: PatternCollection[] = [];
    for (const item of rawCols) {
      if (!item || typeof item !== 'object') continue;
      const col = item as Record<string, unknown>;
      const name = typeof col.name === 'string' ? col.name.trim() : '';
      if (!name) continue;
      const patternIds = Array.isArray(col.patternIds)
        ? Array.from(new Set(col.patternIds.filter((id): id is string => typeof id === 'string' && id.trim().length > 0)))
        : [];
      validCols.push({
        id: typeof col.id === 'string' && col.id.trim() ? col.id.trim() : `imp-board-${Date.now()}-${validCols.length}`,
        name,
        description: typeof col.description === 'string' ? col.description.trim() : '',
        patternIds,
        createdAt: typeof col.createdAt === 'string' ? col.createdAt : now,
        updatedAt: now,
      });
    }
    if (validCols.length > 0) {
      parsedCollections = validCols;
    }
  }

  return {
    valid: true,
    patterns: validPatterns,
    ...(parsedCollections ? { collections: parsedCollections } : {}),
    skippedCount,
  };
}

export function mergePatterns(existing: UIPattern[], incoming: UIPattern[], mode: 'merge' | 'replace'): UIPattern[] {
  if (mode === 'replace') {
    return incoming;
  }
  const byId = new Map<string, UIPattern>();
  for (const item of existing) {
    byId.set(item.id, item);
  }
  for (const item of incoming) {
    byId.set(item.id, item);
  }
  return Array.from(byId.values());
}

export function addTagToPattern(pattern: UIPattern, rawTag: string): UIPattern {
  const tag = normalizeTag(rawTag);
  if (!tag || pattern.tags.includes(tag)) return pattern;
  return {
    ...pattern,
    tags: [...pattern.tags, tag],
    updatedAt: new Date().toISOString(),
  };
}

export function removeTagFromPattern(pattern: UIPattern, targetTag: string): UIPattern {
  const normalized = normalizeTag(targetTag);
  return {
    ...pattern,
    tags: pattern.tags.filter((t) => normalizeTag(t) !== normalized),
    updatedAt: new Date().toISOString(),
  };
}
