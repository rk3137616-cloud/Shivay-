import React from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { STORE_CONFIG, STORE_IMAGES } from '../data/catalog';
import { ActivePage } from './Navbar';

interface AboutViewProps {
  onNavigate: (page: ActivePage) => void;
}

export const AboutView: React.FC<AboutViewProps> = ({ onNavigate }) => {
  return (
    <main>
      <section className="border-b border-[#DCE4E0] bg-white">
        <div className="mx-auto max-w-[1200px] px-6 py-12 lg:py-16">
          <p className="text-xs font-medium text-[#0A7C59]">
            About {STORE_CONFIG.name} · Kashipur
          </p>
          <h1
            className="mt-2 max-w-2xl font-display font-bold tracking-tight text-[#111C18]"
            style={{
              fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)',
              lineHeight: 1.1,
              textWrap: 'balance',
            }}
          >
            Kashipur’s Neighbourhood Pharmacy Built on Genuine Stock & Care.
          </h1>
          <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-[#4B5E57]">
            Madaan Medicose har parivar ko sahi dawa, verified batch stock, aur clear
            counter guidance dene ke liye dedicated hai. Chahe regular prescription
            medicines hon, surgical dressings, baby care ya daily supplements — hum
            har item authorized distributors se hi procure karte hain.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="overflow-hidden rounded-2xl bg-[#EFF3F1] lg:col-span-6">
              <img
                src={STORE_IMAGES.hero}
                alt="Madaan Medicose clean shelving and pharmacy consultation counter"
                referrerPolicy="no-referrer"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            <div className="space-y-8 lg:col-span-6">
              <div className="border-b border-[#DCE4E0] pb-6">
                <h2 className="font-display text-lg font-semibold text-[#111C18]">
                  01. Verified Manufacturer Sourcing
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5E57]">
                  Every strip, syrup bottle, and surgical pack is sourced directly
                  through licensed pharmaceutical stockists with intact batch numbers
                  and clear expiry verification.
                </p>
              </div>

              <div className="border-b border-[#DCE4E0] pb-6">
                <h2 className="font-display text-lg font-semibold text-[#111C18]">
                  02. Proper Cold-Chain & Shelf Hygiene
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5E57]">
                  Temperature-sensitive formulations, eye drops, and pediatric syrups
                  are stored under regulated store conditions to preserve full potency.
                </p>
              </div>

              <div>
                <h2 className="font-display text-lg font-semibold text-[#111C18]">
                  03. Fast WhatsApp Confirmation Before You Visit
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5E57]">
                  Store aane se pehle aap phone ya WhatsApp par stock aur availability
                  confirm kar sakte hain, taaki aapko bina waiting ke seedhe counter se
                  order mil sake.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[#DCE4E0] bg-white py-12">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-6 px-6">
          <div>
            <h2 className="font-display text-xl font-bold text-[#111C18]">
              Need a medicine checked right now?
            </h2>
            <p className="mt-1 text-sm text-[#536860]">
              Browse our product list or message our counter directly on WhatsApp.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#0A7C59] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#086649] cursor-pointer"
            >
              <span>Browse Products</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <a
              href={`https://wa.me/${STORE_CONFIG.phoneRaw}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#C8D6CF] bg-white px-5 text-sm font-medium text-[#111C18] hover:bg-[#F1F5F3]"
            >
              <MessageCircle className="h-4 w-4 text-[#0A7C59]" aria-hidden="true" />
              <span>Message Store</span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
};
