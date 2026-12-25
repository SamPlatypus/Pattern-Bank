import { Code2, FolderKanban, Grid2x2, Tags, TrendingUp } from 'lucide-react';
import type { AppTab } from './Header';

interface MobileBottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const ITEMS: Array<{ id: AppTab; label: string; icon: typeof Grid2x2 }> = [
  { id: 'library', label: 'Library', icon: Grid2x2 },
  { id: 'trending', label: 'Trending', icon: TrendingUp },
  { id: 'boards', label: 'Boards', icon: FolderKanban },
  { id: 'tags', label: 'Tags', icon: Tags },
  { id: 'android', label: 'Code', icon: Code2 },
];

export function MobileBottomNav({ activeTab, onSelectTab }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-5 border-t border-[#E5E7EB] bg-white/95 backdrop-blur-md md:hidden dark:border-[#2A313C] dark:bg-[#161B22]/95"
    >
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTab(item.id)}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 transition-colors ${
              active
                ? 'text-[#254EDB] dark:text-[#7FA3FF]'
                : 'text-[#5F6368] dark:text-[#8B949E]'
            }`}
          >
            <Icon className="h-[20px] w-[20px]" strokeWidth={active ? 2.2 : 1.8} />
            <span className="text-[11px] font-medium leading-none">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
