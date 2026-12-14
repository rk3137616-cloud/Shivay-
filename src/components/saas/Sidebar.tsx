import {
  LayoutDashboard,
  ReceiptIndianRupee,
  Box,
  Package,
  CalendarClock,
  Users,
  MessageSquare,
  BarChart3,
  RotateCcw,
  Languages,
} from 'lucide-react';
import { Language, NavSection, UI_COPY } from '../../data/i18n';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  language: Language;
  onToggleLanguage: () => void;
  onResetDemo: () => void;
  counts: {
    lowOrExpiringStock: number;
    pendingRefills: number;
    newLeads: number;
  };
}

const NAV_ITEMS: { id: NavSection; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', icon: LayoutDashboard },
  { id: 'pos', icon: ReceiptIndianRupee },
  { id: 'studio3d', icon: Box },
  { id: 'inventory', icon: Package },
  { id: 'refills', icon: CalendarClock },
  { id: 'leads', icon: Users },
  { id: 'whatsapp', icon: MessageSquare },
  { id: 'analytics', icon: BarChart3 },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  language,
  onToggleLanguage,
  onResetDemo,
  counts,
}: SidebarProps) {
  const copy = UI_COPY[language];

  const getBadgeCount = (id: NavSection): number => {
    if (id === 'inventory') return counts.lowOrExpiringStock;
    if (id === 'refills') return counts.pendingRefills;
    if (id === 'leads') return counts.newLeads;
    return 0;
  };

  return (
    <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-[#134E4A] text-white md:flex">
      {/* Brand Lockup */}
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0D9488] font-display text-sm font-bold tracking-tight text-white">
          MM
        </div>
        <div className="min-w-0">
          <div className="truncate font-display text-sm font-bold text-white">
            {copy.brandName}
          </div>
          <div className="truncate text-xs text-teal-200/80">{copy.brandSub}</div>
        </div>
      </div>

      {/* Primary Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3" aria-label="Workspace">
        {NAV_ITEMS.map(({ id, icon: Icon }) => {
          const isActive = activeSection === id;
          const count = getBadgeCount(id);
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectSection(id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 ${
                isActive
                  ? 'bg-[#0D9488] text-white'
                  : 'text-teal-100/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span className="truncate whitespace-nowrap">{copy.nav[id]}</span>
              {count > 0 && (
                <span
                  className={`ml-auto rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-amber-400/20 text-amber-200'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Actions */}
      <div className="space-y-1.5 border-t border-white/10 p-3">
        <button
          type="button"
          onClick={onToggleLanguage}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-teal-100/85 transition-colors hover:bg-white/10 hover:text-white"
        >
          <Languages className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">{copy.langLabel}</span>
        </button>
        <button
          type="button"
          onClick={onResetDemo}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-teal-200/75 transition-colors hover:bg-white/10 hover:text-white"
        >
          <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">{copy.resetDemo}</span>
        </button>
      </div>
    </aside>
  );
}
