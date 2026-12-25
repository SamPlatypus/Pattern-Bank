import { useRef, useState } from 'react';
import { Check, Copy, Download, Upload, X } from 'lucide-react';
import type { PatternCollection, UIPattern } from '../types/pattern';
import { buildExportPayload, validateAndParseImport } from '../utils/patternLogic';

interface ImportExportModalProps {
  isOpen: boolean;
  patterns: UIPattern[];
  collections: PatternCollection[];
  onClose: () => void;
  onImport: (incoming: UIPattern[], mode: 'merge' | 'replace', incomingCollections?: PatternCollection[]) => void;
}

export function ImportExportModal({
  isOpen,
  patterns,
  collections,
  onClose,
  onImport,
}: ImportExportModalProps) {
  const [importText, setImportText] = useState('');
  const [mode, setMode] = useState<'merge' | 'replace'>('merge');
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const exportJson = JSON.stringify(buildExportPayload(patterns, collections), null, 2);

  const handleDownloadJson = () => {
    const blob = new Blob([exportJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `patternbank-collection-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    const boardNote = collections.length > 0 ? ` and ${collections.length} boards` : '';
    setFeedback({ type: 'success', message: `Exported ${patterns.length} patterns${boardNote} to JSON file.` });
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(exportJson);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setFeedback({ type: 'error', message: 'Clipboard copy unavailable. Use Download JSON instead.' });
    }
  };

  const handleFileImport = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImportText(reader.result);
        setFeedback(null);
      }
    };
    reader.readAsText(file);
  };

  const handleApplyImport = () => {
    const result = validateAndParseImport(importText);
    if (!result.valid) {
      setFeedback({ type: 'error', message: result.error ?? 'Import failed.' });
      return;
    }
    onImport(result.patterns, mode, result.collections);
    const skippedNote = result.skippedCount > 0 ? ` (${result.skippedCount} skipped)` : '';
    const boardNote = result.collections?.length ? ` and ${result.collections.length} boards` : '';
    setFeedback({
      type: 'success',
      message: `${mode === 'replace' ? 'Replaced collection with' : 'Merged'} ${result.patterns.length} patterns${boardNote}${skippedNote}.`,
    });
    setImportText('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="io-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-2xl dark:border-[#2A313C] dark:bg-[#161B22]">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4 dark:border-[#2A313C]">
          <div>
            <h2 id="io-modal-title" className="font-[var(--font-display)] text-lg font-bold text-[#111318] dark:text-[#E6EDF3]">
              Import &amp; Export Collection
            </h2>
            <p className="text-xs text-[#5F6368] dark:text-[#8B949E]">
              Share your PatternBank library, annotation pins, and boards offline as a portable JSON file.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close import and export dialog"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#5F6368] hover:bg-slate-100 dark:border-[#2A313C] dark:text-[#8B949E] dark:hover:bg-[#21262D]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {feedback && (
            <div
              role="status"
              className={`rounded-lg border px-4 py-2.5 text-sm ${
                feedback.type === 'error'
                  ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300'
              }`}
            >
              {feedback.message}
            </div>
          )}

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-[var(--font-display)] text-sm font-semibold text-[#111318] dark:text-[#E6EDF3]">
                Export Collection
              </h3>
              <span className="font-mono text-xs text-[#5F6368] tabular-nums dark:text-[#8B949E]">
                {patterns.length} patterns · {collections.length} boards
              </span>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleDownloadJson}
                className="inline-flex items-center gap-2 rounded-lg bg-[#254EDB] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D40B8] dark:bg-[#3B6EF5] dark:hover:bg-[#5280FA]"
              >
                <Download className="h-4 w-4" />
                Download JSON
              </button>
              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex items-center gap-2 rounded-lg border border-[#D1D5DB] px-4 py-2 text-sm font-medium text-[#374151] hover:bg-slate-50 dark:border-[#30363D] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied' : 'Copy JSON'}
              </button>
            </div>
          </section>

          <section className="space-y-3 border-t border-[#E5E7EB] pt-6 dark:border-[#2A313C]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-[var(--font-display)] text-sm font-semibold text-[#111318] dark:text-[#E6EDF3]">
                Import JSON
              </h3>
              <div className="flex items-center gap-1 rounded-lg bg-[#F1F3F5] p-1 dark:bg-[#0E1116]">
                {(['merge', 'replace'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setMode(opt)}
                    className={`rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors ${
                      mode === opt
                        ? 'bg-white text-[#111318] shadow-xs dark:bg-[#21262D] dark:text-[#E6EDF3]'
                        : 'text-[#5F6368] dark:text-[#8B949E]'
                    }`}
                  >
                    {opt === 'merge' ? 'Merge by ID' : 'Replace All'}
                  </button>
                ))}
              </div>
            </div>

            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              onChange={(e) => handleFileImport(e.target.files?.[0] ?? null)}
              className="sr-only"
              aria-label="Choose JSON file to import"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#C5CAD3] bg-[#F8F9FA] px-4 py-3 text-sm font-medium text-[#374151] transition-colors hover:border-[#254EDB] hover:text-[#254EDB] dark:border-[#30363D] dark:bg-[#0E1116] dark:text-[#C9D1D9]"
            >
              <Upload className="h-4 w-4" />
              Choose a PatternBank .json file
            </button>

            <label htmlFor="import-json-textarea" className="block text-xs text-[#5F6368] dark:text-[#8B949E]">
              Or paste exported JSON directly:
            </label>
            <textarea
              id="import-json-textarea"
              rows={6}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder='{"schemaVersion": 1, "appName": "PatternBank", "patterns": [...]}'
              className="w-full rounded-lg border border-[#D1D5DB] bg-[#F8F9FA] px-3 py-2 font-mono text-xs text-[#111318] focus:border-[#254EDB] focus:outline-none dark:border-[#30363D] dark:bg-[#0E1116] dark:text-[#E6EDF3]"
            />

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleApplyImport}
                className="rounded-lg bg-[#111318] px-4 py-2 text-sm font-medium text-white hover:bg-[#272B35] dark:bg-[#E6EDF3] dark:text-[#0E1116] dark:hover:bg-white"
              >
                Import Patterns
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
