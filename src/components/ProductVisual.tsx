import React, { useState } from 'react';
import { CATEGORY_IMAGE_MAP, CategoryId, ProductItem } from '../data/catalog';

interface ProductVisualProps {
  product: ProductItem;
}

const PRODUCT_THEME: Record<string, { accent: string; tint: string; badgeText: string }> = {
  combiflam: { accent: '#B91C1C', tint: '#FEF2F2', badgeText: 'Sanofi · Pain Relief' },
  'azithral-500': { accent: '#0369A1', tint: '#F0F9FF', badgeText: 'Alembic · Rx 500mg' },
  'benadryl-syrup': { accent: '#C2410C', tint: '#FFF7ED', badgeText: 'J&J · Cough Formula' },
  'ascoril-ls': { accent: '#0F766E', tint: '#F0FDFA', badgeText: 'Glenmark · 100ml' },
  'surgical-gloves': { accent: '#1D4ED8', tint: '#EFF6FF', badgeText: 'Sterile Examination' },
  'pampers-diapers': { accent: '#0D9488', tint: '#F0FDFA', badgeText: 'P&G · All Sizes' },
  'johnson-baby-lotion': { accent: '#DB2777', tint: '#FDF2F8', badgeText: 'Mild Baby Care' },
  zincovit: { accent: '#7C3AED', tint: '#F5F3FF', badgeText: 'Apex · Multivitamin' },
  'himalaya-liv52': { accent: '#047857', tint: '#ECFDF5', badgeText: 'Himalaya · Herbal' },
  'dettol-soap': { accent: '#0A7C59', tint: '#ECFDF5', badgeText: 'Reckitt · Original' },
  'hand-sanitizer': { accent: '#0284C7', tint: '#F0F9FF', badgeText: '70% Alcohol Gel' },
  'insulin-pen-care': { accent: '#1E40AF', tint: '#EFF6FF', badgeText: 'Cold-Chain · Rx' },
  'ciplox-drops': { accent: '#0369A1', tint: '#F0F9FF', badgeText: 'Cipla · Sterile 10ml' },
};

function BrandedPackArtwork({ product }: { product: ProductItem }) {
  const theme = PRODUCT_THEME[product.id] ?? {
    accent: '#0A7C59',
    tint: '#EFF7F4',
    badgeText: product.brand,
  };

  const cat: Exclude<CategoryId, 'all'> = product.category;
  const shortTitle = product.name.toUpperCase();

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center p-5 select-none"
      style={{
        background: `linear-gradient(155deg, ${theme.tint} 0%, #F4F7F5 55%, #E8EFEC 100%)`,
      }}
    >
      {cat === 'tablets' || cat === 'supplements' ? (
        <div className="relative flex w-56 flex-col overflow-hidden rounded-xl border border-[#CBD5E1] bg-white shadow-sm">
          <div className="h-2.5 w-full" style={{ backgroundColor: theme.accent }} />
          <div className="p-4">
            <div className="flex items-center justify-between text-[10px] font-mono text-[#536860]">
              <span>{product.brand.toUpperCase()}</span>
              <span>{product.packSize}</span>
            </div>
            <p
              className="mt-2 font-display text-lg font-extrabold tracking-tight"
              style={{ color: theme.accent }}
            >
              {shortTitle}
            </p>
            <div className="mt-3 flex items-center gap-1.5">
              {[0, 1, 2, 3, 4].map((slot) => (
                <span
                  key={slot}
                  className="h-3.5 w-3.5 rounded-full border"
                  style={{
                    borderColor: theme.accent,
                    backgroundColor: theme.tint,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      ) : cat === 'syrups' || cat === 'drops' || cat === 'baby' || cat === 'daily' || cat === 'ayurvedic' ? (
        <div className="flex items-end gap-3">
          <div className="flex flex-col items-center">
            <div
              className="h-4 w-10 rounded-t-md"
              style={{ backgroundColor: theme.accent }}
            />
            <div className="flex h-32 w-24 flex-col justify-between rounded-xl border border-[#CBD5E1] bg-white p-2.5 shadow-sm">
              <div
                className="rounded-md px-1.5 py-1 text-center"
                style={{ backgroundColor: theme.tint }}
              >
                <p
                  className="font-display text-[11px] leading-tight font-extrabold tracking-tight"
                  style={{ color: theme.accent }}
                >
                  {shortTitle}
                </p>
              </div>
              <div className="space-y-1 text-center">
                <p className="font-mono text-[9px] font-semibold text-[#111C18]">
                  {product.brand}
                </p>
                <p className="font-mono text-[9px] text-[#536860] tabular-nums">
                  {product.packSize}
                </p>
              </div>
            </div>
          </div>

          <div className="flex h-36 w-24 flex-col justify-between overflow-hidden rounded-lg border border-[#CBD5E1] bg-white shadow-sm">
            <div className="h-3 w-full" style={{ backgroundColor: theme.accent }} />
            <div className="px-2.5 py-2">
              <p className="font-mono text-[9px] text-[#6E8279] uppercase">
                {product.categoryLabel}
              </p>
              <p
                className="mt-1 font-display text-xs leading-snug font-extrabold"
                style={{ color: theme.accent }}
              >
                {shortTitle}
              </p>
            </div>
            <div className="border-t border-[#E2E8E5] bg-[#F8FAFC] px-2.5 py-1.5">
              <p className="font-mono text-[9px] text-[#536860] truncate">
                {theme.badgeText}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative flex w-56 flex-col overflow-hidden rounded-xl border border-[#CBD5E1] bg-white shadow-sm">
          <div
            className="flex items-center justify-between px-3.5 py-2 text-white"
            style={{ backgroundColor: theme.accent }}
          >
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wide">
              {product.brand}
            </span>
            <span className="font-mono text-[10px] opacity-90">{product.categoryLabel}</span>
          </div>
          <div className="p-4">
            <p className="font-display text-base font-extrabold tracking-tight text-[#111C18]">
              {shortTitle}
            </p>
            <p className="mt-1 font-mono text-[11px] text-[#536860] tabular-nums">
              {product.packSize}
            </p>
            <p className="mt-2 font-mono text-[10px]" style={{ color: theme.accent }}>
              {theme.badgeText}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export const ProductVisual: React.FC<ProductVisualProps> = ({ product }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedImage = product.image ?? CATEGORY_IMAGE_MAP[product.category];

  if (resolvedImage && !imgFailed) {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F1F5F3]">
        <img
          src={resolvedImage}
          alt={`${product.name} — ${product.brand}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F1F5F3]">
      <BrandedPackArtwork product={product} />
    </div>
  );
};
