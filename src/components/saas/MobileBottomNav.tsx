import { useState } from 'react';
import {
  BarChart3,
  Box,
  CalendarClock,
  Languages,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Package,
  ReceiptIndianRupee,
  RotateCcw,
  Users,
  X,
} from 'lucide-react';
import { Language, NavSection, UI_COPY } from '../../data/i18n';

interface MobileBottomNavProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  language: Language;
  onToggleLanguage: () => void;
  onResetDemo: () => void;
  cartCount: number;
  counts: {
    lowOrExpiringStock: number;
    pendingRefills: number;
    newLeads: number;
  };
}

export function MobileBottomNav({
  activeSection,
  onSelectSection,
  language,
  onToggleLanguage,
  onResetDemo,
  cartCount,
  counts,
}: MobileBottomNavProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const copy = UI_COPY[language];

  const isMoreSection =
    activeSection === 'refills' ||
    activeSection === 'leads' ||
    activeSection === 'whatsapp' ||
    activeSection === 'analytics';

  const handleNav = (section: NavSection) => {
    onSelectSection(section);
    setMoreOpen(false);
  };

  return (
    <>
      {/* Slide-up More Drawer */}
      {moreOpen && (
        <div
          className="no-print fixed inset-0 z-40 flex items-end bg-slate-900/50 md:hidden"
          onClick={() => setMoreOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="More workspace tools"
        >
          <div
            className="w-full rounded-t-2xl border-t border-slate-200 bg-white px-4 pt-3 pb-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300" />
            <div className="mb-3 flex items-center justify-between px-1">
              <span className="font-display text-sm font-bold text-slate-900">
                {copy.brandName}
              </span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  {
                    id: 'refills',
                    icon: CalendarClock,
                    badge: counts.pendingRefills,
                  },
                  { id: 'leads', icon: Users, badge: counts.newLeads },
                  { id: 'whatsapp', icon: MessageSquare, badge: 0 },
                  { id: 'analytics', icon: BarChart3, badge: 0 },
                ] as const
              ).map(({ id, icon: Icon, badge }) => {
                const active = activeSection === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleNav(id)}
                    className={`flex min-h-[52px] items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[#0D9488] bg-teal-50 text-[#0F766E]'
                        : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{copy.nav[id]}</span>
                    {badge > 0 && (
                      <span className="ml-auto font-mono text-[11px] font-bold text-amber-700 tabular-nums">
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => {
                  onToggleLanguage();
                  setMoreOpen(false);
                }}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700"
              >
                <Languages className="h-4 w-4" aria-hidden="true" />
                <span>{copy.langLabel}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDemo();
                  setMoreOpen(false);
                }}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>{copy.resetDemo}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="no-print fixed inset-x-0 bottom-0 z-30 grid h-[58px] grid-cols-5 border-t border-slate-200 bg-white md:hidden"
      >
        {(
          [
            {
              id: 'dashboard',
              label: copy.mobileNav.dashboard,
              icon: LayoutDashboard,
              badge: 0,
            },
            {
              id: 'pos',
              label: copy.mobileNav.pos,
              icon: ReceiptIndianRupee,
              badge: cartCount,
            },
            {
              id: 'studio3d',
              label: copy.mobileNav.studio3d,
              icon: Box,
              badge: 0,
            },
            {
              id: 'inventory',
              label: copy.mobileNav.inventory,
              icon: Package,
              badge: counts.lowOrExpiringStock,
            },
          ] as const
        ).map(({ id, label, icon: Icon, badge }) => {
          const active = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleNav(id)}
              className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
                active ? 'text-[#0F766E]' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="relative">
                <Icon className="h-5 w-5" aria-hidden="true" />
                {badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 rounded bg-[#0D9488] px-1 font-mono text-[9px] font-bold text-white tabular-nums">
                    {badge}
                  </span>
                )}
              </div>
              <span className="truncate">{label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMoreOpen((prev) => !prev)}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
            isMoreSection || moreOpen
              ? 'text-[#0F766E]'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
          <span>{copy.mobileNav.more}</span>
        </button>
      </nav>
    </>
  );
}
