import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { UIPattern } from '../types/pattern';
import { ColorPaletteStrip } from './ColorPaletteStrip';
import { PatternThumbnail } from './PatternThumbnail';

interface CompareModalProps {
  patterns: UIPattern[];
  isOpen: boolean;
  onClose: () => void;
  onRemoveFromCompare: (patternId: string) => void;
  onNotify?: (message: string) => void;
}

export function CompareModal({
  patterns,
  isOpen,
  onClose,
  onRemoveFromCompare,
  onNotify,
}: CompareModalProps) {
  const [shotIndices, setShotIndices] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen || patterns.length === 0) return null;

  const gridCols = patterns.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2';

  const shiftShot = (pattern: UIPattern, delta: number) => {
    const len = pattern.screenshots.length;
    if (len <= 1) return;
    setShotIndices((prev) => ({
      ...prev,
      [pattern.id]: ((prev[pattern.id] ?? 0) + delta + len) % len,
    }));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 backdrop-blur-xs sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-[1360px] flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-2xl dark:border-[#2A313C] dark:bg-[#161B22]">
        <div className="flex items-center justify-between gap-4 border-b border-[#E5E7EB] px-5 py-4 sm:px-6 dark:border-[#2A313C]">
          <div>
            <h2
              id="compare-modal-title"
              className="font-[var(--font-display)] text-lg font-bold text-[#111318] dark:text-[#E6EDF3]"
            >
              Side-by-Side Comparison
            </h2>
            <p className="text-xs text-[#5F6368] dark:text-[#8B949E]">
              Comparing {patterns.length} patterns across layout, palette, design rationale, and accessibility notes.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison view"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#5F6368] hover:bg-slate-100 dark:border-[#2A313C] dark:text-[#8B949E] dark:hover:bg-[#21262D]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className={`grid min-w-0 flex-1 divide-y divide-[#E5E7EB] overflow-y-auto overflow-x-hidden lg:divide-x lg:divide-y-0 dark:divide-[#2A313C] ${gridCols}`}>
          {patterns.map((pattern) => {
            const shotIdx = Math.min(shotIndices[pattern.id] ?? 0, pattern.screenshots.length - 1);
            const activeShot = pattern.screenshots[shotIdx];

            return (
              <div key={pattern.id} className="flex min-w-0 flex-col gap-5 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[11px] text-[#5F6368] dark:text-[#8B949E]">
                      {pattern.category} · {pattern.orientation} · {pattern.appName}
                    </p>
                    <h3 className="truncate font-[var(--font-display)] text-base font-bold text-[#111318] dark:text-[#E6EDF3]">
                      {pattern.title}
                    </h3>
                  </div>
                  {patterns.length > 2 && (
                    <button
                      type="button"
                      onClick={() => onRemoveFromCompare(pattern.id)}
                      aria-label={`Remove ${pattern.title} from comparison`}
                      className="rounded-md p-1 text-[#8B949E] hover:bg-slate-100 hover:text-[#111318] dark:hover:bg-[#21262D] dark:hover:text-[#E6EDF3]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="relative overflow-hidden rounded-xl bg-[#ECEEF2] dark:bg-[#0E1116]">
                  <PatternThumbnail
                    screenshot={activeShot}
                    title={pattern.title}
                    compact
                    className="aspect-[4/3] w-full"
                  />
                  {pattern.screenshots.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => shiftShot(pattern, -1)}
                        aria-label={`Previous screenshot for ${pattern.title}`}
                        className="absolute left-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#111318] shadow-sm dark:bg-[#161B22]/90 dark:text-[#E6EDF3]"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => shiftShot(pattern, 1)}
                        aria-label={`Next screenshot for ${pattern.title}`}
                        className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#111318] shadow-sm dark:bg-[#161B22]/90 dark:text-[#E6EDF3]"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                      <span className="absolute bottom-2 right-2 rounded bg-[#111318]/80 px-1.5 py-0.5 font-mono text-[10px] text-white tabular-nums">
                        {shotIdx + 1}/{pattern.screenshots.length}
                      </span>
                    </>
                  )}
                </div>

                <ColorPaletteStrip screenshot={activeShot} compact onCopied={onNotify} />

                <div className="space-y-4 border-t border-[#E5E7EB] pt-4 text-xs leading-relaxed dark:border-[#2A313C]">
                  <div>
                    <h4 className="font-[var(--font-display)] font-semibold text-[#111318] dark:text-[#E6EDF3]">
                      Design Notes
                    </h4>
                    <p className="mt-1 text-[#374151] dark:text-[#C9D1D9]">
                      {pattern.designNotes || 'No design notes captured.'}
                    </p>
                  </div>

                  <div>
                    <h4 className="font-[var(--font-display)] font-semibold text-[#111318] dark:text-[#E6EDF3]">
                      Accessibility Tips
                    </h4>
                    <p className="mt-1 text-[#374151] dark:text-[#C9D1D9]">
                      {pattern.accessibilityTips || 'Ensure WCAG AA contrast and >= 48dp touch targets.'}
                    </p>
                  </div>

                  <div>
                    <h4 className="font-[var(--font-display)] font-semibold text-[#111318] dark:text-[#E6EDF3]">
                      Tags
                    </h4>
                    <p className="mt-1 font-mono text-[11px] text-[#5F6368] dark:text-[#8B949E]">
                      {pattern.tags.length > 0 ? pattern.tags.join(' · ') : 'None'}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
