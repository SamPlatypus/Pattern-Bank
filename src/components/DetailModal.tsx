import { useEffect, useState } from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  FolderPlus,
  Grid3x3,
  Hand,
  MapPin,
  Maximize2,
  Minimize2,
  Plus,
  Scan,
  Trash2,
  X,
} from 'lucide-react';
import type { PatternCollection, UIPattern } from '../types/pattern';
import { AnnotationLayer, AnnotationNotesPanel } from './AnnotationLayer';
import { ColorPaletteStrip } from './ColorPaletteStrip';
import { OverlayGuides, type OverlayGuidesState } from './OverlayGuides';
import { PatternThumbnail } from './PatternThumbnail';

interface DetailModalProps {
  pattern: UIPattern | null;
  collections: PatternCollection[];
  onClose: () => void;
  onToggleBookmark: (patternId: string) => void;
  onAddTag: (patternId: string, rawTag: string) => void;
  onRemoveTag: (patternId: string, tag: string) => void;
  onSelectTagFilter: (tag: string) => void;
  onDeletePattern: (patternId: string) => void;
  onAddAnnotation: (patternId: string, screenshotId: string, xPct: number, yPct: number, note: string) => void;
  onUpdateAnnotation: (patternId: string, screenshotId: string, annotationId: string, note: string) => void;
  onDeleteAnnotation: (patternId: string, screenshotId: string, annotationId: string) => void;
  onTogglePatternInCollection: (collectionId: string, patternId: string) => void;
  onNotify?: (message: string) => void;
}

export function DetailModal({
  pattern,
  collections,
  onClose,
  onToggleBookmark,
  onAddTag,
  onRemoveTag,
  onSelectTagFilter,
  onDeletePattern,
  onAddAnnotation,
  onUpdateAnnotation,
  onDeleteAnnotation,
  onTogglePatternInCollection,
  onNotify,
}: DetailModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [overlays, setOverlays] = useState<OverlayGuidesState>({
    grid: false,
    safeArea: false,
    thumbZone: false,
  });
  const [annotateMode, setAnnotateMode] = useState(false);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [draftCoords, setDraftCoords] = useState<{ xPct: number; yPct: number } | null>(null);
  const [boardMenuOpen, setBoardMenuOpen] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
    setFullscreen(false);
    setNewTag('');
    setConfirmDelete(false);
    setAnnotateMode(false);
    setSelectedPinId(null);
    setDraftCoords(null);
    setBoardMenuOpen(false);
  }, [pattern?.id]);

  useEffect(() => {
    setSelectedPinId(null);
    setDraftCoords(null);
  }, [activeIndex]);

  useEffect(() => {
    if (!pattern) return;
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');
      if (e.key === 'Escape') {
        if (boardMenuOpen) setBoardMenuOpen(false);
        else if (draftCoords) setDraftCoords(null);
        else if (fullscreen) setFullscreen(false);
        else onClose();
      }
      if (isTyping) return;
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev + 1) % pattern.screenshots.length);
      }
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev - 1 + pattern.screenshots.length) % pattern.screenshots.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [pattern, fullscreen, draftCoords, boardMenuOpen, onClose]);

  if (!pattern) return null;

  const screenshots = pattern.screenshots;
  const activeShot = screenshots[Math.min(activeIndex, screenshots.length - 1)];
  const activeAnnotations = activeShot.annotations ?? [];

  const handleTagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTag.trim()) return;
    onAddTag(pattern.id, newTag);
    setNewTag('');
  };

  const toggleOverlay = (key: keyof OverlayGuidesState) => {
    setOverlays((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`relative flex w-full flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-2xl dark:border-[#2A313C] dark:bg-[#161B22] ${
          fullscreen ? 'h-[95vh] max-w-[96vw]' : 'max-h-[92vh] max-w-5xl'
        }`}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#E5E7EB] px-5 py-3.5 sm:px-6 dark:border-[#2A313C]">
          <div className="min-w-0">
            <p className="truncate text-xs text-[#5F6368] dark:text-[#8B949E]">
              <span>{pattern.category}</span>
              <span aria-hidden="true" className="mx-1.5">
                ·
              </span>
              <span>{pattern.orientation}</span>
              <span aria-hidden="true" className="mx-1.5">
                ·
              </span>
              <span>{pattern.appName}</span>
            </p>
            <h2
              id="detail-modal-title"
              className="truncate font-[var(--font-display)] text-lg font-bold text-[#111318] dark:text-[#E6EDF3]"
            >
              {pattern.title}
            </h2>
          </div>

          <div className="relative flex shrink-0 items-center gap-1.5">
            {collections.length > 0 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setBoardMenuOpen((prev) => !prev)}
                  aria-label="Add or remove from boards"
                  title="Add to board"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#5F6368] transition-colors hover:bg-slate-100 dark:border-[#2A313C] dark:text-[#8B949E] dark:hover:bg-[#21262D]"
                >
                  <FolderPlus className="h-4 w-4" />
                </button>
                {boardMenuOpen && (
                  <div className="absolute right-0 top-11 z-40 w-56 rounded-xl border border-[#E5E7EB] bg-white p-1.5 shadow-xl dark:border-[#2A313C] dark:bg-[#161B22]">
                    <p className="px-2.5 py-1.5 text-[11px] font-semibold text-[#5F6368] dark:text-[#8B949E]">
                      Save to Board
                    </p>
                    {collections.map((board) => {
                      const included = board.patternIds.includes(pattern.id);
                      return (
                        <button
                          key={board.id}
                          type="button"
                          onClick={() => onTogglePatternInCollection(board.id, pattern.id)}
                          className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-[#111318] hover:bg-slate-100 dark:text-[#E6EDF3] dark:hover:bg-[#21262D]"
                        >
                          <span className="truncate">{board.name}</span>
                          <span
                            className={`shrink-0 font-mono text-[10px] font-semibold ${
                              included ? 'text-[#254EDB] dark:text-[#7FA3FF]' : 'text-[#8B949E]'
                            }`}
                          >
                            {included ? 'Added' : 'Add'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => onToggleBookmark(pattern.id)}
              aria-label={pattern.isBookmarked ? 'Remove bookmark' : 'Bookmark pattern'}
              className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                pattern.isBookmarked
                  ? 'border-[#254EDB]/30 bg-[#254EDB]/10 text-[#254EDB] dark:border-[#7FA3FF]/40 dark:bg-[#7FA3FF]/15 dark:text-[#7FA3FF]'
                  : 'border-[#E5E7EB] text-[#5F6368] hover:bg-slate-100 dark:border-[#2A313C] dark:text-[#8B949E] dark:hover:bg-[#21262D]'
              }`}
            >
              <Bookmark className="h-4 w-4" fill={pattern.isBookmarked ? 'currentColor' : 'none'} />
            </button>
            <button
              type="button"
              onClick={() => setFullscreen((prev) => !prev)}
              aria-label={fullscreen ? 'Exit fullscreen gallery' : 'Expand fullscreen gallery'}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#5F6368] hover:bg-slate-100 dark:border-[#2A313C] dark:text-[#8B949E] dark:hover:bg-[#21262D]"
            >
              {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close detail view"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#5F6368] hover:bg-slate-100 dark:border-[#2A313C] dark:text-[#8B949E] dark:hover:bg-[#21262D]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className={`grid flex-1 overflow-y-auto ${fullscreen ? 'grid-cols-1' : 'lg:grid-cols-[1.25fr_1fr]'}`}>
          <div className="flex flex-col border-b border-[#E5E7EB] bg-[#F1F3F5] p-5 lg:border-b-0 lg:border-r dark:border-[#2A313C] dark:bg-[#0E1116]">
            {/* Gallery Inspector Toolbar */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleOverlay('grid')}
                  aria-pressed={overlays.grid}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    overlays.grid
                      ? 'border-[#254EDB] bg-[#254EDB] text-white dark:border-[#7FA3FF] dark:bg-[#7FA3FF] dark:text-[#0E1116]'
                      : 'border-[#D1D5DB] bg-white text-[#374151] hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9]'
                  }`}
                >
                  <Grid3x3 className="h-3.5 w-3.5" />
                  8dp Grid
                </button>
                <button
                  type="button"
                  onClick={() => toggleOverlay('safeArea')}
                  aria-pressed={overlays.safeArea}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    overlays.safeArea
                      ? 'border-[#254EDB] bg-[#254EDB] text-white dark:border-[#7FA3FF] dark:bg-[#7FA3FF] dark:text-[#0E1116]'
                      : 'border-[#D1D5DB] bg-white text-[#374151] hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9]'
                  }`}
                >
                  <Scan className="h-3.5 w-3.5" />
                  Safe Areas
                </button>
                <button
                  type="button"
                  onClick={() => toggleOverlay('thumbZone')}
                  aria-pressed={overlays.thumbZone}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    overlays.thumbZone
                      ? 'border-[#254EDB] bg-[#254EDB] text-white dark:border-[#7FA3FF] dark:bg-[#7FA3FF] dark:text-[#0E1116]'
                      : 'border-[#D1D5DB] bg-white text-[#374151] hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9]'
                  }`}
                >
                  <Hand className="h-3.5 w-3.5" />
                  Thumb Zone
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setAnnotateMode((prev) => !prev);
                  setDraftCoords(null);
                }}
                aria-pressed={annotateMode}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  annotateMode
                    ? 'border-amber-600 bg-amber-500 text-white'
                    : 'border-[#D1D5DB] bg-white text-[#374151] hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9]'
                }`}
              >
                <MapPin className="h-3.5 w-3.5" />
                {annotateMode ? 'Click Screenshot to Pin' : 'Annotate'}
              </button>
            </div>

            <div className="relative w-full overflow-hidden rounded-xl bg-[#ECEEF2] dark:bg-[#1C2128]">
              <div className={`relative w-full ${fullscreen ? 'h-[62vh]' : 'aspect-[4/3] min-h-[260px]'}`}>
                <PatternThumbnail
                  screenshot={activeShot}
                  title={pattern.title}
                  className="h-full w-full"
                />

                <OverlayGuides overlays={overlays} orientation={activeShot.orientation} />

                <AnnotationLayer
                  annotations={activeAnnotations}
                  annotateMode={annotateMode}
                  selectedPinId={selectedPinId}
                  draftCoords={draftCoords}
                  onSelectPin={setSelectedPinId}
                  onPlaceDraft={(xPct, yPct) => {
                    setDraftCoords({ xPct, yPct });
                    setSelectedPinId(null);
                  }}
                />
              </div>

              {screenshots.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((prev) => (prev - 1 + screenshots.length) % screenshots.length)}
                    aria-label="Previous screenshot"
                    className="absolute left-3 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-white/90 text-[#111318] shadow-sm transition-colors hover:bg-white dark:border-white/15 dark:bg-[#161B22]/90 dark:text-[#E6EDF3]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((prev) => (prev + 1) % screenshots.length)}
                    aria-label="Next screenshot"
                    className="absolute right-3 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-white/90 text-[#111318] shadow-sm transition-colors hover:bg-white dark:border-white/15 dark:bg-[#161B22]/90 dark:text-[#E6EDF3]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 text-xs text-[#5F6368] dark:text-[#8B949E]">
              <span className="truncate">{activeShot.caption}</span>
              <span className="shrink-0 font-mono tabular-nums">
                {activeIndex + 1} / {screenshots.length} · {activeShot.orientation}
              </span>
            </div>

            <AnnotationNotesPanel
              annotations={activeAnnotations}
              selectedPinId={selectedPinId}
              draftCoords={draftCoords}
              onSelectPin={setSelectedPinId}
              onSaveDraft={(note) => {
                if (!draftCoords) return;
                onAddAnnotation(pattern.id, activeShot.id, draftCoords.xPct, draftCoords.yPct, note);
                setDraftCoords(null);
              }}
              onCancelDraft={() => setDraftCoords(null)}
              onUpdateAnnotation={(annotationId, note) =>
                onUpdateAnnotation(pattern.id, activeShot.id, annotationId, note)
              }
              onDeleteAnnotation={(annotationId) => {
                onDeleteAnnotation(pattern.id, activeShot.id, annotationId);
                if (selectedPinId === annotationId) setSelectedPinId(null);
              }}
            />

            {screenshots.length > 1 && (
              <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                {screenshots.map((shot, idx) => (
                  <button
                    key={shot.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`View screenshot ${idx + 1}: ${shot.caption}`}
                    className={`w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                      idx === activeIndex
                        ? 'border-[#254EDB] dark:border-[#7FA3FF]'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <PatternThumbnail screenshot={shot} title={shot.caption} compact className="aspect-[4/3] w-full !p-1" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {!fullscreen && (
            <div className="flex flex-col gap-6 p-6">
              <section className="space-y-2">
                <h3 className="font-[var(--font-display)] text-sm font-semibold text-[#111318] dark:text-[#E6EDF3]">
                  Overview
                </h3>
                <p className="text-sm leading-relaxed text-[#374151] dark:text-[#C9D1D9]">
                  {pattern.description || 'No overview description provided.'}
                </p>
              </section>

              <ColorPaletteStrip screenshot={activeShot} onCopied={onNotify} />

              <section className="space-y-2 border-t border-[#E5E7EB] pt-5 dark:border-[#2A313C]">
                <h3 className="font-[var(--font-display)] text-sm font-semibold text-[#111318] dark:text-[#E6EDF3]">
                  Design Notes
                </h3>
                <p className="text-sm leading-relaxed text-[#374151] dark:text-[#C9D1D9]">
                  {pattern.designNotes || 'Capture spacing, elevation, and interaction rationale for this pattern.'}
                </p>
              </section>

              <section className="space-y-2 border-t border-[#E5E7EB] pt-5 dark:border-[#2A313C]">
                <h3 className="font-[var(--font-display)] text-sm font-semibold text-[#111318] dark:text-[#E6EDF3]">
                  Accessibility Tips
                </h3>
                <p className="text-sm leading-relaxed text-[#374151] dark:text-[#C9D1D9]">
                  {pattern.accessibilityTips || 'Ensure WCAG AA contrast ratios and >= 48dp touch targets.'}
                </p>
              </section>

              <section className="space-y-3 border-t border-[#E5E7EB] pt-5 dark:border-[#2A313C]">
                <div className="flex items-center justify-between">
                  <h3 className="font-[var(--font-display)] text-sm font-semibold text-[#111318] dark:text-[#E6EDF3]">
                    Tags
                  </h3>
                  <span className="font-mono text-xs text-[#5F6368] tabular-nums dark:text-[#8B949E]">
                    {pattern.tags.length} assigned
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {pattern.tags.map((tag) => (
                    <div
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-md border border-[#E5E7EB] bg-[#F8F9FA] px-2.5 py-1 text-xs text-[#374151] dark:border-[#2A313C] dark:bg-[#0E1116] dark:text-[#C9D1D9]"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelectTagFilter(tag);
                          onClose();
                        }}
                        className="hover:text-[#254EDB] dark:hover:text-[#7FA3FF]"
                      >
                        {tag}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveTag(pattern.id, tag)}
                        aria-label={`Remove tag ${tag}`}
                        className="ml-0.5 text-[#8B949E] hover:text-red-600 dark:hover:text-red-400"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  {pattern.tags.length === 0 && (
                    <span className="text-xs text-[#5F6368] dark:text-[#8B949E]">No tags added yet.</span>
                  )}
                </div>

                <form onSubmit={handleTagSubmit} className="flex gap-2">
                  <label htmlFor="detail-new-tag" className="sr-only">
                    Add custom tag
                  </label>
                  <input
                    id="detail-new-tag"
                    type="text"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="Add tag (e.g. sheet, spring)"
                    className="flex-1 rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#111318] placeholder:text-[#9CA3AF] focus:border-[#254EDB] focus:outline-none dark:border-[#30363D] dark:bg-[#0E1116] dark:text-[#E6EDF3]"
                  />
                  <button
                    type="submit"
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#111318] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#272B35] dark:bg-[#E6EDF3] dark:text-[#0E1116] dark:hover:bg-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </button>
                </form>
              </section>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] pt-5 dark:border-[#2A313C]">
                <span className="text-xs text-[#5F6368] dark:text-[#8B949E]">
                  Source: <span className="font-medium text-[#111318] dark:text-[#E6EDF3]">{pattern.appName}</span> · Stored offline
                </span>

                {pattern.isUserCreated &&
                  (confirmDelete ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="text-xs font-medium text-[#5F6368] hover:underline dark:text-[#8B949E]"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeletePattern(pattern.id);
                          onClose();
                        }}
                        className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                      >
                        Confirm Delete
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 hover:underline dark:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete pattern
                    </button>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
