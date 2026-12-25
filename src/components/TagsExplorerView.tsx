import { useState } from 'react';
import { ArrowRight, Check, GitMerge, Pencil, Search, Trash2, X } from 'lucide-react';
import type { UIPattern } from '../types/pattern';
import { getTagCounts } from '../utils/patternLogic';

interface TagsExplorerViewProps {
  patterns: UIPattern[];
  onSelectTag: (tag: string) => void;
  onRenameTag: (oldTag: string, newTag: string) => void;
  onMergeTag: (sourceTag: string, targetTag: string) => void;
  onDeleteTag: (tag: string) => void;
}

export function TagsExplorerView({
  patterns,
  onSelectTag,
  onRenameTag,
  onMergeTag,
  onDeleteTag,
}: TagsExplorerViewProps) {
  const [search, setSearch] = useState('');
  const [editingTag, setEditingTag] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [mergingTag, setMergingTag] = useState<string | null>(null);
  const [mergeTarget, setMergeTarget] = useState('');
  const [confirmDeleteTag, setConfirmDeleteTag] = useState<string | null>(null);

  const allTags = getTagCounts(patterns);
  const filtered = allTags.filter((item) => item.tag.includes(search.trim().toLowerCase()));

  const startRename = (tag: string) => {
    setEditingTag(tag);
    setRenameValue(tag);
    setMergingTag(null);
    setConfirmDeleteTag(null);
  };

  const submitRename = (e: React.FormEvent, oldTag: string) => {
    e.preventDefault();
    if (!renameValue.trim()) return;
    onRenameTag(oldTag, renameValue.trim());
    setEditingTag(null);
    setRenameValue('');
  };

  const startMerge = (tag: string) => {
    const others = allTags.filter((t) => t.tag !== tag);
    setMergingTag(tag);
    setMergeTarget(others[0]?.tag ?? '');
    setEditingTag(null);
    setConfirmDeleteTag(null);
  };

  const submitMerge = (sourceTag: string) => {
    if (!mergeTarget || mergeTarget === sourceTag) return;
    onMergeTag(sourceTag, mergeTarget);
    setMergingTag(null);
    setMergeTarget('');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-6 sm:flex-row sm:items-end dark:border-[#2A313C]">
        <div>
          <h1 className="text-balance font-[var(--font-display)] text-3xl font-bold tracking-tight text-[#111318] sm:text-4xl dark:text-[#E6EDF3]">
            Tag Index
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#5F6368] dark:text-[#8B949E]">
            Browse, rename, merge, or clean up local tags across your collection. Select any tag to filter the Library grid.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B949E]" />
          <label htmlFor="tag-search-input" className="sr-only">
            Filter tags
          </label>
          <input
            id="tag-search-input"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tags..."
            className="w-full rounded-lg border border-[#D1D5DB] bg-white py-2 pl-9 pr-3 text-sm text-[#111318] focus:border-[#254EDB] focus:outline-none dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-12 text-center dark:border-[#2A313C] dark:bg-[#161B22]">
          <p className="text-sm font-medium text-[#111318] dark:text-[#E6EDF3]">No matching tags found.</p>
          <p className="mt-1 text-xs text-[#5F6368] dark:text-[#8B949E]">
            Try a different term or add custom tags from any pattern detail view.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map(({ tag, count }) => {
            const isEditing = editingTag === tag;
            const isMerging = mergingTag === tag;
            const isDeleting = confirmDeleteTag === tag;
            const mergeCandidates = allTags.filter((t) => t.tag !== tag);

            return (
              <div
                key={tag}
                className="flex flex-col gap-2.5 rounded-xl border border-[#E5E7EB] bg-white p-4 dark:border-[#2A313C] dark:bg-[#161B22]"
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectTag(tag)}
                    className="group min-w-0 flex-1 text-left"
                  >
                    <p className="truncate font-[var(--font-display)] text-sm font-semibold text-[#111318] group-hover:text-[#254EDB] dark:text-[#E6EDF3] dark:group-hover:text-[#7FA3FF]">
                      {tag}
                    </p>
                    <p className="font-mono text-xs text-[#5F6368] tabular-nums dark:text-[#8B949E]">
                      {count} {count === 1 ? 'pattern' : 'patterns'}
                    </p>
                  </button>

                  <div className="flex shrink-0 items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => startRename(tag)}
                      aria-label={`Rename tag ${tag}`}
                      title="Rename"
                      className="rounded-md p-1.5 text-[#5F6368] hover:bg-slate-100 hover:text-[#111318] dark:text-[#8B949E] dark:hover:bg-[#21262D] dark:hover:text-[#E6EDF3]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    {mergeCandidates.length > 0 && (
                      <button
                        type="button"
                        onClick={() => startMerge(tag)}
                        aria-label={`Merge tag ${tag}`}
                        title="Merge into another tag"
                        className="rounded-md p-1.5 text-[#5F6368] hover:bg-slate-100 hover:text-[#254EDB] dark:text-[#8B949E] dark:hover:bg-[#21262D] dark:hover:text-[#7FA3FF]"
                      >
                        <GitMerge className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDeleteTag(tag);
                        setEditingTag(null);
                        setMergingTag(null);
                      }}
                      aria-label={`Delete tag ${tag}`}
                      title="Delete globally"
                      className="rounded-md p-1.5 text-[#5F6368] hover:bg-red-50 hover:text-red-600 dark:text-[#8B949E] dark:hover:bg-red-950/40 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectTag(tag)}
                      aria-label={`Filter library by ${tag}`}
                      className="rounded-md p-1.5 text-[#8B949E] hover:text-[#254EDB] dark:hover:text-[#7FA3FF]"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {isEditing && (
                  <form onSubmit={(e) => submitRename(e, tag)} className="flex items-center gap-1.5 border-t border-[#E5E7EB] pt-2.5 dark:border-[#2A313C]">
                    <input
                      type="text"
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      autoFocus
                      aria-label={`New name for ${tag}`}
                      className="min-w-0 flex-1 rounded-md border border-[#D1D5DB] bg-white px-2 py-1 text-xs text-[#111318] focus:border-[#254EDB] focus:outline-none dark:border-[#30363D] dark:bg-[#0E1116] dark:text-[#E6EDF3]"
                    />
                    <button
                      type="submit"
                      aria-label="Confirm rename"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#254EDB] text-white"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingTag(null)}
                      aria-label="Cancel rename"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#D1D5DB] text-[#5F6368] dark:border-[#30363D] dark:text-[#8B949E]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </form>
                )}

                {isMerging && (
                  <div className="space-y-2 border-t border-[#E5E7EB] pt-2.5 dark:border-[#2A313C]">
                    <label htmlFor={`merge-target-${tag}`} className="block text-[11px] text-[#5F6368] dark:text-[#8B949E]">
                      Merge <span className="font-semibold text-[#111318] dark:text-[#E6EDF3]">{tag}</span> into:
                    </label>
                    <div className="flex items-center gap-1.5">
                      <select
                        id={`merge-target-${tag}`}
                        value={mergeTarget}
                        onChange={(e) => setMergeTarget(e.target.value)}
                        className="min-w-0 flex-1 rounded-md border border-[#D1D5DB] bg-white px-2 py-1 text-xs text-[#111318] focus:border-[#254EDB] focus:outline-none dark:border-[#30363D] dark:bg-[#0E1116] dark:text-[#E6EDF3]"
                      >
                        {mergeCandidates.map((c) => (
                          <option key={c.tag} value={c.tag}>
                            {c.tag} ({c.count})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => submitMerge(tag)}
                        className="rounded-md bg-[#254EDB] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#1D40B5]"
                      >
                        Merge
                      </button>
                      <button
                        type="button"
                        onClick={() => setMergingTag(null)}
                        aria-label="Cancel merge"
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#D1D5DB] text-[#5F6368] dark:border-[#30363D] dark:text-[#8B949E]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {isDeleting && (
                  <div className="flex items-center justify-between gap-2 border-t border-[#E5E7EB] pt-2.5 text-xs dark:border-[#2A313C]">
                    <span className="text-red-700 dark:text-red-400">
                      Remove from {count} {count === 1 ? 'pattern' : 'patterns'}?
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteTag(null)}
                        className="rounded-md px-2 py-1 text-xs text-[#5F6368] hover:bg-slate-100 dark:text-[#8B949E] dark:hover:bg-[#21262D]"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteTag(tag);
                          setConfirmDeleteTag(null);
                        }}
                        className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
