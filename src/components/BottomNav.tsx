import { Home, ScanLine, Sprout, TrendingUp, Mic, LayoutGrid } from 'lucide-react';
import { Language, NavTab } from '../types';

interface BottomNavProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
  lang: Language;
}

const LABELS: Record<NavTab, Record<Language, string>> = {
  home: { ta: 'முகப்பு', en: 'Home', hi: 'होम' },
  doctor: { ta: 'AI மருத்துவர்', en: 'AI Doctor', hi: 'AI डॉक्टर' },
  farms: { ta: 'வயல்கள்', en: 'Farms', hi: 'खेत' },
  market: { ta: 'சந்தை', en: 'Market', hi: 'बाज़ार' },
  assistant: { ta: 'உதவி', en: 'AI Chat', hi: 'AI चैट' },
  more: { ta: 'மேலும்', en: 'More', hi: 'और' },
};

export function BottomNav({ activeTab, onSelect, lang }: BottomNavProps) {
  const items: Array<{ id: NavTab; Icon: typeof Home }> = [
    { id: 'home', Icon: Home },
    { id: 'doctor', Icon: ScanLine },
    { id: 'farms', Icon: Sprout },
    { id: 'market', Icon: TrendingUp },
    { id: 'assistant', Icon: Mic },
    { id: 'more', Icon: LayoutGrid },
  ];

  return (
    <nav
      aria-label="Main navigation"
      className="fixed right-0 bottom-0 left-0 z-40 h-16 border-t border-forest-900/10 bg-white/95 backdrop-blur-md print:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="mx-auto grid h-full max-w-6xl grid-cols-6 items-center px-1">
        {items.map(({ id, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl transition cursor-pointer ${
                isActive
                  ? 'text-forest-900 font-semibold'
                  : 'text-forest-900/55 hover:text-forest-900/85'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              <span
                className={`flex h-7 w-10 items-center justify-center rounded-full transition-colors ${
                  isActive ? 'bg-mint-100 text-forest-900' : 'bg-transparent'
                }`}
              >
                <Icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 2.4 : 1.9} />
              </span>
              <span className="max-w-[68px] truncate text-[10px] leading-none whitespace-nowrap sm:text-[11px] sm:max-w-none">
                {LABELS[id][lang]}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
