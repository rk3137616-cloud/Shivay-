import React, { useEffect, useMemo, useState } from 'react';
import { Box, Check, ClipboardList, FileUp, MessageCircle, Plus, Search, X } from 'lucide-react';
import {
  CATEGORIES,
  CategoryId,
  PRODUCTS,
  ProductItem,
  STORE_CONFIG,
} from '../data/catalog';
import { buildSingleProductWhatsAppUrl } from '../utils/storeStatus';
import { ProductVisual } from './ProductVisual';
import { Product3DViewer } from './Product3DViewer';

export interface BasketItem {
  product: ProductItem;
  quantity: number;
}

interface ProductsViewProps {
  selectedCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
  basket: BasketItem[];
  onAddToBasket: (product: ProductItem) => void;
  onInspect3D: (product: ProductItem) => void;
}

export const ProductsView: React.FC<ProductsViewProps> = ({
  selectedCategory,
  onSelectCategory,
  basket,
  onAddToBasket,
  onInspect3D,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: PRODUCTS.length };
    for (const item of PRODUCTS) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      const matchesCat =
        selectedCategory === 'all' || product.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.brand.toLowerCase().includes(q) ||
        product.categoryLabel.toLowerCase().includes(q) ||
        product.summary.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const [spotlightProduct, setSpotlightProduct] = useState<ProductItem>(
    () => PRODUCTS.find((p) => p.id === 'revital-h') ?? PRODUCTS[0]
  );

  // Sync spotlight when filtered category changes so the 3D stage matches the chosen section
  useEffect(() => {
    if (filteredProducts.length > 0) {
      const stillVisible = filteredProducts.some((p) => p.id === spotlightProduct.id);
      if (!stillVisible) {
        setSpotlightProduct(filteredProducts[0]);
      }
    }
  }, [filteredProducts, spotlightProduct.id]);

  const basketQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of basket) {
      map.set(entry.product.id, entry.quantity);
    }
    return map;
  }, [basket]);

  const handleReset = () => {
    setSearchQuery('');
    onSelectCategory('all');
  };

  const quickSpotlightChoices = useMemo(() => {
    if (filteredProducts.length > 0) {
      return filteredProducts.slice(0, 4);
    }
    return PRODUCTS.slice(0, 4);
  }, [filteredProducts]);

  return (
    <main>
      {/* Page Hero with Live Interactive 3D Shelf */}
      <section className="border-b border-[#DCE4E0] bg-white">
        <div className="mx-auto max-w-[1200px] px-6 py-8 lg:py-10">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <p className="text-xs font-medium text-[#0A7C59]">
                Verified Stock · 3D Pack Preview · {STORE_CONFIG.name}
              </p>
              <h1
                className="mt-2 font-display font-bold tracking-tight text-[#111C18]"
                style={{ fontSize: 'clamp(1.85rem, 3vw, 2.5rem)', lineHeight: 1.12 }}
              >
                Hamare Products
              </h1>
              <p className="mt-2.5 max-w-[54ch] text-sm leading-relaxed text-[#4B5E57] sm:text-base">
                Category chunein, 3D pack rotate karke dekhein, ya directly WhatsApp par
                enquiry karein. Sabhi products genuine aur verified stock se.
              </p>

              {/* Search Input */}
              <div className="mt-6 max-w-md">
                <label htmlFor="product-search" className="sr-only">
                  Search medicine, brand, or category
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6E8279]"
                    aria-hidden="true"
                  />
                  <input
                    id="product-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Dolo, Revital, Insulin, Omron..."
                    className="h-11 w-full rounded-lg border border-[#C8D6CF] bg-[#F7F9F8] pr-10 pl-10 text-sm text-[#111C18] placeholder-[#6E8279] transition-colors focus:border-[#0A7C59] focus:bg-white focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-[#536860] hover:bg-[#E2E8E5] cursor-pointer"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              {/* Quick 3D Stage Selector */}
              <div className="mt-5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[#536860]">
                  3D Spotlight Pack
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {quickSpotlightChoices.map((item) => {
                    const active = spotlightProduct.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSpotlightProduct(item)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#0A7C59] text-white'
                            : 'border border-[#DCE4E0] bg-[#F7F9F8] text-[#4B5E57] hover:bg-[#EFF3F1] hover:text-[#111C18]'
                        }`}
                      >
                        <Box className="h-3 w-3" aria-hidden="true" />
                        <span>{item.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Interactive 3D Product Viewer */}
            <div className="lg:col-span-6">
              <Product3DViewer
                product={spotlightProduct}
                heightClass="h-[290px] sm:h-[320px]"
              />
            </div>
          </div>

          {/* Interactive Category Filter Bar */}
          <div
            role="tablist"
            aria-label="Product categories"
            className="mt-7 flex items-center gap-2 overflow-x-auto pb-1"
          >
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category.id;
              const count = categoryCounts[category.id] ?? 0;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectCategory(category.id)}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-3.5 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7C59] ${
                    isActive
                      ? 'bg-[#0A7C59] text-white'
                      : 'border border-[#DCE4E0] bg-[#F7F9F8] text-[#4B5E57] hover:bg-[#EFF3F1] hover:text-[#111C18]'
                  }`}
                >
                  <span>{category.label}</span>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isActive ? 'text-white/80' : 'text-[#6E8279]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Catalog Grid */}
      <section className="py-10 lg:py-14">
        <div className="mx-auto max-w-[1200px] px-6">
          {/* Prescription Medicines (Rx) Upload Card */}
          <div className="mb-8 flex flex-col justify-between gap-5 rounded-xl border border-[#0A7C59]/30 bg-[#EFF7F4] p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#DCE4E0] bg-white">
                <ClipboardList className="h-5 w-5 text-[#0A7C59]" aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono text-xs font-semibold text-[#0A7C59]">
                  Rx · Prescription Medicines
                </p>
                <h2 className="mt-0.5 font-display text-lg font-bold text-[#111C18]">
                  Upload your doctor&apos;s slip
                </h2>
                <p className="mt-1 text-sm text-[#4B5E57]">
                  Send a photo of your prescription on WhatsApp for fast stock check and billing confirmation.
                </p>
              </div>
            </div>

            <a
              href={STORE_CONFIG.rxUploadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#0A7C59] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#086649] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7C59]"
            >
              <FileUp className="h-4 w-4" aria-hidden="true" />
              <span>Upload Prescription</span>
            </a>
          </div>

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-sm text-[#536860]">
            <p className="tabular-nums">
              Showing <span className="font-semibold text-[#111C18]">{filteredProducts.length}</span>{' '}
              {filteredProducts.length === 1 ? 'item' : 'items'}
              {selectedCategory !== 'all' && (
                <>
                  {' '}in{' '}
                  <span className="font-medium text-[#111C18]">
                    {CATEGORIES.find((c) => c.id === selectedCategory)?.label}
                  </span>
                </>
              )}
            </p>

            {(selectedCategory !== 'all' || searchQuery.trim() !== '') && (
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-semibold text-[#0A7C59] hover:text-[#086649] cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>

          {filteredProducts.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => {
                const qtyInList = basketQtyMap.get(product.id) ?? 0;

                return (
                  <article
                    key={product.id}
                    className="group card-3d flex flex-col overflow-hidden rounded-xl border border-[#DCE4E0] bg-white"
                  >
                    <ProductVisual product={product} />

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center gap-2 text-xs text-[#536860]">
                        <span>{product.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{product.brand}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{product.packSize}</span>
                      </div>

                      <h2 className="mt-1.5 font-display text-lg font-semibold text-[#111C18]">
                        {product.name}
                      </h2>

                      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#4B5E57]">
                        {product.summary}
                      </p>

                      {product.prescriptionNote && (
                        <p className="mt-2 text-xs font-medium text-[#9A3412]">
                          {product.prescriptionNote}
                        </p>
                      )}

                      <div className="mt-auto flex items-center gap-2 pt-5">
                        <button
                          type="button"
                          onClick={() => onAddToBasket(product)}
                          className={`inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7C59] ${
                            qtyInList > 0
                              ? 'bg-[#111C18] text-white hover:bg-[#1E2E28]'
                              : 'bg-[#0A7C59] text-white hover:bg-[#086649]'
                          }`}
                        >
                          {qtyInList > 0 ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span className="tabular-nums">In List ({qtyInList})</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Add to Enquiry</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => onInspect3D(product)}
                          aria-label={`Inspect ${product.name} in 3D`}
                          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-[#C8D6CF] bg-[#F7F9F8] px-3 text-xs font-semibold text-[#111C18] transition-colors hover:border-[#0A7C59] hover:bg-[#EFF7F4] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7C59]"
                        >
                          <Box className="h-3.5 w-3.5 text-[#0A7C59]" aria-hidden="true" />
                          <span>3D</span>
                        </button>

                        <a
                          href={buildSingleProductWhatsAppUrl(
                            product.name,
                            product.categoryLabel,
                            product.packSize
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-[#C8D6CF] bg-white px-3 text-xs font-medium text-[#111C18] transition-colors hover:bg-[#F1F5F3] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7C59]"
                        >
                          <MessageCircle
                            className="h-3.5 w-3.5 text-[#0A7C59]"
                            aria-hidden="true"
                          />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-[#DCE4E0] bg-white p-10 text-center">
              <h2 className="font-display text-lg font-semibold text-[#111C18]">
                No matching item in catalogue
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#536860]">
                Humare paas store par aur bhi prescription aur OTC medicines available
                rehti hain. Aap seedhe WhatsApp par "{searchQuery.trim()}" ki availability
                pooch sakte hain.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                {searchQuery.trim() && (
                  <a
                    href={`https://wa.me/${STORE_CONFIG.phoneRaw}?text=${encodeURIComponent(
                      `Namaste Madaan Medicose, kya aapke paas "${searchQuery.trim()}" available hai?`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0A7C59] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#086649]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Ask on WhatsApp</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex h-10 items-center rounded-lg border border-[#C8D6CF] bg-white px-5 text-sm font-medium text-[#111C18] hover:bg-[#F1F5F3] cursor-pointer"
                >
                  Show All Products
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
};
