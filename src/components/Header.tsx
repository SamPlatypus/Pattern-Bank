export type AppTab = 'library' | 'trending' | 'boards' | 'tags' | 'android';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenAdd: () => void;
}

const NAV_ITEMS: Array<{ id: AppTab; label: string }> = [
  { id: 'library', label: 'Library' },
  { id: 'trending', label: 'Trending' },
  { id: 'boards', label: 'Boards' },
  { id: 'tags', label: 'Tags' },
  { id: 'android', label: 'Android Code' },
];

export function Header({ activeTab, onSelectTab, onOpenAdd }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-[#F8F9FA]/95 backdrop-blur-md dark:border-[#2A313C] dark:bg-[#0E1116]/95">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-8 px-5 sm:px-8">
        <button
          type="button"
          onClick={() => onSelectTab('library')}
          className="whitespace-nowrap shrink-0 font-[var(--font-display)] text-lg font-bold tracking-tight text-[#111318] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 dark:text-[#E6EDF3]"
        >
          PatternBank
        </button>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative whitespace-nowrap shrink-0 py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 ${
                  active
                    ? 'text-[#111318] dark:text-[#E6EDF3]'
                    : 'text-[#5F6368] hover:text-[#111318] dark:text-[#8B949E] dark:hover:text-[#E6EDF3]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[19px] h-0.5 bg-[#254EDB] dark:bg-[#7FA3FF]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onOpenAdd}
          className="whitespace-nowrap shrink-0 rounded-lg bg-[#254EDB] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1D40B8] focus-visible:outline-2 focus-visible:outline-offset-2 dark:bg-[#3B6EF5] dark:hover:bg-[#5280FA]"
        >
          Add Pattern
        </button>
      </div>
    </header>
  );
}
