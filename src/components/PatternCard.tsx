import { Bookmark, Check } from 'lucide-react';
import type { UIPattern } from '../types/pattern';
import { PatternThumbnail } from './PatternThumbnail';

interface PatternCardProps {
  pattern: UIPattern;
  onSelect: (pattern: UIPattern) => void;
  onToggleBookmark: (patternId: string) => void;
  showRank?: boolean;
  selectionMode?: boolean;
  isSelected?: boolean;
  onToggleSelect?: (patternId: string) => void;
}

export function PatternCard({
  pattern,
  onSelect,
  onToggleBookmark,
  showRank = false,
  selectionMode = false,
  isSelected = false,
  onToggleSelect,
}: PatternCardProps) {
  const leadShot = pattern.screenshots[0];

  const handlePrimaryClick = () => {
    if (selectionMode && onToggleSelect) {
      onToggleSelect(pattern.id);
    } else {
      onSelect(pattern);
    }
  };

  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-white transition-colors duration-200 dark:bg-[#161B22] ${
        selectionMode && isSelected
          ? 'border-[#254EDB] ring-2 ring-[#254EDB]/25 dark:border-[#7FA3FF] dark:ring-[#7FA3FF]/25'
          : 'border-[#E5E7EB] hover:border-[#C5CAD3] dark:border-[#2A313C] dark:hover:border-[#424B5A]'
      }`}
    >
      <div className="relative">
        <button
          type="button"
          onClick={handlePrimaryClick}
          aria-label={selectionMode ? `${isSelected ? 'Deselect' : 'Select'} ${pattern.title}` : `Inspect ${pattern.title}`}
          className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
        >
          <PatternThumbnail
            screenshot={leadShot}
            title={pattern.title}
            compact
            className="aspect-[4/3] w-full"
          />
        </button>

        {selectionMode && (
          <button
            type="button"
            onClick={() => onToggleSelect?.(pattern.id)}
            aria-label={isSelected ? `Deselect ${pattern.title}` : `Select ${pattern.title}`}
            aria-pressed={isSelected}
            className={`absolute left-3 top-3 flex h-6 w-6 items-center justify-center rounded-md border-2 transition-colors ${
              isSelected
                ? 'border-[#254EDB] bg-[#254EDB] text-white dark:border-[#7FA3FF] dark:bg-[#7FA3FF] dark:text-[#0E1116]'
                : 'border-white/90 bg-black/35 text-transparent hover:bg-black/55'
            }`}
          >
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] text-[#5F6368] dark:text-[#8B949E]">
          <p className="min-w-0 truncate">
            {showRank && pattern.trendingRank ? (
              <>
                <span className="font-mono font-semibold text-[#254EDB] tabular-nums dark:text-[#7FA3FF]">
                  {String(pattern.trendingRank).padStart(2, '0')}
                </span>
                <span aria-hidden="true" className="mx-1">
                  ·
                </span>
              </>
            ) : null}
            <span>{pattern.category}</span>
            <span aria-hidden="true" className="mx-1">
              ·
            </span>
            <span>{pattern.orientation}</span>
          </p>
          <span className="shrink-0 font-mono tabular-nums text-[11px]">
            {pattern.screenshots.length} {pattern.screenshots.length === 1 ? 'screen' : 'screens'}
          </span>
        </div>

        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={handlePrimaryClick}
            className="text-left focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <h3 className="font-[var(--font-display)] text-[15px] font-semibold leading-snug text-[#111318] transition-colors group-hover:text-[#254EDB] dark:text-[#E6EDF3] dark:group-hover:text-[#7FA3FF]">
              {pattern.title}
            </h3>
          </button>

          <button
            type="button"
            onClick={() => onToggleBookmark(pattern.id)}
            aria-label={pattern.isBookmarked ? `Remove bookmark for ${pattern.title}` : `Bookmark ${pattern.title}`}
            className={`-mr-1.5 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-2 ${
              pattern.isBookmarked
                ? 'text-[#254EDB] dark:text-[#7FA3FF]'
                : 'text-[#8B949E] hover:bg-slate-100 hover:text-[#111318] dark:hover:bg-[#21262D] dark:hover:text-[#E6EDF3]'
            }`}
          >
            <Bookmark className="h-4 w-4" fill={pattern.isBookmarked ? 'currentColor' : 'none'} />
          </button>
        </div>

        <p className="mt-auto pt-1 text-xs text-[#5F6368] dark:text-[#8B949E]">
          <span>{pattern.appName}</span>
          <span aria-hidden="true" className="mx-1.5">
            ·
          </span>
          <span className="font-mono tabular-nums">{pattern.savesCount.toLocaleString()} saves</span>
        </p>
      </div>
    </article>
  );
}
