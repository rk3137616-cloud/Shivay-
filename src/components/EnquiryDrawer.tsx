import React, { useState } from 'react';
import { Check, Copy, MessageCircle, Minus, Plus, Trash2, X } from 'lucide-react';
import { BasketItem } from './ProductsView';
import { buildBasketWhatsAppUrl } from '../utils/storeStatus';

interface EnquiryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  basket: BasketItem[];
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearBasket: () => void;
  onBrowseProducts: () => void;
}

export const EnquiryDrawer: React.FC<EnquiryDrawerProps> = ({
  isOpen,
  onClose,
  basket,
  onUpdateQty,
  onRemoveItem,
  onClearBasket,
  onBrowseProducts,
}) => {
  const [customerNote, setCustomerNote] = useState('');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const totalUnits = basket.reduce((sum, entry) => sum + entry.quantity, 0);

  const formattedPlainList = [
    'Madaan Medicose — Enquiry List:',
    ...basket.map(
      (entry, idx) =>
        `${idx + 1}. ${entry.product.name} (${entry.product.packSize}) × ${entry.quantity}`
    ),
    ...(customerNote.trim() ? [`Note: ${customerNote.trim()}`] : []),
  ].join('\n');

  const handleCopyList = async () => {
    try {
      await navigator.clipboard.writeText(formattedPlainList);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted frames
    }
  };

  const whatsappUrl = buildBasketWhatsAppUrl(
    basket.map((entry) => ({
      name: entry.product.name,
      brand: entry.product.brand,
      packSize: entry.product.packSize,
      quantity: entry.quantity,
    })),
    customerNote
  );

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label="Enquiry List"
    >
      <div
        className="fixed inset-0 bg-[#111C18]/45 backdrop-blur-[1px]"
        onClick={onClose}
      />

      <aside className="fixed inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#DCE4E0] px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#111C18]">
              Enquiry List
            </h2>
            <p className="font-mono text-xs text-[#536860] tabular-nums">
              {basket.length} {basket.length === 1 ? 'product' : 'products'} · {totalUnits}{' '}
              {totalUnits === 1 ? 'unit' : 'units'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close enquiry list"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#4B5E57] hover:bg-[#F1F5F3] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {basket.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-display text-base font-semibold text-[#111C18]">
                Your enquiry list is empty
              </p>
              <p className="mt-2 max-w-xs text-sm text-[#536860]">
                Products page se medicines ya daily essentials add karein, phir ek
                saath WhatsApp par availability confirm karein.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseProducts();
                }}
                className="mt-5 inline-flex h-10 items-center rounded-lg bg-[#0A7C59] px-5 text-sm font-semibold text-white hover:bg-[#086649] cursor-pointer"
              >
                Browse Products
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {basket.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex items-start justify-between gap-4 border-b border-[#DCE4E0] pb-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[#536860]">
                      {product.categoryLabel} · {product.brand}
                    </p>
                    <h3 className="mt-0.5 truncate font-display text-sm font-semibold text-[#111C18]">
                      {product.name}
                    </h3>
                    <p className="mt-0.5 font-mono text-xs text-[#6E8279] tabular-nums">
                      {product.packSize}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="inline-flex h-9 items-center rounded-lg border border-[#C8D6CF] bg-[#F7F9F8]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, -1)}
                        aria-label={`Decrease quantity for ${product.name}`}
                        className="flex h-9 w-8 items-center justify-center text-[#111C18] hover:bg-[#E2E8E5] rounded-l-lg cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="w-7 text-center font-mono text-xs font-semibold text-[#111C18] tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product.id, 1)}
                        aria-label={`Increase quantity for ${product.name}`}
                        className="flex h-9 w-8 items-center justify-center text-[#111C18] hover:bg-[#E2E8E5] rounded-r-lg cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id)}
                      aria-label={`Remove ${product.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#6E8279] hover:bg-[#F1F5F3] hover:text-[#9A3412] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}

              <div className="pt-2">
                <label
                  htmlFor="enquiry-note"
                  className="block text-xs font-medium text-[#4B5E57]"
                >
                  Optional Note (Pickup time, extra medicine name, etc.)
                </label>
                <textarea
                  id="enquiry-note"
                  rows={2}
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  placeholder="e.g. Shaam 6 baje pickup karunga"
                  className="mt-1.5 w-full rounded-lg border border-[#C8D6CF] bg-[#F7F9F8] px-3 py-2 text-sm text-[#111C18] placeholder-[#6E8279] focus:border-[#0A7C59] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {basket.length > 0 && (
          <div className="border-t border-[#DCE4E0] bg-[#F7F9F8] px-6 py-4">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0A7C59] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#086649]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Send Enquiry on WhatsApp</span>
            </a>

            <div className="mt-3 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleCopyList}
                className="inline-flex h-9 items-center gap-1.5 text-xs font-medium text-[#4B5E57] hover:text-[#111C18] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#0A7C59]" aria-hidden="true" />
                    <span className="text-[#0A7C59]">Copied to clipboard</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy list</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onClearBasket}
                className="h-9 text-xs font-medium text-[#6E8279] hover:text-[#9A3412] cursor-pointer"
              >
                Clear list
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
