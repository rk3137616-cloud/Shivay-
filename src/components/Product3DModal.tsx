import React, { useEffect } from 'react';
import { Check, MessageCircle, Plus, ShieldCheck, X } from 'lucide-react';
import { PRODUCTS, ProductItem } from '../data/catalog';
import { buildSingleProductWhatsAppUrl } from '../utils/storeStatus';
import { Product3DViewer } from './Product3DViewer';

interface Product3DModalProps {
  product: ProductItem | null;
  onSelectProduct: (product: ProductItem) => void;
  onClose: () => void;
  onAddToBasket: (product: ProductItem) => void;
  qtyInList: number;
}

export const Product3DModal: React.FC<Product3DModalProps> = ({
  product,
  onSelectProduct,
  onClose,
  onAddToBasket,
  qtyInList,
}) => {
  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const relatedProducts = PRODUCTS.filter(
    (item) => item.category === product.category && item.id !== product.id
  ).slice(0, 3);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`3D product inspection for ${product.name}`}
    >
      <div
        className="fixed inset-0 bg-[#111C18]/65"
        onClick={onClose}
      />

      <div className="relative z-10 flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#DCE4E0] bg-white shadow-2xl lg:grid lg:grid-cols-12">
        {/* Left/Top 3D Stage */}
        <div className="bg-[#EEF4F1] p-3 sm:p-4 lg:col-span-7">
          <Product3DViewer
            product={product}
            heightClass="h-[320px] sm:h-[400px] lg:h-[440px]"
            showProductBadge={false}
          />
        </div>

        {/* Right/Bottom Product Details */}
        <div className="flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-semibold text-[#0A7C59]">
                  {product.categoryLabel} · {product.brand}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#111C18]">
                  {product.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close 3D viewer"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DCE4E0] text-[#4B5E57] transition-colors hover:bg-[#F1F5F3] hover:text-[#111C18] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 border-y border-[#DCE4E0] py-3 text-xs">
              <span className="font-mono font-semibold text-[#111C18] tabular-nums">
                {product.packSize}
              </span>
              <span aria-hidden="true" className="text-[#9DB2A8]">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#0A7C59]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {product.mrpNote}
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#4B5E57]">
              {product.summary}
            </p>

            {product.prescriptionNote && (
              <p className="mt-3 rounded-lg border border-[#FDBA74] bg-[#FFF7ED] px-3 py-2 text-xs font-medium text-[#9A3412]">
                {product.prescriptionNote}
              </p>
            )}

            {relatedProducts.length > 0 && (
              <div className="mt-6">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[#536860]">
                  Inspect Related in {product.categoryLabel}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {relatedProducts.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => onSelectProduct(rel)}
                      className="rounded-lg border border-[#DCE4E0] bg-[#F7F9F8] px-3 py-1.5 text-xs font-medium text-[#111C18] transition-colors hover:border-[#0A7C59] hover:bg-[#EFF7F4] cursor-pointer"
                    >
                      {rel.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-col gap-2.5 border-t border-[#DCE4E0] pt-5 sm:flex-row">
            <button
              type="button"
              onClick={() => onAddToBasket(product)}
              className={`inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                qtyInList > 0
                  ? 'bg-[#111C18] text-white hover:bg-[#1E2E28]'
                  : 'bg-[#0A7C59] text-white hover:bg-[#086649]'
              }`}
            >
              {qtyInList > 0 ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span className="tabular-nums">In List ({qtyInList}) · Add</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add to Enquiry</span>
                </>
              )}
            </button>

            <a
              href={buildSingleProductWhatsAppUrl(
                product.name,
                product.categoryLabel,
                product.packSize
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#C8D6CF] bg-white px-4 text-sm font-medium text-[#111C18] transition-colors hover:bg-[#F1F5F3] whitespace-nowrap shrink-0"
            >
              <MessageCircle className="h-4 w-4 text-[#0A7C59]" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
