import { Plus } from 'lucide-react';
import { Language, NavSection, UI_COPY } from '../../data/i18n';

interface TopbarProps {
  activeSection: NavSection;
  language: Language;
  onPrimaryAction: () => void;
}

export function Topbar({ activeSection, language, onPrimaryAction }: TopbarProps) {
  const copy = UI_COPY[language];
  const sectionMeta = copy.sections[activeSection];

  const ctaLabelMap: Record<NavSection, string> = {
    dashboard: copy.newBillCta,
    pos: copy.addMedicineCta,
    studio3d: copy.openPosCta,
    inventory: copy.addMedicineCta,
    refills: copy.addRefillCta,
    leads: copy.addLeadCta,
    whatsapp: copy.newMessageCta,
    analytics: copy.exportCsvCta,
  };

  const todayFormatted = new Date().toLocaleDateString(
    language === 'hi' ? 'hi-IN' : 'en-IN',
    {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }
  );

  return (
    <header className="no-print sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 md:h-16 md:px-7">
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#134E4A] font-display text-xs font-bold text-white md:hidden">
          MM
        </div>
        <div className="min-w-0">
          <div className="hidden items-center gap-2 text-xs text-slate-500 md:flex">
            <span className="font-medium text-slate-600">{copy.brandName}</span>
            <span aria-hidden="true">/</span>
            <span className="truncate font-medium text-[#0F766E]">
              {copy.nav[activeSection]}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-slate-500">
              {todayFormatted}
            </span>
          </div>
          <h1 className="truncate font-display text-sm font-bold text-slate-900 md:text-lg">
            {sectionMeta.title}
          </h1>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <button
          type="button"
          onClick={onPrimaryAction}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg bg-[#0D9488] px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-white transition-colors duration-150 hover:bg-[#0F766E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D9488]"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{ctaLabelMap[activeSection]}</span>
        </button>
      </div>
    </header>
  );
}
