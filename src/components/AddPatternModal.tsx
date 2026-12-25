import { useRef, useState } from 'react';
import { ImagePlus, Trash2, X } from 'lucide-react';
import {
  PATTERN_CATEGORIES,
  type Orientation,
  type PatternCategory,
  type UIPattern,
} from '../types/pattern';
import { parseTagsInput } from '../utils/patternLogic';

interface AddPatternModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (pattern: UIPattern) => void;
}

export function AddPatternModal({ isOpen, onClose, onCreate }: AddPatternModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PatternCategory>('Onboarding Flows');
  const [orientation, setOrientation] = useState<Orientation>('Portrait');
  const [appName, setAppName] = useState('');
  const [description, setDescription] = useState('');
  const [designNotes, setDesignNotes] = useState('');
  const [accessibilityTips, setAccessibilityTips] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');
  const [uploadedImages, setUploadedImages] = useState<Array<{ name: string; dataUrl: string }>>([]);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFilesSelected = (files: FileList | null) => {
    if (!files) return;
    setError(null);
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) {
        setError('Only image files (PNG, JPG, WebP) can be attached.');
        return;
      }
      if (file.size > 4 * 1024 * 1024) {
        setError('Images must be under 4 MB each for offline storage.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setUploadedImages((prev) => [...prev, { name: file.name, dataUrl: reader.result as string }]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const resetForm = () => {
    setTitle('');
    setCategory('Onboarding Flows');
    setOrientation('Portrait');
    setAppName('');
    setDescription('');
    setDesignNotes('');
    setAccessibilityTips('');
    setTagsRaw('');
    setUploadedImages([]);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a pattern title.');
      return;
    }

    const now = new Date().toISOString();
    const id = `user-${Date.now()}`;
    const shotOrientation = orientation === 'Landscape' ? 'Landscape' : 'Portrait';

    const screenshots =
      uploadedImages.length > 0
        ? uploadedImages.map((img, idx) => ({
            id: `${id}-shot-${idx + 1}`,
            caption: img.name.replace(/\.[^/.]+$/, '') || `${title.trim()} — Screen ${idx + 1}`,
            orientation: shotOrientation as 'Portrait' | 'Landscape',
            imageUrl: img.dataUrl,
          }))
        : [
            {
              id: `${id}-shot-1`,
              caption: `${title.trim()} — Primary Reference`,
              orientation: shotOrientation as 'Portrait' | 'Landscape',
              variant: 'layout-bento' as const,
              accentColor: '#254EDB',
            },
          ];

    const newPattern: UIPattern = {
      id,
      title: title.trim(),
      category,
      orientation,
      appName: appName.trim() || 'Local Capture',
      appPlatform: 'Cross-Platform',
      description: description.trim(),
      designNotes: designNotes.trim(),
      accessibilityTips: accessibilityTips.trim(),
      tags: parseTagsInput(tagsRaw),
      screenshots,
      savesCount: 1,
      isBookmarked: false,
      isUserCreated: true,
      createdAt: now,
      updatedAt: now,
    };

    onCreate(newPattern);
    resetForm();
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-pattern-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-2xl dark:border-[#2A313C] dark:bg-[#161B22]">
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4 dark:border-[#2A313C]">
          <div>
            <h2 id="add-pattern-title" className="font-[var(--font-display)] text-lg font-bold text-[#111318] dark:text-[#E6EDF3]">
              Add Local Pattern
            </h2>
            <p className="text-xs text-[#5F6368] dark:text-[#8B949E]">
              Upload screenshots, attach tags, and save completely offline.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add pattern dialog"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#5F6368] hover:bg-slate-100 dark:border-[#2A313C] dark:text-[#8B949E] dark:hover:bg-[#21262D]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto p-6">
          {error && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="pattern-title" className="mb-1.5 block text-xs font-medium text-[#374151] dark:text-[#C9D1D9]">
                Pattern Title
              </label>
              <input
                id="pattern-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Floating Filter Bottom Sheet"
                className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 text-sm text-[#111318] focus:border-[#254EDB] focus:outline-none dark:border-[#30363D] dark:bg-[#0E1116] dark:text-[#E6EDF3]"
              />
            </div>

            <div>
              <label htmlFor="pattern-category" className="mb-1.5 block text-xs font-medium text-[#374151] dark:text-[#C9D1D9]">
                Category
              </label>
              <select
                id="pattern-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as PatternCategory)}
                className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#111318] focus:border-[#254EDB] focus:outline-none dark:border-[#30363D] dark:bg-[#0E1116] dark:text-[#E6EDF3]"
              >
                {PATTERN_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-[#374151] dark:text-[#C9D1D9]">Orientation</span>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#F1F3F5] p-1 dark:bg-[#0E1116]">
                {(['Portrait', 'Landscape', 'Both'] as Orientation[]).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setOrientation(opt)}
                    className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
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

            <div className="sm:col-span-2">
              <label htmlFor="pattern-app" className="mb-1.5 block text-xs font-medium text-[#374151] dark:text-[#C9D1D9]">
                Source App Name
              </label>
              <input
                id="pattern-app"
                type="text"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                placeholder="e.g. Local Reference App"
                className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 text-sm text-[#111318] focus:border-[#254EDB] focus:outline-none dark:border-[#30363D] dark:bg-[#0E1116] dark:text-[#E6EDF3]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pattern-tags" className="mb-1.5 block text-xs font-medium text-[#374151] dark:text-[#C9D1D9]">
              Tags (comma-separated)
            </label>
            <input
              id="pattern-tags"
              type="text"
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              placeholder="e.g. bottom-sheet, spring, dark-mode, gesture"
              className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 text-sm text-[#111318] focus:border-[#254EDB] focus:outline-none dark:border-[#30363D] dark:bg-[#0E1116] dark:text-[#E6EDF3]"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-[#374151] dark:text-[#C9D1D9]">Screenshots</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => handleFilesSelected(e.target.files)}
              className="sr-only"
              aria-label="Upload screenshots"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#C5CAD3] bg-[#F8F9FA] px-4 py-5 text-sm font-medium text-[#374151] transition-colors hover:border-[#254EDB] hover:text-[#254EDB] dark:border-[#30363D] dark:bg-[#0E1116] dark:text-[#C9D1D9]"
            >
              <ImagePlus className="h-4 w-4" />
              Select local screenshot images (PNG, JPG, WebP)
            </button>

            {uploadedImages.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                {uploadedImages.map((img, idx) => (
                  <div key={`${img.name}-${idx}`} className="relative overflow-hidden rounded-lg border border-[#E5E7EB] dark:border-[#2A313C]">
                    <img src={img.dataUrl} alt={img.name} className="h-20 w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setUploadedImages((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label={`Remove ${img.name}`}
                      className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="pattern-desc" className="mb-1.5 block text-xs font-medium text-[#374151] dark:text-[#C9D1D9]">
                Description
              </label>
              <textarea
                id="pattern-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Summarize what this UI pattern accomplishes and when to apply it."
                className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 text-sm text-[#111318] focus:border-[#254EDB] focus:outline-none dark:border-[#30363D] dark:bg-[#0E1116] dark:text-[#E6EDF3]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="pattern-notes" className="mb-1.5 block text-xs font-medium text-[#374151] dark:text-[#C9D1D9]">
                  Design Notes
                </label>
                <textarea
                  id="pattern-notes"
                  rows={2}
                  value={designNotes}
                  onChange={(e) => setDesignNotes(e.target.value)}
                  placeholder="Spacing rhythm, motion curves, hierarchy details."
                  className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 text-sm text-[#111318] focus:border-[#254EDB] focus:outline-none dark:border-[#30363D] dark:bg-[#0E1116] dark:text-[#E6EDF3]"
                />
              </div>
              <div>
                <label htmlFor="pattern-a11y" className="mb-1.5 block text-xs font-medium text-[#374151] dark:text-[#C9D1D9]">
                  Accessibility Tips
                </label>
                <textarea
                  id="pattern-a11y"
                  rows={2}
                  value={accessibilityTips}
                  onChange={(e) => setAccessibilityTips(e.target.value)}
                  placeholder="Contrast ratios, screen reader order, touch targets."
                  className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2 text-sm text-[#111318] focus:border-[#254EDB] focus:outline-none dark:border-[#30363D] dark:bg-[#0E1116] dark:text-[#E6EDF3]"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#E5E7EB] pt-4 dark:border-[#2A313C]">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#D1D5DB] px-4 py-2 text-sm font-medium text-[#374151] hover:bg-slate-50 dark:border-[#30363D] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#254EDB] px-5 py-2 text-sm font-medium text-white hover:bg-[#1D40B8] dark:bg-[#3B6EF5] dark:hover:bg-[#5280FA]"
            >
              Save Pattern
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
