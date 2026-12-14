import React, { useState } from 'react';
import { Check, Copy, MapPin, MessageCircle, Phone } from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';
import { getStoreStatus, WEEKLY_HOURS } from '../utils/storeStatus';

export const ContactView: React.FC = () => {
  const [name, setName] = useState('');
  const [medicineQuery, setMedicineQuery] = useState('');
  const [area, setArea] = useState('');
  const [copiedPhone, setCopiedPhone] = useState(false);

  const status = getStoreStatus();
  const todayName = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
  }).format(new Date());

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(STORE_CONFIG.phoneDisplay);
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const quickEnquiryLines = [
    'Namaste Madaan Medicose,',
    name.trim() ? `Name: ${name.trim()}` : '',
    area.trim() ? `Area: ${area.trim()}` : '',
    `Enquiry: ${medicineQuery.trim() || 'Medicine availability check'}`,
  ].filter(Boolean);

  const quickWhatsAppUrl = `https://wa.me/${STORE_CONFIG.phoneRaw}?text=${encodeURIComponent(
    quickEnquiryLines.join('\n')
  )}`;

  return (
    <main>
      <section className="border-b border-[#DCE4E0] bg-white">
        <div className="mx-auto max-w-[1200px] px-6 py-12">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#536860]">
            <span>{STORE_CONFIG.city}</span>
            <span aria-hidden="true">·</span>
            <span className={status.isOpen ? 'text-[#0A7C59]' : 'text-[#9A3412]'}>
              {status.label}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{status.currentTimeIST} IST</span>
          </div>

          <h1
            className="mt-2 font-display font-bold tracking-tight text-[#111C18]"
            style={{ fontSize: 'clamp(1.85rem, 3vw, 2.5rem)', lineHeight: 1.12 }}
          >
            Contact & Store Timings
          </h1>
          <p className="mt-2.5 max-w-[58ch] text-base text-[#4B5E57]">
            Call karein ya neeche apni medicine list likh kar seedhe WhatsApp par
            bhejein.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Left Column: Direct Details + Weekly Schedule */}
            <div className="space-y-8 lg:col-span-5">
              <div className="rounded-xl border border-[#DCE4E0] bg-white p-6">
                <h2 className="font-display text-lg font-semibold text-[#111C18]">
                  Store Counter Details
                </h2>

                <div className="mt-5 space-y-5">
                  <div>
                    <p className="text-xs font-medium text-[#536860]">
                      Phone & WhatsApp
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3">
                      <a
                        href={`tel:+${STORE_CONFIG.phoneRaw}`}
                        className="inline-flex items-center gap-2 font-mono text-base font-semibold text-[#111C18] tabular-nums hover:text-[#0A7C59]"
                      >
                        <Phone className="h-4 w-4 text-[#0A7C59]" aria-hidden="true" />
                        <span>{STORE_CONFIG.phoneDisplay}</span>
                      </a>

                      <button
                        type="button"
                        onClick={handleCopyPhone}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-[#DCE4E0] bg-[#F7F9F8] px-2.5 text-xs font-medium text-[#4B5E57] hover:bg-[#EFF3F1] cursor-pointer"
                      >
                        {copiedPhone ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#0A7C59]" aria-hidden="true" />
                            <span className="text-[#0A7C59]">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="border-t border-[#DCE4E0] pt-4">
                    <p className="text-xs font-medium text-[#536860]">Address</p>
                    <div className="mt-1.5 flex items-start gap-2 text-sm text-[#111C18]">
                      <MapPin
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0A7C59]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-medium">{STORE_CONFIG.name}</p>
                        <p className="text-[#4B5E57]">{STORE_CONFIG.landmark}</p>
                        <p className="text-[#536860]">{STORE_CONFIG.region}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#DCE4E0] bg-white p-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-[#111C18]">
                    Opening Hours
                  </h2>
                  <span
                    className={`text-xs font-semibold ${
                      status.isOpen ? 'text-[#0A7C59]' : 'text-[#9A3412]'
                    }`}
                  >
                    {status.label}
                  </span>
                </div>

                <dl className="mt-4 divide-y divide-[#DCE4E0] text-sm">
                  {WEEKLY_HOURS.map((row) => {
                    const isToday = row.day === todayName;
                    return (
                      <div
                        key={row.day}
                        className="flex items-center justify-between py-2.5"
                      >
                        <dt
                          className={
                            isToday
                              ? 'font-semibold text-[#0A7C59]'
                              : 'text-[#4B5E57]'
                          }
                        >
                          {row.day}
                          {isToday ? ' (Today)' : ''}
                        </dt>
                        <dd className="font-mono text-xs font-medium text-[#111C18] tabular-nums">
                          {row.hours}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </div>
            </div>

            {/* Right Column: Direct WhatsApp Enquiry Builder */}
            <div className="lg:col-span-7">
              <div className="rounded-xl border border-[#DCE4E0] bg-white p-6 sm:p-8">
                <h2 className="font-display text-xl font-bold text-[#111C18]">
                  Quick WhatsApp Medicine Enquiry
                </h2>
                <p className="mt-1.5 text-sm text-[#536860]">
                  Medicine ka naam ya requirement likhein — message seedhe Madaan
                  Medicose ke WhatsApp par khulega.
                </p>

                <div className="mt-6 space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-medium text-[#4B5E57]"
                      >
                        Your Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Rahul Sharma"
                        className="mt-1.5 h-11 w-full rounded-lg border border-[#C8D6CF] bg-[#F7F9F8] px-3.5 text-sm text-[#111C18] placeholder-[#6E8279] focus:border-[#0A7C59] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-area"
                        className="block text-xs font-medium text-[#4B5E57]"
                      >
                        Area / Locality in Kashipur
                      </label>
                      <input
                        id="contact-area"
                        type="text"
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        placeholder="e.g. Awas Vikas / Station Road"
                        className="mt-1.5 h-11 w-full rounded-lg border border-[#C8D6CF] bg-[#F7F9F8] px-3.5 text-sm text-[#111C18] placeholder-[#6E8279] focus:border-[#0A7C59] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-query"
                      className="block text-xs font-medium text-[#4B5E57]"
                    >
                      Medicines / Items Needed
                    </label>
                    <textarea
                      id="contact-query"
                      rows={4}
                      value={medicineQuery}
                      onChange={(e) => setMedicineQuery(e.target.value)}
                      placeholder="e.g. Dolo 650 (2 strips), Betadine 100ml, Crepe Bandage..."
                      className="mt-1.5 w-full rounded-lg border border-[#C8D6CF] bg-[#F7F9F8] px-3.5 py-2.5 text-sm text-[#111C18] placeholder-[#6E8279] focus:border-[#0A7C59] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <a
                      href={quickWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#0A7C59] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#086649] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7C59]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Send on WhatsApp</span>
                    </a>

                    <a
                      href={`tel:+${STORE_CONFIG.phoneRaw}`}
                      className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#C8D6CF] bg-white px-5 text-sm font-medium text-[#111C18] hover:bg-[#F1F5F3]"
                    >
                      <Phone className="h-4 w-4 text-[#0A7C59]" aria-hidden="true" />
                      <span>Call Counter</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
