import { useState } from 'react';
import { ArrowUpRight, Bookmark } from 'lucide-react';
import type { Orientation, UIPattern } from '../types/pattern';
import { PatternCard } from './PatternCard';
import { PatternThumbnail } from './PatternThumbnail';

interface TrendingViewProps {
  patterns: UIPattern[];
  onSelect: (pattern: UIPattern) => void;
  onToggleBookmark: (patternId: string) => void;
}

export function TrendingView({ patterns, onSelect, onToggleBookmark }: TrendingViewProps) {
  const [orientation, setOrientation] = useState<Orientation | 'All'>('All');

  const filtered = patterns.filter((p) => {
    if (orientation === 'All') return true;
    if (orientation === 'Both') return p.orientation === 'Both';
    return p.orientation === orientation || p.orientation === 'Both';
  });

  const spotlight = filtered.slice(0, 3);
  const rankedList = filtered;

  return (
    <div className="space-y-10">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-6 sm:flex-row sm:items-end dark:border-[#2A313C]">
        <div>
          <h1 className="text-balance font-[var(--font-display)] text-3xl font-bold tracking-tight text-[#111318] sm:text-4xl dark:text-[#E6EDF3]">
            Trending Top 50 Patterns
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#5F6368] dark:text-[#8B949E]">
            The 50 most saved mobile UI patterns across portrait and landscape viewports, pre-seeded locally for instant offline design critique.
          </p>
        </div>

        <div className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#ECEEF2] p-1 dark:bg-[#161B22]">
          {(['All', 'Portrait', 'Landscape'] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setOrientation(opt)}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                orientation === opt
                  ? 'bg-white text-[#111318] shadow-xs dark:bg-[#21262D] dark:text-[#E6EDF3]'
                  : 'text-[#5F6368] hover:text-[#111318] dark:text-[#8B949E]'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {spotlight.length > 0 && (
        <section aria-label="Top ranked spotlight" className="grid gap-5 md:grid-cols-3">
          {spotlight.map((pattern) => (
            <PatternCard
              key={pattern.id}
              pattern={pattern}
              onSelect={onSelect}
              onToggleBookmark={onToggleBookmark}
              showRank
            />
          ))}
        </section>
      )}

      <section aria-label="Complete ranked list" className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white dark:border-[#2A313C] dark:bg-[#161B22]">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-3.5 dark:border-[#2A313C]">
          <h2 className="font-[var(--font-display)] text-sm font-semibold text-[#111318] dark:text-[#E6EDF3]">
            Full Ranking Index
          </h2>
          <span className="font-mono text-xs text-[#5F6368] tabular-nums dark:text-[#8B949E]">
            {rankedList.length} patterns
          </span>
        </div>

        <div className="divide-y divide-[#ECEEF2] dark:divide-[#21262D]">
          {rankedList.map((pattern, index) => {
            const rank = pattern.trendingRank ?? index + 1;
            return (
              <div
                key={pattern.id}
                className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-[#F8F9FA] dark:hover:bg-[#1C2128]"
              >
                <span className="w-8 shrink-0 font-mono text-sm font-semibold text-[#254EDB] tabular-nums dark:text-[#7FA3FF]">
                  {String(rank).padStart(2, '0')}
                </span>

                <button
                  type="button"
                  onClick={() => onSelect(pattern)}
                  className="hidden h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-[#E5E7EB] sm:block dark:border-[#2A313C]"
                  aria-label={`Preview ${pattern.title}`}
                >
                  <PatternThumbnail screenshot={pattern.screenshots[0]} title={pattern.title} compact className="h-full w-full !p-0.5" />
                </button>

                <button
                  type="button"
                  onClick={() => onSelect(pattern)}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="truncate font-[var(--font-display)] text-sm font-semibold text-[#111318] dark:text-[#E6EDF3]">
                    {pattern.title}
                  </p>
                  <p className="truncate text-xs text-[#5F6368] dark:text-[#8B949E]">
                    <span>{pattern.category}</span>
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    <span>{pattern.appName}</span>
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    <span>{pattern.orientation}</span>
                  </p>
                </button>

                <span className="hidden shrink-0 font-mono text-xs text-[#5F6368] tabular-nums md:inline dark:text-[#8B949E]">
                  {pattern.savesCount.toLocaleString()} saves
                </span>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(pattern.id)}
                    aria-label={pattern.isBookmarked ? `Remove bookmark for ${pattern.title}` : `Bookmark ${pattern.title}`}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                      pattern.isBookmarked
                        ? 'text-[#254EDB] dark:text-[#7FA3FF]'
                        : 'text-[#8B949E] hover:bg-slate-200/70 hover:text-[#111318] dark:hover:bg-[#2A313C]'
                    }`}
                  >
                    <Bookmark className="h-4 w-4" fill={pattern.isBookmarked ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelect(pattern)}
                    aria-label={`Open ${pattern.title}`}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5F6368] hover:bg-slate-200/70 hover:text-[#111318] dark:text-[#8B949E] dark:hover:bg-[#2A313C]"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
