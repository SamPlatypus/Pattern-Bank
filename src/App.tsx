import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Bookmark,
  CheckSquare,
  Columns2,
  FolderPlus,
  Moon,
  RotateCcw,
  Search,
  Sun,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { AddPatternModal } from './components/AddPatternModal';
import { AndroidCodeView } from './components/AndroidCodeView';
import { BoardsView } from './components/BoardsView';
import { CompareModal } from './components/CompareModal';
import { DetailModal } from './components/DetailModal';
import { Header, type AppTab } from './components/Header';
import { ImportExportModal } from './components/ImportExportModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { PatternCard } from './components/PatternCard';
import { TagsExplorerView } from './components/TagsExplorerView';
import { TrendingView } from './components/TrendingView';
import { SEED_PATTERNS } from './data/seedPatterns';
import {
  PATTERN_CATEGORIES,
  type Orientation,
  type PatternCategory,
  type PatternCollection,
  type UIPattern,
} from './types/pattern';
import {
  addAnnotationToScreenshot,
  addPatternsToCollection,
  batchAddTag,
  batchDeletePatterns,
  batchSetBookmark,
  createCollection,
  deleteTagGlobally,
  mergeTagsGlobally,
  removeAnnotationFromScreenshot,
  removePatternFromCollection,
  renameCollection,
  renameTagGlobally,
  updateAnnotationNote,
} from './utils/libraryTools';
import {
  addTagToPattern,
  filterPatterns,
  getTrendingPatterns,
  mergePatterns,
  removeTagFromPattern,
} from './utils/patternLogic';

const STORAGE_KEY = 'patternbank_patterns_v1';
const COLLECTIONS_KEY = 'patternbank_collections_v1';
const THEME_KEY = 'patternbank_theme_v1';

function buildSeedCollections(patterns: UIPattern[]): PatternCollection[] {
  const onboardingIds = patterns
    .filter((p) => p.category === 'Onboarding Flows')
    .slice(0, 3)
    .map((p) => p.id);
  if (onboardingIds.length === 0) return [];
  return [
    createCollection(
      'Onboarding Audit',
      'Curated starter board for comparing first-run welcome and permission patterns.',
      onboardingIds
    ),
  ];
}

function loadStoredPatterns(): UIPattern[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_PATTERNS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return (parsed as Array<Record<string, unknown>>).map(({ appUrl: _removed, ...rest }) => {
        void _removed;
        return rest as unknown as UIPattern;
      });
    }
    return SEED_PATTERNS;
  } catch {
    return SEED_PATTERNS;
  }
}

function loadStoredCollections(): PatternCollection[] {
  try {
    const raw = localStorage.getItem(COLLECTIONS_KEY);
    if (!raw) return buildSeedCollections(SEED_PATTERNS);
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as PatternCollection[];
    }
    return buildSeedCollections(SEED_PATTERNS);
  } catch {
    return buildSeedCollections(SEED_PATTERNS);
  }
}

export default function App() {
  const [patterns, setPatterns] = useState<UIPattern[]>(loadStoredPatterns);
  const [collections, setCollections] = useState<PatternCollection[]>(loadStoredCollections);
  const [activeTab, setActiveTab] = useState<AppTab>('library');
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<PatternCategory | 'All'>('All');
  const [selectedOrientation, setSelectedOrientation] = useState<Orientation | 'All'>('All');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  const [detailPatternId, setDetailPatternId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showIOModal, setShowIOModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Multi-select & batch actions state
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [batchTagInput, setBatchTagInput] = useState('');
  const [showBatchTagForm, setShowBatchTagForm] = useState(false);
  const [showBatchBoardMenu, setShowBatchBoardMenu] = useState(false);
  const [confirmBatchDelete, setConfirmBatchDelete] = useState(false);

  // Side-by-side comparison state
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage quota exceptions silently
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(patterns));
    } catch {
      setToast('Storage limit reached — remove large uploaded images to save changes.');
    }
  }, [patterns]);

  useEffect(() => {
    try {
      localStorage.setItem(COLLECTIONS_KEY, JSON.stringify(collections));
    } catch {
      // Ignore storage quota exceptions silently
    }
  }, [collections]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        setActiveTab('library');
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredPatterns = useMemo(
    () =>
      filterPatterns(patterns, {
        query,
        category: selectedCategory,
        orientation: selectedOrientation,
        tag: selectedTag,
        onlyBookmarked,
      }),
    [patterns, query, selectedCategory, selectedOrientation, selectedTag, onlyBookmarked]
  );

  const trendingTop50 = useMemo(() => getTrendingPatterns(patterns, 50), [patterns]);

  const activeDetailPattern = useMemo(
    () => patterns.find((p) => p.id === detailPatternId) ?? null,
    [patterns, detailPatternId]
  );

  const comparePatterns = useMemo(() => {
    const map = new Map(patterns.map((p) => [p.id, p]));
    return compareIds.map((id) => map.get(id)).filter((p): p is UIPattern => Boolean(p));
  }, [patterns, compareIds]);

  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedCategory !== 'All' ||
    selectedOrientation !== 'All' ||
    selectedTag !== null ||
    onlyBookmarked;

  const exitSelectionMode = () => {
    setSelectionMode(false);
    setSelectedIds(new Set());
    setShowBatchTagForm(false);
    setShowBatchBoardMenu(false);
    setConfirmBatchDelete(false);
    setBatchTagInput('');
  };

  const handleToggleSelect = (patternId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(patternId)) next.delete(patternId);
      else next.add(patternId);
      return next;
    });
    setConfirmBatchDelete(false);
  };

  const handleToggleBookmark = (patternId: string) => {
    setPatterns((prev) =>
      prev.map((p) =>
        p.id === patternId
          ? {
              ...p,
              isBookmarked: !p.isBookmarked,
              savesCount: p.isBookmarked ? Math.max(0, p.savesCount - 1) : p.savesCount + 1,
              updatedAt: new Date().toISOString(),
            }
          : p
      )
    );
  };

  const handleAddTag = (patternId: string, rawTag: string) => {
    setPatterns((prev) => prev.map((p) => (p.id === patternId ? addTagToPattern(p, rawTag) : p)));
    setToast(`Added tag "${rawTag.trim().toLowerCase()}".`);
  };

  const handleRemoveTag = (patternId: string, tag: string) => {
    setPatterns((prev) => prev.map((p) => (p.id === patternId ? removeTagFromPattern(p, tag) : p)));
  };

  const handleRenameTagGlobally = (oldTag: string, newTag: string) => {
    setPatterns((prev) => renameTagGlobally(prev, oldTag, newTag));
    if (selectedTag === oldTag) setSelectedTag(newTag.trim().toLowerCase().replace(/\s+/g, '-'));
    setToast(`Renamed tag "${oldTag}" to "${newTag.trim().toLowerCase()}".`);
  };

  const handleMergeTagGlobally = (sourceTag: string, targetTag: string) => {
    setPatterns((prev) => mergeTagsGlobally(prev, sourceTag, targetTag));
    if (selectedTag === sourceTag) setSelectedTag(targetTag);
    setToast(`Merged "${sourceTag}" into "${targetTag}".`);
  };

  const handleDeleteTagGlobally = (tag: string) => {
    setPatterns((prev) => deleteTagGlobally(prev, tag));
    if (selectedTag === tag) setSelectedTag(null);
    setToast(`Removed tag "${tag}" across library.`);
  };

  const handleAddAnnotation = (
    patternId: string,
    screenshotId: string,
    xPct: number,
    yPct: number,
    note: string
  ) => {
    setPatterns((prev) => addAnnotationToScreenshot(prev, patternId, screenshotId, xPct, yPct, note).patterns);
    setToast('Saved annotation pin.');
  };

  const handleUpdateAnnotation = (
    patternId: string,
    screenshotId: string,
    annotationId: string,
    note: string
  ) => {
    setPatterns((prev) => updateAnnotationNote(prev, patternId, screenshotId, annotationId, note));
    setToast('Updated annotation pin.');
  };

  const handleDeleteAnnotation = (
    patternId: string,
    screenshotId: string,
    annotationId: string
  ) => {
    setPatterns((prev) => removeAnnotationFromScreenshot(prev, patternId, screenshotId, annotationId));
    setToast('Removed annotation pin.');
  };

  const handleCreateBoard = (name: string, description: string) => {
    const board = createCollection(name, description);
    setCollections((prev) => [board, ...prev]);
    setToast(`Created board "${board.name}".`);
  };

  const handleRenameBoard = (collectionId: string, name: string, description: string) => {
    setCollections((prev) => renameCollection(prev, collectionId, name, description));
    setToast(`Updated board "${name}".`);
  };

  const handleDeleteBoard = (collectionId: string) => {
    setCollections((prev) => prev.filter((c) => c.id !== collectionId));
    setToast('Board deleted.');
  };

  const handleRemovePatternFromBoard = (collectionId: string, patternId: string) => {
    setCollections((prev) => removePatternFromCollection(prev, collectionId, patternId));
    setToast('Removed pattern from board.');
  };

  const handleTogglePatternInCollection = (collectionId: string, patternId: string) => {
    const target = collections.find((c) => c.id === collectionId);
    if (!target) return;
    const alreadyIn = target.patternIds.includes(patternId);
    setCollections((prev) =>
      alreadyIn
        ? removePatternFromCollection(prev, collectionId, patternId)
        : addPatternsToCollection(prev, collectionId, [patternId])
    );
    setToast(alreadyIn ? `Removed from "${target.name}".` : `Saved to "${target.name}".`);
  };

  const handleOpenCompare = (ids: string[]) => {
    const unique = Array.from(new Set(ids)).slice(0, 3);
    if (unique.length < 2) {
      setToast('Select 2 or 3 patterns to compare.');
      return;
    }
    setCompareIds(unique);
    setShowCompareModal(true);
  };

  const handleCreatePattern = (newPattern: UIPattern) => {
    setPatterns((prev) => [newPattern, ...prev]);
    setActiveTab('library');
    setSelectedCategory('All');
    setSelectedOrientation('All');
    setSelectedTag(null);
    setOnlyBookmarked(false);
    setToast(`Saved "${newPattern.title}" locally.`);
  };

  const handleDeletePattern = (patternId: string) => {
    setPatterns((prev) => prev.filter((p) => p.id !== patternId));
    setCollections((prev) =>
      prev.map((c) => ({ ...c, patternIds: c.patternIds.filter((id) => id !== patternId) }))
    );
    setCompareIds((prev) => prev.filter((id) => id !== patternId));
    setToast('Pattern deleted.');
  };

  const handleBatchBookmark = () => {
    if (selectedIds.size === 0) return;
    setPatterns((prev) => batchSetBookmark(prev, selectedIds, true));
    setToast(`Bookmarked ${selectedIds.size} patterns.`);
  };

  const handleBatchTagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchTagInput.trim() || selectedIds.size === 0) return;
    setPatterns((prev) => batchAddTag(prev, selectedIds, batchTagInput));
    setToast(`Added tag "${batchTagInput.trim().toLowerCase()}" to ${selectedIds.size} patterns.`);
    setBatchTagInput('');
    setShowBatchTagForm(false);
  };

  const handleBatchAddToBoard = (collectionId: string) => {
    const ids = Array.from(selectedIds);
    const board = collections.find((c) => c.id === collectionId);
    if (!board || ids.length === 0) return;
    setCollections((prev) => addPatternsToCollection(prev, collectionId, ids));
    setToast(`Added ${ids.length} patterns to "${board.name}".`);
    setShowBatchBoardMenu(false);
  };

  const handleBatchDelete = () => {
    const count = selectedIds.size;
    setPatterns((prev) => batchDeletePatterns(prev, selectedIds));
    setCollections((prev) =>
      prev.map((c) => ({ ...c, patternIds: c.patternIds.filter((id) => !selectedIds.has(id)) }))
    );
    exitSelectionMode();
    setToast(`Deleted ${count} patterns.`);
  };

  const handleImport = (
    incoming: UIPattern[],
    mode: 'merge' | 'replace',
    incomingCollections?: PatternCollection[]
  ) => {
    setPatterns((prev) => mergePatterns(prev, incoming, mode));
    if (incomingCollections && incomingCollections.length > 0) {
      setCollections((prev) => {
        if (mode === 'replace') return incomingCollections;
        const byId = new Map(prev.map((c) => [c.id, c]));
        for (const col of incomingCollections) byId.set(col.id, col);
        return Array.from(byId.values());
      });
    }
    const boardNote = incomingCollections?.length ? ` and ${incomingCollections.length} boards` : '';
    setToast(
      mode === 'replace'
        ? `Replaced library with ${incoming.length} patterns${boardNote}.`
        : `Imported ${incoming.length} patterns${boardNote}.`
    );
  };

  const handleClearFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setSelectedOrientation('All');
    setSelectedTag(null);
    setOnlyBookmarked(false);
  };

  const handleJumpToTag = (tag: string) => {
    setSelectedTag(tag);
    setSelectedCategory('All');
    setActiveTab('library');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] pb-24 text-[#111318] transition-colors md:pb-20 dark:bg-[#0E1116] dark:text-[#E6EDF3]">
      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab !== 'library' && selectionMode) exitSelectionMode();
        }}
        onOpenAdd={() => setShowAddModal(true)}
      />

      <main className="mx-auto max-w-[1360px] px-5 pt-8 sm:px-8">
        {activeTab === 'library' && (
          <div className="space-y-8">
            <section className="flex flex-col justify-between gap-6 border-b border-[#E5E7EB] pb-7 lg:flex-row lg:items-end dark:border-[#2A313C]">
              <div className="max-w-2xl">
                <h1 className="text-balance font-[var(--font-display)] text-3xl font-bold tracking-tight text-[#111318] sm:text-4xl dark:text-[#E6EDF3]">
                  Mobile UI Pattern Library
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-[#5F6368] sm:text-[15px] dark:text-[#8B949E]">
                  Offline reference archive across portrait and landscape orientations. Search patterns, inspect overlays &amp; contrast ratios, pin notes, curate boards, and export as JSON.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowIOModal(true)}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D1D5DB] bg-white px-3.5 text-sm font-medium text-[#111318] transition-colors hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3] dark:hover:bg-[#21262D]"
                >
                  <ArrowLeftRight className="h-4 w-4 text-[#5F6368] dark:text-[#8B949E]" />
                  Import / Export
                </button>
                <button
                  type="button"
                  onClick={() => setIsDark((prev) => !prev)}
                  aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D1D5DB] bg-white px-3.5 text-sm font-medium text-[#111318] transition-colors hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3] dark:hover:bg-[#21262D]"
                >
                  {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  {isDark ? 'Light' : 'Dark'}
                </button>
              </div>
            </section>

            <section aria-label="Search and filter controls" className="space-y-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B949E]" />
                  <label htmlFor="library-search" className="sr-only">
                    Search UI patterns, apps, or tags
                  </label>
                  <input
                    ref={searchInputRef}
                    id="library-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search patterns, apps, or tags..."
                    className="h-11 w-full rounded-xl border border-[#D1D5DB] bg-white pl-10 pr-4 text-sm text-[#111318] placeholder:text-[#9CA3AF] focus:border-[#254EDB] focus:outline-none dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1 rounded-lg bg-[#ECEEF2] p-1 dark:bg-[#161B22]">
                    {(['All', 'Portrait', 'Landscape'] as const).map((orient) => (
                      <button
                        key={orient}
                        type="button"
                        onClick={() => setSelectedOrientation(orient)}
                        className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                          selectedOrientation === orient
                            ? 'bg-white text-[#111318] shadow-xs dark:bg-[#21262D] dark:text-[#E6EDF3]'
                            : 'text-[#5F6368] hover:text-[#111318] dark:text-[#8B949E]'
                        }`}
                      >
                        {orient}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setOnlyBookmarked((prev) => !prev)}
                    aria-pressed={onlyBookmarked}
                    className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                      onlyBookmarked
                        ? 'border-[#254EDB] bg-[#254EDB]/10 text-[#254EDB] dark:border-[#7FA3FF] dark:bg-[#7FA3FF]/15 dark:text-[#7FA3FF]'
                        : 'border-[#D1D5DB] bg-white text-[#374151] hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9]'
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" fill={onlyBookmarked ? 'currentColor' : 'none'} />
                    Saved
                  </button>

                  <button
                    type="button"
                    onClick={() => (selectionMode ? exitSelectionMode() : setSelectionMode(true))}
                    aria-pressed={selectionMode}
                    className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                      selectionMode
                        ? 'border-[#111318] bg-[#111318] text-white dark:border-[#E6EDF3] dark:bg-[#E6EDF3] dark:text-[#0E1116]'
                        : 'border-[#D1D5DB] bg-white text-[#374151] hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9]'
                    }`}
                  >
                    <CheckSquare className="h-3.5 w-3.5" />
                    {selectionMode ? 'Done' : 'Select'}
                  </button>
                </div>
              </div>

              <div className="relative">
                <div className="flex gap-1.5 overflow-x-auto pb-1 pr-10 no-scrollbar" role="tablist" aria-label="Pattern categories">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === 'All'}
                    onClick={() => setSelectedCategory('All')}
                    className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      selectedCategory === 'All'
                        ? 'bg-[#111318] text-white dark:bg-[#E6EDF3] dark:text-[#0E1116]'
                        : 'border border-[#E5E7EB] bg-white text-[#374151] hover:border-[#C5CAD3] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#C9D1D9]'
                    }`}
                  >
                    All Categories
                  </button>
                  {PATTERN_CATEGORIES.map((category) => {
                    const active = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedCategory(category)}
                        className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? 'bg-[#111318] text-white dark:bg-[#E6EDF3] dark:text-[#0E1116]'
                            : 'border border-[#E5E7EB] bg-white text-[#374151] hover:border-[#C5CAD3] dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#C9D1D9]'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#F8F9FA] to-transparent dark:from-[#0E1116]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5F6368] dark:text-[#8B949E]">
                <div className="flex items-center gap-3">
                  <span className="font-mono tabular-nums">
                    Showing {filteredPatterns.length} of {patterns.length} patterns
                  </span>
                  {selectedTag && (
                    <button
                      type="button"
                      onClick={() => setSelectedTag(null)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#254EDB]/30 bg-[#254EDB]/10 px-2 py-0.5 font-medium text-[#254EDB] dark:border-[#7FA3FF]/40 dark:bg-[#7FA3FF]/15 dark:text-[#7FA3FF]"
                    >
                      Tag: {selectedTag}
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="inline-flex items-center gap-1 font-medium text-[#254EDB] hover:underline dark:text-[#7FA3FF]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Clear filters
                  </button>
                )}
              </div>
            </section>

            {filteredPatterns.length === 0 ? (
              <div className="rounded-2xl border border-[#E5E7EB] bg-white px-6 py-16 text-center dark:border-[#2A313C] dark:bg-[#161B22]">
                <h2 className="font-[var(--font-display)] text-lg font-semibold text-[#111318] dark:text-[#E6EDF3]">
                  No matching patterns found
                </h2>
                <p className="mt-1 text-sm text-[#5F6368] dark:text-[#8B949E]">
                  Try broadening your search terms, switching orientation, or adding a new local pattern.
                </p>
                <div className="mt-5 flex justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="rounded-lg border border-[#D1D5DB] px-4 py-2 text-sm font-medium text-[#374151] hover:bg-slate-50 dark:border-[#30363D] dark:text-[#C9D1D9]"
                  >
                    Reset Filters
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddModal(true)}
                    className="rounded-lg bg-[#254EDB] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D40B8]"
                  >
                    Add Pattern
                  </button>
                </div>
              </div>
            ) : (
              <section
                aria-label="Pattern library grid"
                data-testid="pattern-grid"
                className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              >
                {filteredPatterns.map((pattern) => (
                  <PatternCard
                    key={pattern.id}
                    pattern={pattern}
                    onSelect={(item) => setDetailPatternId(item.id)}
                    onToggleBookmark={handleToggleBookmark}
                    selectionMode={selectionMode}
                    isSelected={selectedIds.has(pattern.id)}
                    onToggleSelect={handleToggleSelect}
                  />
                ))}
              </section>
            )}
          </div>
        )}

        {activeTab === 'trending' && (
          <TrendingView
            patterns={trendingTop50}
            onSelect={(item) => setDetailPatternId(item.id)}
            onToggleBookmark={handleToggleBookmark}
          />
        )}

        {activeTab === 'boards' && (
          <BoardsView
            collections={collections}
            patterns={patterns}
            onCreateBoard={handleCreateBoard}
            onRenameBoard={handleRenameBoard}
            onDeleteBoard={handleDeleteBoard}
            onRemovePatternFromBoard={handleRemovePatternFromBoard}
            onInspectPattern={(id) => setDetailPatternId(id)}
            onComparePatterns={handleOpenCompare}
            onNotify={setToast}
          />
        )}

        {activeTab === 'tags' && (
          <TagsExplorerView
            patterns={patterns}
            onSelectTag={handleJumpToTag}
            onRenameTag={handleRenameTagGlobally}
            onMergeTag={handleMergeTagGlobally}
            onDeleteTag={handleDeleteTagGlobally}
          />
        )}

        {activeTab === 'android' && <AndroidCodeView />}
      </main>

      {/* Floating Batch Action Bar */}
      {selectionMode && selectedIds.size > 0 && (
        <div
          role="region"
          aria-label="Batch actions"
          className="fixed bottom-20 left-1/2 z-40 flex max-w-[calc(100vw-24px)] -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-2xl border border-[#2A313C] bg-[#111318] px-3.5 py-2.5 text-white shadow-2xl md:bottom-6 dark:border-[#30363D] dark:bg-[#E6EDF3] dark:text-[#0E1116]"
        >
          <span className="font-mono text-xs font-semibold tabular-nums pr-1">
            {selectedIds.size} selected
          </span>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowBatchTagForm((prev) => !prev);
                setShowBatchBoardMenu(false);
                setConfirmBatchDelete(false);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1.5 text-xs font-medium hover:bg-white/25 dark:bg-black/10 dark:hover:bg-black/20"
            >
              <Tag className="h-3.5 w-3.5" />
              Add Tag
            </button>
            {showBatchTagForm && (
              <form
                onSubmit={handleBatchTagSubmit}
                className="absolute bottom-11 left-0 flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white p-2 text-[#111318] shadow-xl dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#E6EDF3]"
              >
                <input
                  type="text"
                  autoFocus
                  value={batchTagInput}
                  onChange={(e) => setBatchTagInput(e.target.value)}
                  placeholder="tag name"
                  className="w-32 rounded-md border border-[#D1D5DB] bg-white px-2 py-1 text-xs focus:border-[#254EDB] focus:outline-none dark:border-[#30363D] dark:bg-[#0E1116]"
                />
                <button
                  type="submit"
                  className="rounded-md bg-[#254EDB] px-2.5 py-1 text-xs font-medium text-white"
                >
                  Apply
                </button>
              </form>
            )}
          </div>

          <button
            type="button"
            onClick={handleBatchBookmark}
            className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1.5 text-xs font-medium hover:bg-white/25 dark:bg-black/10 dark:hover:bg-black/20"
          >
            <Bookmark className="h-3.5 w-3.5" />
            Bookmark
          </button>

          {collections.length > 0 && (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowBatchBoardMenu((prev) => !prev);
                  setShowBatchTagForm(false);
                  setConfirmBatchDelete(false);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1.5 text-xs font-medium hover:bg-white/25 dark:bg-black/10 dark:hover:bg-black/20"
              >
                <FolderPlus className="h-3.5 w-3.5" />
                Board
              </button>
              {showBatchBoardMenu && (
                <div className="absolute bottom-11 left-0 w-48 rounded-xl border border-[#E5E7EB] bg-white p-1.5 text-[#111318] shadow-xl dark:border-[#2A313C] dark:bg-[#161B22] dark:text-[#E6EDF3]">
                  {collections.map((board) => (
                    <button
                      key={board.id}
                      type="button"
                      onClick={() => handleBatchAddToBoard(board.id)}
                      className="block w-full truncate rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-slate-100 dark:hover:bg-[#21262D]"
                    >
                      {board.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            disabled={selectedIds.size < 2 || selectedIds.size > 3}
            onClick={() => handleOpenCompare(Array.from(selectedIds))}
            title={selectedIds.size < 2 || selectedIds.size > 3 ? 'Select 2 or 3 patterns to compare' : 'Compare selected patterns'}
            className="inline-flex items-center gap-1 rounded-lg bg-[#254EDB] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#1D40B8] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Columns2 className="h-3.5 w-3.5" />
            Compare
          </button>

          {confirmBatchDelete ? (
            <button
              type="button"
              onClick={handleBatchDelete}
              className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-red-700"
            >
              Confirm Delete
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmBatchDelete(true)}
              className="inline-flex items-center gap-1 rounded-lg bg-red-500/20 px-2.5 py-1.5 text-xs font-medium text-red-200 hover:bg-red-500/35 dark:text-red-700"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          )}

          <button
            type="button"
            onClick={exitSelectionMode}
            aria-label="Cancel selection"
            className="rounded-lg p-1.5 hover:bg-white/15 dark:hover:bg-black/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab !== 'library' && selectionMode) exitSelectionMode();
        }}
      />

      <DetailModal
        pattern={activeDetailPattern}
        collections={collections}
        onClose={() => setDetailPatternId(null)}
        onToggleBookmark={handleToggleBookmark}
        onAddTag={handleAddTag}
        onRemoveTag={handleRemoveTag}
        onSelectTagFilter={handleJumpToTag}
        onDeletePattern={handleDeletePattern}
        onAddAnnotation={handleAddAnnotation}
        onUpdateAnnotation={handleUpdateAnnotation}
        onDeleteAnnotation={handleDeleteAnnotation}
        onTogglePatternInCollection={handleTogglePatternInCollection}
        onNotify={setToast}
      />

      <CompareModal
        patterns={comparePatterns}
        isOpen={showCompareModal}
        onClose={() => setShowCompareModal(false)}
        onRemoveFromCompare={(id) => setCompareIds((prev) => prev.filter((item) => item !== id))}
        onNotify={setToast}
      />

      <AddPatternModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onCreate={handleCreatePattern}
      />

      <ImportExportModal
        isOpen={showIOModal}
        patterns={patterns}
        collections={collections}
        onClose={() => setShowIOModal(false)}
        onImport={handleImport}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-36 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-[#111318] px-4 py-2.5 text-sm font-medium text-white shadow-lg md:bottom-20 dark:bg-[#E6EDF3] dark:text-[#0E1116]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
