import { useState } from 'react';
import { MapPin, Pencil, Trash2, Check, X } from 'lucide-react';
import type { ScreenshotAnnotation } from '../types/pattern';

interface AnnotationLayerProps {
  annotations: ScreenshotAnnotation[];
  annotateMode: boolean;
  selectedPinId: string | null;
  draftCoords: { xPct: number; yPct: number } | null;
  onSelectPin: (pinId: string | null) => void;
  onPlaceDraft: (xPct: number, yPct: number) => void;
}

export function AnnotationLayer({
  annotations,
  annotateMode,
  selectedPinId,
  draftCoords,
  onSelectPin,
  onPlaceDraft,
}: AnnotationLayerProps) {
  const handleSurfaceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!annotateMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    onPlaceDraft(xPct, yPct);
  };

  return (
    <div
      onClick={handleSurfaceClick}
      className={`absolute inset-0 z-20 ${annotateMode ? 'cursor-crosshair' : 'pointer-events-none'}`}
      aria-label={annotateMode ? 'Click anywhere on the screenshot to place an annotation pin' : undefined}
    >
      {annotations.map((pin, idx) => {
        const isSelected = pin.id === selectedPinId;
        return (
          <button
            key={pin.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectPin(isSelected ? null : pin.id);
            }}
            style={{ left: `${pin.xPct}%`, top: `${pin.yPct}%` }}
            aria-label={`Annotation pin ${idx + 1}: ${pin.note}`}
            title={`#${idx + 1}: ${pin.note}`}
            className={`pointer-events-auto absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 font-mono text-[11px] font-bold shadow-md transition-transform ${
              isSelected
                ? 'scale-115 border-white bg-[#111318] text-white dark:bg-[#7FA3FF] dark:text-[#0E1116]'
                : 'border-white bg-[#254EDB] text-white hover:scale-110'
            }`}
          >
            {idx + 1}
          </button>
        );
      })}

      {draftCoords && (
        <div
          style={{ left: `${draftCoords.xPct}%`, top: `${draftCoords.yPct}%` }}
          className="pointer-events-none absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-amber-500 text-white shadow-lg"
        >
          <MapPin className="h-3.5 w-3.5" />
        </div>
      )}
    </div>
  );
}

interface AnnotationNotesPanelProps {
  annotations: ScreenshotAnnotation[];
  selectedPinId: string | null;
  draftCoords: { xPct: number; yPct: number } | null;
  onSelectPin: (pinId: string | null) => void;
  onSaveDraft: (note: string) => void;
  onCancelDraft: () => void;
  onUpdateAnnotation: (annotationId: string, note: string) => void;
  onDeleteAnnotation: (annotationId: string) => void;
}

export function AnnotationNotesPanel({
  annotations,
  selectedPinId,
  draftCoords,
  onSelectPin,
  onSaveDraft,
  onCancelDraft,
  onUpdateAnnotation,
  onDeleteAnnotation,
}: AnnotationNotesPanelProps) {
  const [draftNote, setDraftNote] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  const handleDraftSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftNote.trim()) return;
    onSaveDraft(draftNote.trim());
    setDraftNote('');
  };

  const handleEditSubmit = (e: React.FormEvent, id: string) => {
    e.preventDefault();
    if (!editingText.trim()) return;
    onUpdateAnnotation(id, editingText.trim());
    setEditingId(null);
    setEditingText('');
  };

  if (!draftCoords && annotations.length === 0) return null;

  return (
    <div className="mt-3 space-y-2 rounded-xl border border-[#E5E7EB] bg-white p-3 dark:border-[#2A313C] dark:bg-[#161B22]">
      <div className="flex items-center justify-between">
        <h4 className="font-[var(--font-display)] text-xs font-semibold text-[#111318] dark:text-[#E6EDF3]">
          Annotation Pins
        </h4>
        <span className="font-mono text-[11px] text-[#5F6368] tabular-nums dark:text-[#8B949E]">
          {annotations.length}
        </span>
      </div>

      {draftCoords && (
        <form onSubmit={handleDraftSubmit} className="space-y-2 rounded-lg border border-amber-300 bg-amber-50/70 p-2.5 dark:border-amber-700/60 dark:bg-amber-950/30">
          <p className="font-mono text-[10px] text-amber-800 dark:text-amber-200">
            New pin at {Math.round(draftCoords.xPct)}%, {Math.round(draftCoords.yPct)}%
          </p>
          <input
            type="text"
            autoFocus
            value={draftNote}
            onChange={(e) => setDraftNote(e.target.value)}
            placeholder="Describe this detail (e.g. 48dp touch target)..."
            className="w-full rounded-md border border-[#D1D5DB] bg-white px-2.5 py-1.5 text-xs text-[#111318] focus:border-[#254EDB] focus:outline-none dark:border-[#30363D] dark:bg-[#0E1116] dark:text-[#E6EDF3]"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setDraftNote('');
                onCancelDraft();
              }}
              className="rounded-md px-2.5 py-1 text-xs font-medium text-[#5F6368] hover:bg-black/5 dark:text-[#8B949E] dark:hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-[#254EDB] px-3 py-1 text-xs font-medium text-white hover:bg-[#1D40B5]"
            >
              Save Pin
            </button>
          </div>
        </form>
      )}

      {annotations.length > 0 && (
        <ul className="max-h-36 space-y-1.5 overflow-y-auto pr-0.5">
          {annotations.map((pin, idx) => {
            const isSelected = pin.id === selectedPinId;
            const isEditing = pin.id === editingId;
            return (
              <li
                key={pin.id}
                onClick={() => onSelectPin(pin.id)}
                className={`rounded-lg border px-2.5 py-2 text-xs transition-colors ${
                  isSelected
                    ? 'border-[#254EDB] bg-[#254EDB]/5 dark:border-[#7FA3FF] dark:bg-[#7FA3FF]/10'
                    : 'border-[#E5E7EB] bg-[#F8F9FA] dark:border-[#2A313C] dark:bg-[#0E1116]'
                }`}
              >
                {isEditing ? (
                  <form onSubmit={(e) => handleEditSubmit(e, pin.id)} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      autoFocus
                      className="min-w-0 flex-1 rounded border border-[#D1D5DB] bg-white px-2 py-1 text-xs text-[#111318] focus:border-[#254EDB] focus:outline-none dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
                    />
                    <button
                      type="submit"
                      aria-label="Save edited note"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#254EDB] text-white"
                    >
                      <Check className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingId(null);
                      }}
                      aria-label="Cancel editing"
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[#D1D5DB] text-[#5F6368] dark:border-[#30363D] dark:text-[#8B949E]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </form>
                ) : (
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2">
                      <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#254EDB] font-mono text-[10px] font-bold text-white">
                        {idx + 1}
                      </span>
                      <p className="min-w-0 break-words text-[#111318] dark:text-[#E6EDF3]">{pin.note}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingId(pin.id);
                          setEditingText(pin.note);
                        }}
                        aria-label={`Edit pin ${idx + 1}`}
                        className="rounded p-1 text-[#5F6368] hover:bg-black/5 hover:text-[#111318] dark:text-[#8B949E] dark:hover:bg-white/10 dark:hover:text-[#E6EDF3]"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteAnnotation(pin.id);
                        }}
                        aria-label={`Delete pin ${idx + 1}`}
                        className="rounded p-1 text-[#5F6368] hover:bg-red-50 hover:text-red-600 dark:text-[#8B949E] dark:hover:bg-red-950/40 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
