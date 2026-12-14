import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';

export type ActivePage = 'home' | 'products' | 'about' | 'contact';

interface NavbarProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  basketCount: number;
  onOpenBasket: () => void;
}

const NAV_ITEMS: Array<{ id: ActivePage; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'products', label: 'Products' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  onNavigate,
  basketCount,
  onOpenBasket,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleSelectPage = (page: ActivePage) => {
    onNavigate(page);
    setDrawerOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#DCE4E0] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleSelectPage('home')}
            className="font-display text-lg font-bold tracking-tight text-[#111C18] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A7C59] cursor-pointer"
          >
            {STORE_CONFIG.name}
          </button>

          {/* Zone 2: 4 Single-line Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPage(item.id)}
                  className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A7C59] ${
                    isActive
                      ? 'text-[#0A7C59]'
                      : 'text-[#4B5E57] hover:text-[#111C18]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#0A7C59]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenBasket}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0A7C59] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#086649] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7C59]"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>Enquiry List</span>
              <span className="font-mono text-xs tabular-nums opacity-90">
                ({basketCount})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCE4E0] text-[#111C18] transition-colors hover:bg-[#F1F5F3] md:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7C59]"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div
            className="fixed inset-0 bg-[#111C18]/40 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="fixed inset-y-0 right-0 flex w-72 max-w-[85vw] flex-col bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#DCE4E0] pb-4">
              <span className="font-display text-base font-bold text-[#111C18]">
                {STORE_CONFIG.name}
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#4B5E57] hover:bg-[#F1F5F3] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="mt-6 flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectPage(item.id)}
                    className={`flex h-11 items-center justify-between rounded-lg px-3 text-left text-base font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#0A7C59]/10 text-[#0A7C59]'
                        : 'text-[#111C18] hover:bg-[#F1F5F3]'
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="mt-auto border-t border-[#DCE4E0] pt-5">
              <p className="text-xs text-[#536860]">Direct Store Helpline</p>
              <a
                href={`tel:+${STORE_CONFIG.phoneRaw}`}
                className="mt-1 block font-mono text-sm font-medium text-[#111C18] tabular-nums hover:text-[#0A7C59]"
              >
                {STORE_CONFIG.phoneDisplay}
              </a>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
