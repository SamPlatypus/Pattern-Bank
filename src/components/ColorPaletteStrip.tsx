import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Check, ChevronDown, ChevronUp, Copy } from 'lucide-react';
import type { PatternScreenshot } from '../types/pattern';
import {
  evaluateContrast,
  extractDominantColorsFromImage,
  findBestContrastPair,
  getMockupPalette,
  type PaletteSwatch,
} from '../utils/colorPalette';

interface ColorPaletteStripProps {
  screenshot: PatternScreenshot;
  onCopied?: (message: string) => void;
  compact?: boolean;
  defaultContrastOpen?: boolean;
}

export function ColorPaletteStrip({
  screenshot,
  onCopied,
  compact = false,
  defaultContrastOpen = false,
}: ColorPaletteStripProps) {
  const [swatches, setSwatches] = useState<PaletteSwatch[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [sourceLabel, setSourceLabel] = useState<'Extracted from screenshot' | 'Derived from layout'>('Derived from layout');
  const [contrastOpen, setContrastOpen] = useState(defaultContrastOpen);
  const [fgHex, setFgHex] = useState<string>('');
  const [bgHex, setBgHex] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    setError(null);
    setCopiedKey(null);

    if (!screenshot.imageUrl) {
      setSwatches(getMockupPalette(screenshot));
      setSourceLabel('Derived from layout');
      setLoading(false);
      return;
    }

    setLoading(true);
    extractDominantColorsFromImage(screenshot.imageUrl, 5)
      .then((extracted) => {
        if (cancelled) return;
        if (extracted.length > 0) {
          setSwatches(extracted);
          setSourceLabel('Extracted from screenshot');
        } else {
          setSwatches(getMockupPalette(screenshot));
          setSourceLabel('Derived from layout');
        }
      })
      .catch(() => {
        if (cancelled) return;
        setSwatches(getMockupPalette(screenshot));
        setSourceLabel('Derived from layout');
        setError('Could not sample pixels directly — showing reference surface palette.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [screenshot]);

  useEffect(() => {
    if (swatches.length < 2) {
      setFgHex('');
      setBgHex('');
      return;
    }
    const hexSet = new Set(swatches.map((s) => s.hex));
    if (!fgHex || !bgHex || !hexSet.has(fgHex) || !hexSet.has(bgHex) || fgHex === bgHex) {
      const best = findBestContrastPair(swatches);
      if (best) {
        setFgHex(best[0]);
        setBgHex(best[1]);
      }
    }
  }, [swatches, fgHex, bgHex]);

  const contrast = useMemo(() => {
    if (!fgHex || !bgHex) return null;
    return evaluateContrast(fgHex, bgHex);
  }, [fgHex, bgHex]);

  const copyText = async (value: string, key: string, toastMessage: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      onCopied?.(toastMessage);
      setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopiedKey(key);
        onCopied?.(toastMessage);
        setTimeout(() => {
          setCopiedKey((current) => (current === key ? null : current));
        }, 1800);
      } catch {
        setError('Clipboard access is unavailable in this browser context.');
      } finally {
        textarea.remove();
      }
    }
  };

  const handleCopyAll = () => {
    if (swatches.length === 0) return;
    const list = swatches.map((s) => s.hex).join(', ');
    void copyText(list, 'ALL', `Copied ${swatches.length} hex codes`);
  };

  const handleSwapColors = () => {
    setFgHex(bgHex);
    setBgHex(fgHex);
  };

  return (
    <section
      aria-label="Extracted color palette"
      className={compact ? 'space-y-2.5' : 'space-y-3 border-t border-[#E5E7EB] pt-5 dark:border-[#2A313C]'}
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className={`font-[var(--font-display)] font-semibold text-[#111318] dark:text-[#E6EDF3] ${compact ? 'text-xs' : 'text-sm'}`}>
            Color Palette
          </h3>
          {!compact && <p className="text-[11px] text-[#5F6368] dark:text-[#8B949E]">{sourceLabel}</p>}
        </div>

        {swatches.length > 0 && (
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#D1D5DB] bg-white px-2.5 py-1.5 text-xs font-medium text-[#374151] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 dark:border-[#30363D] dark:bg-[#0E1116] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]"
          >
            {copiedKey === 'ALL' ? (
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copiedKey === 'ALL' ? 'Copied All' : 'Copy All'}
          </button>
        )}
      </div>

      {error && (
        <p className="text-xs text-amber-700 dark:text-amber-300" role="status">
          {error}
        </p>
      )}

      {loading ? (
        <div className="grid grid-cols-5 gap-2" aria-busy="true">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-[#ECEEF2] dark:bg-[#21262D]" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {swatches.map((swatch) => {
            const isCopied = copiedKey === swatch.hex;
            return (
              <button
                key={swatch.hex}
                type="button"
                onClick={() => void copyText(swatch.hex, swatch.hex, `Copied ${swatch.hex}`)}
                aria-label={`Copy color ${swatch.hex} (${swatch.label}, ${swatch.percentage}%)`}
                title={`Click to copy ${swatch.hex}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white text-left transition-transform duration-150 last:col-span-2 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 sm:last:col-span-1 dark:border-[#2A313C] dark:bg-[#0E1116]"
              >
                <div
                  className={`flex w-full items-center justify-center transition-opacity ${compact ? 'h-9' : 'h-12'}`}
                  style={{ backgroundColor: swatch.hex, color: swatch.contrastText }}
                >
                  {isCopied ? (
                    <Check className="h-4 w-4" strokeWidth={2.5} />
                  ) : (
                    <Copy className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-90 group-focus-visible:opacity-90" />
                  )}
                </div>
                <div className="flex flex-col gap-0.5 px-2 py-1.5">
                  <span className="font-mono text-[11px] font-semibold tracking-tight text-[#111318] tabular-nums dark:text-[#E6EDF3]">
                    {isCopied ? 'Copied' : swatch.hex}
                  </span>
                  {!compact && (
                    <div className="flex items-center justify-between gap-1 text-[10px] text-[#5F6368] dark:text-[#8B949E]">
                      <span className="truncate">{swatch.label}</span>
                      <span className="shrink-0 font-mono tabular-nums">{swatch.percentage}%</span>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {!compact && contrast && swatches.length >= 2 && (
        <div className="rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] dark:border-[#2A313C] dark:bg-[#0E1116]">
          <button
            type="button"
            onClick={() => setContrastOpen((prev) => !prev)}
            aria-expanded={contrastOpen}
            className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-black/10 font-[var(--font-display)] text-[11px] font-bold"
                style={{ backgroundColor: bgHex, color: fgHex }}
              >
                Aa
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#111318] dark:text-[#E6EDF3]">
                  Contrast Checker
                </p>
                <p className="truncate font-mono text-[11px] text-[#5F6368] tabular-nums dark:text-[#8B949E]">
                  {contrast.ratio.toFixed(1)}:1 · {contrast.grade}
                </p>
              </div>
            </div>
            {contrastOpen ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-[#5F6368] dark:text-[#8B949E]" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-[#5F6368] dark:text-[#8B949E]" />
            )}
          </button>

          {contrastOpen && (
            <div className="space-y-3 border-t border-[#E5E7EB] px-3.5 py-3 dark:border-[#2A313C]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor={`fg-select-${screenshot.id}`}
                      className="block text-[10px] font-medium text-[#5F6368] dark:text-[#8B949E]"
                    >
                      Foreground
                    </label>
                    <select
                      id={`fg-select-${screenshot.id}`}
                      value={fgHex}
                      onChange={(e) => setFgHex(e.target.value)}
                      className="mt-0.5 w-full rounded-md border border-[#D1D5DB] bg-white px-2 py-1 font-mono text-xs text-[#111318] focus:border-[#254EDB] focus:outline-none dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
                    >
                      {swatches.map((s) => (
                        <option key={`fg-${s.hex}`} value={s.hex}>
                          {s.hex} ({s.label})
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={handleSwapColors}
                    aria-label="Swap foreground and background colors"
                    title="Swap foreground and background"
                    className="mt-4 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#D1D5DB] bg-white text-[#374151] transition-colors hover:bg-slate-100 dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#C9D1D9] dark:hover:bg-[#21262D]"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                  </button>

                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor={`bg-select-${screenshot.id}`}
                      className="block text-[10px] font-medium text-[#5F6368] dark:text-[#8B949E]"
                    >
                      Background
                    </label>
                    <select
                      id={`bg-select-${screenshot.id}`}
                      value={bgHex}
                      onChange={(e) => setBgHex(e.target.value)}
                      className="mt-0.5 w-full rounded-md border border-[#D1D5DB] bg-white px-2 py-1 font-mono text-xs text-[#111318] focus:border-[#254EDB] focus:outline-none dark:border-[#30363D] dark:bg-[#161B22] dark:text-[#E6EDF3]"
                    >
                      {swatches.map((s) => (
                        <option key={`bg-${s.hex}`} value={s.hex}>
                          {s.hex} ({s.label})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div
                className="flex items-center justify-between gap-3 rounded-lg border border-black/10 px-3.5 py-2.5"
                style={{ backgroundColor: bgHex, color: fgHex }}
              >
                <div>
                  <p className="font-[var(--font-display)] text-sm font-bold leading-tight">
                    Aa Specimen Text
                  </p>
                  <p className="text-[11px] opacity-90">Body readability preview</p>
                </div>
                <span className="font-mono text-base font-bold tabular-nums">
                  {contrast.ratio.toFixed(1)}:1
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                {[
                  { label: 'AA Normal (4.5:1)', pass: contrast.aaNormal },
                  { label: 'AA Large (3.0:1)', pass: contrast.aaLarge },
                  { label: 'AAA (7.0:1)', pass: contrast.aaaNormal },
                  { label: 'UI Controls (3.0:1)', pass: contrast.uiComponent },
                ].map((rule) => (
                  <div
                    key={rule.label}
                    className="flex items-center justify-between rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1.5 dark:border-[#2A313C] dark:bg-[#161B22]"
                  >
                    <span className="truncate text-[#374151] dark:text-[#C9D1D9]">{rule.label}</span>
                    <span
                      className={`ml-1.5 shrink-0 font-mono text-[10px] font-semibold uppercase ${
                        rule.pass
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-red-700 dark:text-red-400'
                      }`}
                    >
                      {rule.pass ? 'Pass' : 'Fail'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
