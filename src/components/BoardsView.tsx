import { useState } from 'react';
import {
  Check,
  Columns2,
  Download,
  FolderPlus,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import type { PatternCollection, UIPattern } from '../types/pattern';
import { buildCollectionExportPayload } from '../utils/libraryTools';
import { PatternThumbnail } from './PatternThumbnail';

interface BoardsViewProps {
  collections: PatternCollection[];
  patterns: UIPattern[];
  onCreateBoard: (name: string, description: string) => void;
  onRenameBoard: (collectionId: string, name: string, description: string) => void;
  onDeleteBoard: (collectionId: string) => void;
  onRemovePatternFromBoard: (collectionId: string, patternId: string) => void;
  onInspectPattern: (patternId: string) => void;
  onComparePatterns: (patternIds: string[]) => void;
  onNotify?: (message: string) => void;
}

export function BoardsView({
  collections,
  patterns,
  onCreateBoard,
  onRenameBoard,
  onDeleteBoard,
  onRemovePatternFromBoard,
  onInspectPattern,
  onComparePatterns,
  onNotify,
}: BoardsViewProps) {
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [selectedBoardId, setSelectedBoardId] = useState<string | null>(collections[0]?.id ?? null);
  const [editingBoardId, setEditingBoardId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const patternById = new Map(patterns.map((p) => [p.id, p]));
  const activeBoard =
    collections.find((c) => c.id === selectedBoardId) ?? collections[0] ?? null;
  const activeMembers = activeBoard
    ? activeBoard.patternIds
        .map((id) => patternById.get(id))
        .filter((p): p is UIPattern => Boolean(p))
    : [];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreateBoard(newName.trim(), newDesc.trim());
    setNewName('');
    setNewDesc('');
  };

  const handleExportBoard = (board: PatternCollection) => {
    const payload = buildCollectionExportPayload(board, patterns);
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const slug = board.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'board';
    link.download = `patternbank-board-${slug}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    onNotify?.(`Exported board "${board.name}" (${payload.patternCount} patterns).`);
  };

  const startEdit = (board: PatternCollection) => {
    setEditingBoardId(board.id);
    setEditName(board.name);
    setEditDesc(board.description);
    setConfirmDeleteId(null);
  };

  const saveEdit = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (!editName.trim()) return;
    onRenameBoard(id, editName.trim(), editDesc.trim());
    setEditingBoardId(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-6 lg:flex-row lg:items-end dark:border-[#2A313C]">
        <div>
          <h1 className="text-balance font-[var(--font-display)] text-3xl font-bold tracking-tight text-[#111318] sm:text-4xl dark:text-[#E6EDF3]">
            Boards
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#5F6368] dark:text-[#8B949E]">
            Group patterns into project-specific collections, compare shortlisted screens side by side, and export individual boards as JSON.
          </p>
        </div>

        <form onSubmit={handleCreate} className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label htmlFor="new-board-name" className="sr-only">
            New board name
          </label>
          <input
            id="new-board-name"
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New board name..."
            className="h-10 rounded-lg border border-[#D1D5DB] bg-white px-3 text-sm text-[#111318] placeholder:text-[#9CA3AF] focus:border-[#254EDB] focus:outline-none sm:w-48 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
          />
          <label htmlFor="new-board-desc" className="sr-only">
            Board description (optional)
          </label>
          <input
            id="new-board-desc"
            type="text"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Optional note..."
            className="h-10 rounded-lg border border-[#D1D5DB] bg-white px-3 text-sm text-[#111318] placeholder:text-[#9CA3AF] focus:border-[#254EDB] focus:outline-none sm:w-48 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
          />
          <button
            type="submit"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#254EDB] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1D40B8] dark:bg-[#3B6EF5] dark:hover:bg-[#5280FA]"
          >
            <FolderPlus className="h-4 w-4" />
            Create Board
          </button>
        </form>
      </div>

      {collections.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E7EB] bg-white px-6 py-16 text-center dark:border-[#2A313C] dark:bg-[#161B22]">
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-[#111318] dark:text-[#E6EDF3]">
            No boards yet
          </h2>
          <p className="mt-1 text-sm text-[#5F6368] dark:text-[#8B949E]">
            Create a board above, then save patterns from any detail view or via multi-select in the Library.
          </p>
        </div>
      ) : (
        <div className="grid min-w-0 gap-6 lg:grid-cols-[300px_1fr]">
          {/* Sidebar board list */}
          <aside className="min-w-0 space-y-2" aria-label="Saved boards">
            {collections.map((board) => {
              const count = board.patternIds.filter((id) => patternById.has(id)).length;
              const isActive = activeBoard?.id === board.id;
              return (
                <button
                  key={board.id}
                  type="button"
                  onClick={() => {
                    setSelectedBoardId(board.id);
                    setEditingBoardId(null);
                    setConfirmDeleteId(null);
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                    isActive
                      ? 'border-[#254EDB] bg-[#254EDB]/5 dark:border-[#7FA3FF] dark:bg-[#7FA3FF]/10'
                      : 'border-[#E5E7EB] bg-white hover:border-[#C5CAD3] dark:border-[#2A313C] dark:bg-[#161B22] dark:hover:border-[#424B5A]'
                  }`}
                >
                  <div className="min-w-0">
                    <p
                      className={`truncate font-[var(--font-display)] text-sm font-semibold ${
                        isActive ? 'text-[#254EDB] dark:text-[#7FA3FF]' : 'text-[#111318] dark:text-[#E6EDF3]'
                      }`}
                    >
                      {board.name}
                    </p>
                    {board.description && (
                      <p className="truncate text-xs text-[#5F6368] dark:text-[#8B949E]">
                        {board.description}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 font-mono text-xs text-[#5F6368] tabular-nums dark:text-[#8B949E]">
                    {count}
                  </span>
                </button>
              );
            })}
          </aside>

          {/* Active board detail */}
          {activeBoard && (
            <section className="min-w-0 space-y-5 rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-6 dark:border-[#2A313C] dark:bg-[#161B22]">
              <div className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-4 sm:flex-row sm:items-start dark:border-[#2A313C]">
                {editingBoardId === activeBoard.id ? (
                  <form onSubmit={(e) => saveEdit(e, activeBoard.id)} className="flex flex-1 flex-col gap-2">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      autoFocus
                      className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-1.5 text-sm font-semibold text-[#111318] focus:border-[#254EDB] focus:outline-none dark:border-[#30363D] dark:bg-[#0E1116] dark:text-[#E6EDF3]"
                    />
                    <input
                      type="text"
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      placeholder="Board description..."
                      className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-1.5 text-xs text-[#111318] focus:border-[#254EDB] focus:outline-none dark:border-[#30363D] dark:bg-[#0E1116] dark:text-[#E6EDF3]"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 rounded-md bg-[#254EDB] px-3 py-1 text-xs font-medium text-white"
                      >
                        <Check className="h-3.5 w-3.5" /> Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingBoardId(null)}
                        className="inline-flex items-center gap-1 rounded-md border border-[#D1D5DB] px-3 py-1 text-xs text-[#5F6368] dark:border-[#30363D] dark:text-[#8B949E]"
                      >
                        <X className="h-3.5 w-3.5" /> Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="min-w-0">
                    <h2 className="font-[var(--font-display)] text-xl font-bold text-[#111318] dark:text-[#E6EDF3]">
                      {activeBoard.name}
                    </h2>
                    <p className="mt-1 text-sm text-[#5F6368] dark:text-[#8B949E]">
                      {activeBoard.description || `${activeMembers.length} saved patterns in this board.`}
                    </p>
                  </div>
                )}

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {activeMembers.length >= 2 && (
                    <button
                      type="button"
                      onClick={() => onComparePatterns(activeMembers.slice(0, 3).map((p) => p.id))}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#111318] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#272B35] dark:bg-[#E6EDF3] dark:text-[#0E1116] dark:hover:bg-white"
                    >
                      <Columns2 className="h-3.5 w-3.5" />
                      Compare ({Math.min(3, activeMembers.length)})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleExportBoard(activeBoard)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D1D5DB] bg-white px-3 py-1.5 text-xs font-medium text-[#374151] hover:bg-slate-50 dark:border-[#30363D] dark:bg-[#0E1116] dark:text-[#C9D1D9]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(activeBoard)}
                    aria-label={`Rename board ${activeBoard.name}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D1D5DB] text-[#5F6368] hover:bg-slate-50 dark:border-[#30363D] dark:text-[#8B949E]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  {confirmDeleteId === activeBoard.id ? (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteBoard(activeBoard.id);
                        setConfirmDeleteId(null);
                      }}
                      className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                    >
                      Confirm Delete
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(activeBoard.id)}
                      aria-label={`Delete board ${activeBoard.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D1D5DB] text-[#5F6368] hover:bg-red-50 hover:text-red-600 dark:border-[#30363D] dark:text-[#8B949E] dark:hover:bg-red-950/40 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {activeMembers.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#5F6368] dark:text-[#8B949E]">
                  This board is empty. Add patterns using the folder button in any pattern detail view or via Select mode in the Library.
                </p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {activeMembers.map((pattern) => (
                    <article
                      key={pattern.id}
                      className="flex flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] dark:border-[#2A313C] dark:bg-[#0E1116]"
                    >
                      <button
                        type="button"
                        onClick={() => onInspectPattern(pattern.id)}
                        className="block w-full text-left"
                      >
                        <PatternThumbnail
                          screenshot={pattern.screenshots[0]}
                          title={pattern.title}
                          compact
                          className="aspect-[4/3] w-full"
                        />
                      </button>
                      <div className="flex items-start justify-between gap-2 p-3">
                        <div className="min-w-0">
                          <p className="truncate text-[11px] text-[#5F6368] dark:text-[#8B949E]">
                            {pattern.category} · {pattern.orientation}
                          </p>
                          <button
                            type="button"
                            onClick={() => onInspectPattern(pattern.id)}
                            className="truncate text-left font-[var(--font-display)] text-sm font-semibold text-[#111318] hover:text-[#254EDB] dark:text-[#E6EDF3] dark:hover:text-[#7FA3FF]"
                          >
                            {pattern.title}
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemovePatternFromBoard(activeBoard.id, pattern.id)}
                          aria-label={`Remove ${pattern.title} from ${activeBoard.name}`}
                          title="Remove from board"
                          className="shrink-0 rounded-md p-1 text-[#8B949E] hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
