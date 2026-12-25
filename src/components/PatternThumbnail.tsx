import { useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Check,
  ChevronDown,
  Grid,
  Heart,
  Home,
  Menu,
  Pause,
  Plus,
  Search,
  Settings,
  Sliders,
  User,
} from 'lucide-react';
import type { PatternScreenshot, ScreenVisualVariant } from '../types/pattern';

interface PatternThumbnailProps {
  screenshot: PatternScreenshot;
  title: string;
  compact?: boolean;
  className?: string;
}

function DeviceInnerUI({
  variant,
  accent,
  isLandscape,
}: {
  variant: ScreenVisualVariant;
  accent: string;
  isLandscape: boolean;
}) {
  if (variant === 'onboarding-welcome' || variant === 'onboarding-steps' || variant === 'onboarding-permissions') {
    return (
      <div className="flex h-full flex-col justify-between bg-white p-3 text-[#111318]">
        <div className="flex items-center justify-between">
          <div className="h-1.5 w-6 rounded-full bg-slate-200" />
          <span className="text-[9px] font-medium text-slate-400">Skip</span>
        </div>
        <div className="flex flex-col items-center gap-2 text-center">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-2xl"
            style={{ backgroundColor: `${accent}1A`, color: accent }}
          >
            {variant === 'onboarding-permissions' ? <Bell className="h-5 w-5" /> : <Grid className="h-5 w-5" />}
          </div>
          <div className="space-y-1">
            <div className="mx-auto h-2 w-20 rounded-full bg-slate-900" />
            <div className="mx-auto h-1.5 w-24 rounded-full bg-slate-200" />
          </div>
          {variant === 'onboarding-steps' && (
            <div className="mt-1 grid w-full grid-cols-2 gap-1.5">
              {['Focus', 'Speed', 'Clarity', 'Depth'].map((label, idx) => (
                <div
                  key={label}
                  className="rounded-lg border px-1.5 py-1 text-[8px] font-medium"
                  style={
                    idx === 0
                      ? { borderColor: accent, backgroundColor: `${accent}12`, color: accent }
                      : { borderColor: '#E5E7EB', color: '#64748B' }
                  }
                >
                  {label}
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="space-y-2">
          <div className="flex justify-center gap-1">
            <span className="h-1 w-3 rounded-full" style={{ backgroundColor: accent }} />
            <span className="h-1 w-1 rounded-full bg-slate-200" />
            <span className="h-1 w-1 rounded-full bg-slate-200" />
          </div>
          <div
            className="w-full rounded-lg py-1.5 text-center text-[9px] font-semibold text-white"
            style={{ backgroundColor: accent }}
          >
            {variant === 'onboarding-permissions' ? 'Allow Access' : 'Continue'}
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'dashboard-finance' || variant === 'dashboard-metrics' || variant === 'dashboard-split') {
    return (
      <div className={`flex h-full bg-white p-2.5 text-[#111318] ${isLandscape ? 'flex-row gap-2.5' : 'flex-col gap-2'}`}>
        <div className={`${isLandscape ? 'w-1/2' : 'w-full'} flex flex-col justify-between rounded-xl bg-slate-50 p-2`}>
          <div className="flex items-center justify-between">
            <span className="text-[8px] font-medium text-slate-500">Overview</span>
            <span className="font-mono text-[8px] font-semibold text-emerald-700">+4.2%</span>
          </div>
          <div className="font-mono text-xs font-bold tracking-tight text-slate-900 tabular-nums">$84,250</div>
          <svg viewBox="0 0 120 34" className="h-7 w-full" aria-hidden="true">
            <path
              d="M2,28 L22,22 L42,24 L62,13 L82,16 L102,7 L118,5"
              fill="none"
              stroke={accent}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div className={`${isLandscape ? 'w-1/2' : 'flex-1'} grid grid-cols-2 gap-1.5`}>
          {[
            { label: 'Active', val: '24' },
            { label: 'Done', val: '88%' },
            { label: 'Streak', val: '14d' },
            { label: 'Saved', val: '312' },
          ].map((m) => (
            <div key={m.label} className="flex flex-col justify-center rounded-lg border border-slate-100 bg-white px-2 py-1.5">
              <span className="text-[7px] text-slate-400">{m.label}</span>
              <span className="font-mono text-[10px] font-semibold text-slate-900 tabular-nums">{m.val}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'dark-player' || variant === 'dark-feed' || variant === 'dark-settings') {
    return (
      <div className="flex h-full flex-col justify-between bg-[#12161C] p-3 text-slate-100">
        <div className="flex items-center justify-between text-slate-400">
          <ArrowLeft className="h-3 w-3" />
          <span className="text-[8px] font-medium tracking-wide text-slate-300">
            {variant === 'dark-settings' ? 'Appearance' : variant === 'dark-feed' ? 'Library' : 'Now Playing'}
          </span>
          <Menu className="h-3 w-3" />
        </div>
        {variant === 'dark-settings' ? (
          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-1.5">
              {['Light', 'Dark', 'Auto'].map((mode, idx) => (
                <div
                  key={mode}
                  className="rounded-lg border px-1 py-2 text-center text-[8px] font-medium"
                  style={idx === 1 ? { borderColor: accent, color: '#DCE7FF' } : { borderColor: '#2A313C', color: '#94A3B8' }}
                >
                  {mode}
                </div>
              ))}
            </div>
            <div className="space-y-1.5">
              {[true, false, true].map((on, i) => (
                <div key={i} className="flex items-center justify-between border-b border-slate-800 pb-1">
                  <div className="h-1.5 w-14 rounded-full bg-slate-600" />
                  <div
                    className={`flex h-3 w-5 items-center rounded-full p-0.5 ${on ? 'justify-end' : 'justify-start bg-slate-700'}`}
                    style={on ? { backgroundColor: accent } : undefined}
                  >
                    <span className="h-2 w-2 rounded-full bg-white" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex h-14 items-center justify-center rounded-xl bg-[#1C222B]">
              <div className="flex items-end gap-1">
                {[10, 22, 16, 28, 18, 24, 12, 20].map((h, i) => (
                  <span
                    key={i}
                    className="w-1 rounded-full"
                    style={{ height: `${h}px`, backgroundColor: i === 3 || i === 4 ? accent : '#475569' }}
                  />
                ))}
              </div>
            </div>
            <div className="space-y-1 text-center">
              <div className="mx-auto h-2 w-20 rounded-full bg-slate-200" />
              <div className="mx-auto h-1.5 w-14 rounded-full bg-slate-500" />
            </div>
          </div>
        )}
        <div className="flex items-center justify-center gap-3">
          <span className="h-1.5 w-1.5 rounded-full bg-slate-600" />
          <div className="flex h-7 w-7 items-center justify-center rounded-full text-white" style={{ backgroundColor: accent }}>
            <Pause className="h-3 w-3" />
          </div>
          <span className="h-1.5 w-1.5 rounded-full bg-slate-600" />
        </div>
      </div>
    );
  }

  if (variant === 'nav-bottom-bar' || variant === 'nav-rail' || variant === 'nav-drawer') {
    if (variant === 'nav-rail' || isLandscape) {
      return (
        <div className="flex h-full bg-white text-[#111318]">
          <div className="flex w-9 flex-col items-center justify-between border-r border-slate-100 bg-slate-50 py-2.5">
            <div className="flex h-5 w-5 items-center justify-center rounded-lg text-white" style={{ backgroundColor: accent }}>
              <Plus className="h-3 w-3" />
            </div>
            <div className="flex flex-col gap-2 text-slate-400">
              <Home className="h-3 w-3" style={{ color: accent }} />
              <Search className="h-3 w-3" />
              <Settings className="h-3 w-3" />
            </div>
            <User className="h-3 w-3 text-slate-400" />
          </div>
          <div className="flex-1 space-y-1.5 p-2.5">
            <div className="h-2 w-16 rounded-full bg-slate-900" />
            <div className="h-8 rounded-lg bg-slate-100" />
            <div className="h-8 rounded-lg bg-slate-50" />
          </div>
        </div>
      );
    }
    return (
      <div className="flex h-full flex-col justify-between bg-white text-[#111318]">
        <div className="space-y-2 p-3">
          <div className="flex items-center justify-between">
            <div className="h-2 w-14 rounded-full bg-slate-900" />
            <Search className="h-3 w-3 text-slate-400" />
          </div>
          <div className="space-y-1.5">
            <div className="h-9 rounded-xl bg-slate-100" />
            <div className="h-9 rounded-xl bg-slate-50" />
            <div className="h-9 rounded-xl bg-slate-50" />
          </div>
        </div>
        <div className="flex items-center justify-around border-t border-slate-100 px-2 py-2 text-slate-400">
          <Home className="h-3.5 w-3.5" style={{ color: accent }} />
          <Search className="h-3.5 w-3.5" />
          <Heart className="h-3.5 w-3.5" />
          <User className="h-3.5 w-3.5" />
        </div>
      </div>
    );
  }

  if (variant === 'notif-stack' || variant === 'notif-banner' || variant === 'notif-inbox') {
    return (
      <div className="flex h-full flex-col gap-2 bg-slate-50 p-2.5 text-[#111318]">
        <div className="rounded-xl border border-slate-200 bg-white p-2 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Bell className="h-3 w-3" style={{ color: accent }} />
              <span className="text-[8px] font-semibold">Design Sync</span>
            </div>
            <span className="font-mono text-[7px] text-slate-400">2m</span>
          </div>
          <div className="mt-1 h-1.5 w-24 rounded-full bg-slate-200" />
          <div className="mt-2 flex gap-2 text-[7px] font-semibold" style={{ color: accent }}>
            <span>Open</span>
            <span className="text-slate-400">Snooze</span>
          </div>
        </div>
        <div className="mx-1.5 rounded-xl border border-slate-200 bg-white/80 p-2">
          <div className="h-1.5 w-16 rounded-full bg-slate-300" />
          <div className="mt-1 h-1 w-20 rounded-full bg-slate-200" />
        </div>
        <div className="mt-auto rounded-lg bg-[#111318] px-2.5 py-1.5 text-[8px] text-white">
          <div className="flex items-center justify-between">
            <span>Archived pattern</span>
            <span className="font-semibold text-[#7FA3FF]">Undo</span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'btn-states' || variant === 'btn-fab' || variant === 'btn-segmented') {
    return (
      <div className="flex h-full flex-col justify-center gap-2 bg-white p-3 text-[#111318]">
        <div className="flex rounded-lg bg-slate-100 p-0.5 text-[8px] font-medium">
          <span className="flex-1 rounded-md bg-white py-1 text-center text-slate-900 shadow-xs">Day</span>
          <span className="flex-1 py-1 text-center text-slate-500">Week</span>
          <span className="flex-1 py-1 text-center text-slate-500">Month</span>
        </div>
        <div className="rounded-lg py-1.5 text-center text-[9px] font-semibold text-white" style={{ backgroundColor: accent }}>
          Primary Filled
        </div>
        <div
          className="rounded-lg py-1.5 text-center text-[9px] font-semibold"
          style={{ backgroundColor: `${accent}1A`, color: accent }}
        >
          Tonal Action
        </div>
        <div className="rounded-lg border border-slate-200 py-1.5 text-center text-[9px] font-semibold text-slate-700">
          Outlined State
        </div>
        {variant === 'btn-fab' && (
          <div className="mt-1 flex justify-end">
            <div className="flex h-7 w-7 items-center justify-center rounded-xl text-white shadow-sm" style={{ backgroundColor: accent }}>
              <Plus className="h-3.5 w-3.5" />
            </div>
          </div>
        )}
      </div>
    );
  }

  if (variant === 'dropdown-select' || variant === 'dropdown-filter' || variant === 'dropdown-cascading') {
    return (
      <div className="flex h-full flex-col justify-center bg-slate-50 p-2.5 text-[#111318]">
        <div className="flex items-center justify-between rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-[8px] font-medium">
          <span>Orientation</span>
          <ChevronDown className="h-3 w-3 text-slate-500" />
        </div>
        <div className="mt-1 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs">
          {['All Layouts', 'Portrait', 'Landscape', 'Foldable Split'].map((opt, idx) => (
            <div
              key={opt}
              className="flex items-center justify-between px-2 py-1.5 text-[8px]"
              style={idx === 1 ? { backgroundColor: `${accent}14`, color: accent, fontWeight: 600 } : { color: '#475569' }}
            >
              <span>{opt}</span>
              {idx === 1 && <Check className="h-2.5 w-2.5" />}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'swipe-deck' || variant === 'swipe-actions' || variant === 'swipe-pager') {
    if (variant === 'swipe-actions') {
      return (
        <div className="flex h-full flex-col justify-center gap-2 bg-white p-2.5 text-[#111318]">
          <div className="h-8 rounded-lg bg-slate-100" />
          <div className="relative overflow-hidden rounded-lg bg-emerald-600">
            <div className="flex items-center justify-between px-2 py-2 text-[8px] font-semibold text-white">
              <span>Archive</span>
              <Check className="h-3 w-3" />
            </div>
            <div className="absolute inset-y-0 left-10 right-0 flex items-center rounded-lg border border-slate-200 bg-white px-2">
              <div className="h-1.5 w-16 rounded-full bg-slate-800" />
            </div>
          </div>
          <div className="h-8 rounded-lg bg-slate-100" />
        </div>
      );
    }
    return (
      <div className="relative flex h-full items-center justify-center bg-slate-50 p-3">
        <div className="h-28 w-24 translate-x-2 rotate-6 rounded-xl border border-slate-200 bg-white/80" />
        <div className="absolute flex h-28 w-24 -rotate-3 flex-col justify-between rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm">
          <div className="h-14 rounded-lg" style={{ backgroundColor: `${accent}1F` }} />
          <div className="space-y-1">
            <div className="h-1.5 w-14 rounded-full bg-slate-900" />
            <div className="h-1 w-10 rounded-full bg-slate-300" />
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'drag-reorder' || variant === 'drag-sheet' || variant === 'drag-kanban') {
    if (variant === 'drag-kanban' || isLandscape) {
      return (
        <div className="grid h-full grid-cols-3 gap-1.5 bg-slate-50 p-2">
          {['Todo', 'Doing', 'Done'].map((lane, i) => (
            <div key={lane} className="space-y-1 rounded-lg bg-slate-100/90 p-1.5">
              <div className="text-[7px] font-semibold text-slate-500">{lane}</div>
              <div className="h-6 rounded-md bg-white shadow-2xs" />
              {i === 1 && <div className="h-6 rounded-md border border-dashed border-slate-400 bg-transparent" />}
              {i !== 1 && <div className="h-5 rounded-md bg-white/90" />}
            </div>
          ))}
        </div>
      );
    }
    return (
      <div className="flex h-full flex-col justify-end bg-slate-100 p-2">
        <div className="space-y-1.5 rounded-t-2xl border border-slate-200 bg-white p-2.5 shadow-sm">
          <div className="mx-auto h-1 w-8 rounded-full bg-slate-300" />
          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-2 py-1.5">
            <div className="h-1.5 w-14 rounded-full bg-slate-400" />
            <Sliders className="h-2.5 w-2.5 text-slate-400" />
          </div>
          <div
            className="flex items-center justify-between rounded-lg border bg-white px-2 py-2 shadow-sm"
            style={{ borderColor: accent }}
          >
            <div className="h-1.5 w-16 rounded-full bg-slate-900" />
            <Sliders className="h-2.5 w-2.5" style={{ color: accent }} />
          </div>
          <div className="flex items-center justify-between rounded-lg bg-slate-50 px-2 py-1.5">
            <div className="h-1.5 w-12 rounded-full bg-slate-400" />
            <Sliders className="h-2.5 w-2.5 text-slate-400" />
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'trans-shared' || variant === 'trans-spring' || variant === 'trans-morph') {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 bg-slate-50 p-3">
        <div className="flex items-center gap-2">
          <div className="h-10 w-8 rounded-lg border border-slate-300 bg-white" />
          <span className="text-[10px] font-semibold" style={{ color: accent }}>
            →
          </span>
          <div className="flex h-16 w-14 flex-col justify-between rounded-xl p-1.5 text-white" style={{ backgroundColor: accent }}>
            <div className="h-1 w-6 rounded-full bg-white/60" />
            <div className="h-2 w-10 rounded-full bg-white/90" />
          </div>
        </div>
        <svg viewBox="0 0 100 26" className="h-5 w-24" aria-hidden="true">
          <path d="M4,22 C28,22 24,4 96,4" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  return (
    <div className={`flex h-full gap-1.5 bg-white p-2.5 ${isLandscape ? 'flex-row' : 'flex-col'}`}>
      <div className={`${isLandscape ? 'w-1/3' : 'h-8 w-full'} rounded-lg bg-[#111318] p-2`}>
        <div className="h-1.5 w-10 rounded-full bg-white/80" />
      </div>
      <div className="grid flex-1 grid-cols-2 gap-1.5">
        <div className="col-span-2 rounded-lg" style={{ backgroundColor: `${accent}18` }} />
        <div className="rounded-lg bg-slate-100" />
        <div className="rounded-lg bg-slate-100" />
      </div>
    </div>
  );
}

export function PatternThumbnail({ screenshot, title, compact = false, className = '' }: PatternThumbnailProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const isLandscape = screenshot.orientation === 'Landscape';
  const accent = screenshot.accentColor ?? '#254EDB';

  if (screenshot.imageUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#ECEEF2] dark:bg-[#1C2128] ${className}`}>
        <img
          src={screenshot.imageUrl}
          alt={screenshot.caption || title}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-[#ECEEF2] p-4 dark:bg-[#1C2128] ${className}`}
    >
      <div
        className={`overflow-hidden border border-black/10 bg-white shadow-sm transition-transform duration-200 ease-out group-hover:-translate-y-0.5 dark:border-white/15 ${
          isLandscape
            ? compact
              ? 'h-[112px] w-[198px] rounded-[14px]'
              : 'h-[210px] w-[360px] max-w-full rounded-[18px]'
            : compact
              ? 'h-[158px] w-[108px] rounded-[16px]'
              : 'h-[310px] w-[176px] rounded-[24px]'
        }`}
      >
        <DeviceInnerUI variant={screenshot.variant ?? 'layout-bento'} accent={accent} isLandscape={isLandscape} />
      </div>
    </div>
  );
}
