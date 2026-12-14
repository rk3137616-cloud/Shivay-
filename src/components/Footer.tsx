import React from 'react';
import { STORE_CONFIG } from '../data/catalog';
import { ActivePage } from './Navbar';

interface FooterProps {
  onNavigate: (page: ActivePage) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-[#DCE4E0] bg-white">
      <div className="mx-auto max-w-[1200px] px-6 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <span className="font-display text-lg font-bold text-[#111C18]">
              {STORE_CONFIG.name}
            </span>
            <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#536860]">
              Kashipur ki trusted medical store. Sabhi genuine medicines, surgical
              supplies, baby care aur daily wellness products verified stock se.
            </p>
            <p className="mt-3 text-xs text-[#6E8279]">
              {STORE_CONFIG.region}
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#111C18]">
              Quick Links
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#536860]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-[#0A7C59] cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('products')}
                  className="hover:text-[#0A7C59] cursor-pointer"
                >
                  Products
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#0A7C59] cursor-pointer"
                >
                  About
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#0A7C59] cursor-pointer"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#111C18]">
              Store Contact
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#536860]">
              <li>
                <a
                  href={`tel:+${STORE_CONFIG.phoneRaw}`}
                  className="font-mono tabular-nums hover:text-[#0A7C59]"
                >
                  {STORE_CONFIG.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${STORE_CONFIG.phoneRaw}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#0A7C59]"
                >
                  WhatsApp Enquiry
                </a>
              </li>
              <li className="font-mono text-xs tabular-nums text-[#6E8279]">
                Daily {STORE_CONFIG.hoursDisplay}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#DCE4E0] pt-6 text-xs text-[#6E8279]">
          <p>© 2026 {STORE_CONFIG.name}. All rights reserved.</p>
          <p>Prescription medicines dispensed strictly on valid medical advice.</p>
        </div>
      </div>
    </footer>
  );
};
