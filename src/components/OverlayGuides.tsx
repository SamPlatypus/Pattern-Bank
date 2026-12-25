export interface OverlayGuidesState {
  grid: boolean;
  safeArea: boolean;
  thumbZone: boolean;
}

interface OverlayGuidesProps {
  overlays: OverlayGuidesState;
  orientation: 'Portrait' | 'Landscape';
}

export function OverlayGuides({ overlays, orientation }: OverlayGuidesProps) {
  if (!overlays.grid && !overlays.safeArea && !overlays.thumbZone) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-xl" aria-hidden="true">
      {overlays.grid && (
        <div
          className="absolute inset-0 opacity-65"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(37, 78, 219, 0.24) 1px, transparent 1px), linear-gradient(to bottom, rgba(37, 78, 219, 0.24) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        >
          <span className="absolute right-2 top-2 rounded bg-[#111318]/80 px-1.5 py-0.5 font-mono text-[10px] text-white">
            8dp grid
          </span>
        </div>
      )}

      {overlays.safeArea && (
        <div className="absolute inset-0">
          {/* Top status bar safe margin */}
          <div className="absolute inset-x-0 top-0 flex h-[8%] items-center justify-center border-b border-dashed border-amber-500 bg-amber-400/20">
            <span className="rounded bg-[#111318]/80 px-1.5 py-0.5 font-mono text-[9px] text-amber-200">
              Status · 24dp
            </span>
          </div>
          {/* Bottom gesture bar safe margin */}
          <div className="absolute inset-x-0 bottom-0 flex h-[9%] items-center justify-center border-t border-dashed border-amber-500 bg-amber-400/20">
            <span className="rounded bg-[#111318]/80 px-1.5 py-0.5 font-mono text-[9px] text-amber-200">
              Gesture · 24dp
            </span>
          </div>
          {/* Horizontal screen padding guides */}
          <div className="absolute inset-y-0 left-0 w-[5%] border-r border-dashed border-amber-500/80 bg-amber-400/12" />
          <div className="absolute inset-y-0 right-0 w-[5%] border-l border-dashed border-amber-500/80 bg-amber-400/12" />
        </div>
      )}

      {overlays.thumbZone && (
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {orientation === 'Landscape' ? (
            <>
              <rect x="0" y="0" width="100" height="30" fill="rgba(220, 38, 38, 0.16)" />
              <ellipse cx="14" cy="78" rx="28" ry="38" fill="rgba(16, 185, 129, 0.22)" stroke="rgba(5, 150, 105, 0.65)" strokeDasharray="2 2" strokeWidth="0.6" />
              <ellipse cx="86" cy="78" rx="28" ry="38" fill="rgba(16, 185, 129, 0.22)" stroke="rgba(5, 150, 105, 0.65)" strokeDasharray="2 2" strokeWidth="0.6" />
            </>
          ) : (
            <>
              <rect x="0" y="0" width="100" height="28" fill="rgba(220, 38, 38, 0.16)" />
              <rect x="0" y="28" width="100" height="30" fill="rgba(245, 158, 11, 0.14)" />
              <ellipse cx="52" cy="96" rx="56" ry="44" fill="rgba(16, 185, 129, 0.24)" stroke="rgba(5, 150, 105, 0.7)" strokeDasharray="2 2" strokeWidth="0.6" />
            </>
          )}
        </svg>
      )}
      {overlays.thumbZone && (
        <div className="absolute bottom-2 left-2 flex flex-col gap-1">
          <span className="rounded bg-[#111318]/80 px-1.5 py-0.5 font-mono text-[9px] text-emerald-200">
            Natural reach
          </span>
        </div>
      )}
    </div>
  );
}
