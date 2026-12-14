import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Box,
  Camera,
  FileUp,
  MessageCircle,
  Phone,
  Plus,
} from 'lucide-react';
import {
  CategoryId,
  PRODUCTS,
  ProductItem,
  STORE_CONFIG,
  STORE_DEPARTMENTS,
  STORE_IMAGES,
} from '../data/catalog';
import {
  buildSingleProductWhatsAppUrl,
  getStoreStatus,
} from '../utils/storeStatus';
import { ProductVisual } from './ProductVisual';
import { Product3DViewer } from './Product3DViewer';
import { ActivePage } from './Navbar';

interface HomeViewProps {
  onNavigate: (page: ActivePage) => void;
  onSelectCategory: (cat: CategoryId) => void;
  onAddToBasket: (product: ProductItem) => void;
  onInspect3D: (product: ProductItem) => void;
}

const HERO_3D_IDS = [
  'revital-h',
  'dolo-650',
  'benadryl-syrup',
  'omron-bp-monitor',
  'volini-gel',
];

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  onSelectCategory,
  onAddToBasket,
  onInspect3D,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [showStorePhoto, setShowStorePhoto] = useState(false);

  const heroProducts = useMemo(
    () =>
      HERO_3D_IDS.map((id) => PRODUCTS.find((p) => p.id === id)).filter(
        (p): p is ProductItem => Boolean(p)
      ),
    []
  );
  const [activeHeroProduct, setActiveHeroProduct] = useState<ProductItem>(
    () => heroProducts[0] ?? PRODUCTS[0]
  );

  const status = getStoreStatus();
  const featuredProducts = PRODUCTS.filter((p) => p.featured).slice(0, 6);

  return (
    <main>
      {/* Section 1: Storefront Hero */}
      <section className="border-b border-[#DCE4E0] bg-white">
        <div className="mx-auto max-w-[1200px] px-6 py-12 lg:py-16">
          <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="flex flex-col justify-center lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#536860]">
                <span>Kashipur, Uttarakhand</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{STORE_CONFIG.hoursDisplay}</span>
                <span aria-hidden="true">·</span>
                <span className={status.isOpen ? 'text-[#0A7C59]' : 'text-[#9A3412]'}>
                  {status.label}
                </span>
              </div>

              <h1
                className="mt-4 font-display font-bold tracking-tight text-[#111C18]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.35rem)',
                  lineHeight: 1.08,
                  textWrap: 'balance',
                }}
              >
                Genuine Medicines & Daily Care in Kashipur.
              </h1>

              <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[#4B5E57]">
                Sabhi verified tablets, syrups, diabetes care, BP monitors, aur daily
                essentials ek jagah — interactive 3D pack preview ke saath. Prescription
                upload karein ya seedhe WhatsApp par confirm karein.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('products')}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#0A7C59] px-6 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#086649] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7C59]"
                >
                  <span>Browse Products</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <a
                  href={STORE_CONFIG.rxUploadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#C8D6CF] bg-white px-5 text-sm font-medium text-[#111C18] transition-colors duration-150 hover:bg-[#F1F5F3] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7C59]"
                >
                  <FileUp className="h-4 w-4 text-[#0A7C59]" aria-hidden="true" />
                  <span>Upload Prescription</span>
                </a>
              </div>
            </div>

            <div className="flex flex-col gap-3 lg:col-span-6">
              {!showStorePhoto ? (
                <Product3DViewer
                  product={activeHeroProduct}
                  heightClass="h-[320px] sm:h-[360px]"
                />
              ) : (
                <div className="relative h-[320px] sm:h-[360px] overflow-hidden rounded-2xl border border-[#DCE4E0] bg-[#EFF3F1]">
                  {!heroImgFailed ? (
                    <img
                      src={STORE_IMAGES.hero}
                      alt="Madaan Medicose pharmacy shelves and counter in daylight"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                      <span className="font-display text-2xl font-bold text-[#111C18]">
                        Madaan Medicose
                      </span>
                      <span className="mt-2 text-sm text-[#536860]">
                        Kashipur Pharmacy & Everyday Care
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Quick 3D Pack Switcher & Store Photo Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {heroProducts.map((item) => {
                    const isSelected = !showStorePhoto && activeHeroProduct.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setShowStorePhoto(false);
                          setActiveHeroProduct(item);
                        }}
                        className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          isSelected
                            ? 'bg-[#0A7C59] text-white'
                            : 'border border-[#DCE4E0] bg-[#F7F9F8] text-[#4B5E57] hover:bg-[#EFF3F1] hover:text-[#111C18]'
                        }`}
                      >
                        {item.name.replace(' Cough Syrup', '').replace(' Digital BP Monitor', ' BP').replace(' Pain Relief', '')}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setShowStorePhoto((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8D6CF] bg-white px-2.5 py-1.5 text-xs font-medium text-[#111C18] transition-colors hover:bg-[#F1F5F3] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {showStorePhoto ? (
                    <>
                      <Box className="h-3.5 w-3.5 text-[#0A7C59]" aria-hidden="true" />
                      <span>3D Showcase</span>
                    </>
                  ) : (
                    <>
                      <Camera className="h-3.5 w-3.5 text-[#0A7C59]" aria-hidden="true" />
                      <span>Store Photo</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* 4-Column Store Assurance Strip */}
          <div className="mt-12 grid grid-cols-2 gap-6 border-t border-[#DCE4E0] pt-8 lg:grid-cols-4">
            <div>
              <p className="font-mono text-lg font-semibold text-[#111C18] tabular-nums">
                100%
              </p>
              <p className="mt-1 text-sm text-[#536860]">
                Authorized stockist & verified batch medicines
              </p>
            </div>
            <div>
              <p className="font-mono text-lg font-semibold text-[#111C18] tabular-nums">
                Rx Slip Upload
              </p>
              <p className="mt-1 text-sm text-[#536860]">
                Send doctor prescription photo on WhatsApp
              </p>
            </div>
            <div>
              <p className="font-mono text-lg font-semibold text-[#111C18] tabular-nums">
                8:30 AM – 10:00 PM
              </p>
              <p className="mt-1 text-sm text-[#536860]">
                Open all 7 days for counter pickup & queries
              </p>
            </div>
            <div>
              <p className="font-mono text-lg font-semibold text-[#111C18] tabular-nums">
                {STORE_CONFIG.phoneDisplay}
              </p>
              <p className="mt-1 text-sm text-[#536860]">
                Direct call or WhatsApp pharmacist support
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Store Departments & Prescription Upload Grid */}
      <section className="border-b border-[#DCE4E0] bg-[#F7F9F8] py-14 lg:py-16">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#111C18] sm:text-3xl">
                Store Departments & Rx Desk
              </h2>
              <p className="mt-2 text-sm text-[#536860] sm:text-base">
                Upload your doctor&apos;s prescription directly or browse by department.
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {STORE_DEPARTMENTS.map((dept) => {
              if (dept.isRx) {
                return (
                  <div
                    key={dept.id}
                    className="group card-3d flex flex-col overflow-hidden rounded-xl border border-[#0A7C59]/35 bg-[#EFF7F4]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#DCE4E0]">
                      <img
                        src={dept.image}
                        alt={dept.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <span className="font-mono text-xs font-semibold tracking-wide text-[#0A7C59]">
                          Rx · Doctor Slip
                        </span>
                        <h3 className="mt-1 font-display text-lg font-bold text-[#111C18]">
                          {dept.title}
                        </h3>
                        <p className="mt-1 text-sm text-[#4B5E57]">{dept.subtitle}</p>
                      </div>

                      <a
                        href={STORE_CONFIG.rxUploadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#0A7C59] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#086649] whitespace-nowrap"
                      >
                        <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Upload Prescription</span>
                      </a>
                    </div>
                  </div>
                );
              }

              return (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => {
                    if (dept.categoryFilter) {
                      onSelectCategory(dept.categoryFilter);
                    }
                    onNavigate('products');
                  }}
                  className="group card-3d flex flex-col overflow-hidden rounded-xl border border-[#DCE4E0] bg-white text-left hover:border-[#0A7C59]/40 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7C59]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F1F5F3]">
                    <img
                      src={dept.image}
                      alt={dept.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="flex flex-1 items-center justify-between gap-3 p-5">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[#111C18]">
                        {dept.title}
                      </h3>
                      <p className="mt-0.5 text-sm text-[#536860]">{dept.subtitle}</p>
                    </div>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-[#8CA399] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#0A7C59]"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 3: Featured Collection Grid */}
      <section className="bg-white py-14 lg:py-16">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#111C18] sm:text-3xl">
                Popular Store Essentials
              </h2>
              <p className="mt-2 text-sm text-[#536860] sm:text-base">
                Rozana zaroorat ki medicines aur health products — add karein ya seedhe enquire karein.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('all');
                onNavigate('products');
              }}
              className="inline-flex h-10 items-center gap-1.5 text-sm font-semibold text-[#0A7C59] hover:text-[#086649] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7C59]"
            >
              <span>View All {PRODUCTS.length} Products</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <article
                key={product.id}
                className="group card-3d flex flex-col overflow-hidden rounded-xl border border-[#DCE4E0] bg-white"
              >
                <ProductVisual product={product} />

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#536860]">
                    <div className="flex items-center gap-2">
                      <span>{product.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{product.brand}</span>
                    </div>
                  </div>

                  <h3 className="mt-1.5 font-display text-lg font-semibold text-[#111C18]">
                    {product.name}
                  </h3>

                  <p className="mt-1 font-mono text-xs text-[#536860] tabular-nums">
                    {product.packSize}
                  </p>

                  <div className="mt-5 flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => onAddToBasket(product)}
                      className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0A7C59] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#086649] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7C59]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add to List</span>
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
                      <MessageCircle className="h-3.5 w-3.5 text-[#0A7C59]" aria-hidden="true" />
                      <span>Enquire</span>
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#DCE4E0] pt-8">
            <p className="text-sm text-[#4B5E57]">
              Need urgent assistance? Call our Kashipur store counter directly.
            </p>
            <a
              href={`tel:+${STORE_CONFIG.phoneRaw}`}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#C8D6CF] bg-white px-4 text-sm font-medium text-[#111C18] hover:bg-[#F1F5F3]"
            >
              <Phone className="h-4 w-4 text-[#0A7C59]" aria-hidden="true" />
              <span className="font-mono tabular-nums">{STORE_CONFIG.phoneDisplay}</span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
};
