import { useMemo, useState } from 'react';
import { Box, CheckCircle2, Minus, Plus, Search, Trash2 } from 'lucide-react';
import {
  MedCategory,
  MedicineItem,
  PaymentMode,
  RefillReminder,
} from '../../data/saasDemoData';
import {
  formatINR,
  getMedicineHealth,
  getMedicineImage,
} from '../../utils/pharmacyHelpers';
import { MedicineThumb } from './MedicineThumb';

export interface PosCartItem {
  medicineId: string;
  qty: number;
}

interface PosBillingViewProps {
  medicines: MedicineItem[];
  refills: RefillReminder[];
  cart: PosCartItem[];
  customerName: string;
  customerPhone: string;
  onChangeCustomerName: (val: string) => void;
  onChangeCustomerPhone: (val: string) => void;
  onAddToCart: (medicineId: string) => void;
  onUpdateCartQty: (medicineId: string, delta: number) => void;
  onRemoveFromCart: (medicineId: string) => void;
  onClearCart: () => void;
  onInspect3D: (med: MedicineItem) => void;
  onCheckout: (payload: {
    discountPercent: number;
    paymentMode: PaymentMode;
    sendWhatsapp: boolean;
  }) => void;
}

const CATEGORIES: ('All' | MedCategory)[] = [
  'All',
  'Cardiac & BP',
  'Diabetes Care',
  'Tablets & Capsules',
  'Syrups & Liquids',
  'Surgical & First Aid',
  'Medical Devices',
  'Supplements',
  'Eye & Ear Drops',
  'Baby Care',
];

const PAYMENT_MODES: PaymentMode[] = ['UPI', 'Cash', 'Card', 'Credit'];
const DISCOUNT_OPTIONS = [0, 5, 10, 15];

export function PosBillingView({
  medicines,
  refills,
  cart,
  customerName,
  customerPhone,
  onChangeCustomerName,
  onChangeCustomerPhone,
  onAddToCart,
  onUpdateCartQty,
  onRemoveFromCart,
  onClearCart,
  onInspect3D,
  onCheckout,
}: PosBillingViewProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | MedCategory>('All');
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('UPI');
  const [sendWhatsapp, setSendWhatsapp] = useState<boolean>(true);
  const [mobileTab, setMobileTab] = useState<'catalog' | 'cart'>('catalog');

  const medById = useMemo(
    () => new Map(medicines.map((m) => [m.id, m])),
    [medicines]
  );

  const filteredMedicines = useMemo(() => {
    const q = search.trim().toLowerCase();
    return medicines.filter((m) => {
      if (selectedCategory !== 'All' && m.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.genericSalt.toLowerCase().includes(q) ||
        m.brand.toLowerCase().includes(q) ||
        m.batchNo.toLowerCase().includes(q)
      );
    });
  }, [medicines, search, selectedCategory]);

  const cartDetailed = useMemo(() => {
    return cart
      .map((entry) => {
        const med = medById.get(entry.medicineId);
        if (!med) return null;
        const lineTotal = med.saleRate * entry.qty;
        return { ...entry, med, lineTotal };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [cart, medById]);

  const totalUnits = cartDetailed.reduce((s, i) => s + i.qty, 0);
  const subtotal = cartDetailed.reduce((sum, item) => sum + item.lineTotal, 0);
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const grandTotal = Math.max(0, subtotal - discountAmount);

  const gstTotal = cartDetailed.reduce((sum, item) => {
    const discountedLine = item.lineTotal * (1 - discountPercent / 100);
    const gstIncluded =
      discountedLine - discountedLine / (1 + item.med.gstPercent / 100);
    return sum + gstIncluded;
  }, 0);

  const handleQuickPickPatient = (refillId: string) => {
    const found = refills.find((r) => r.id === refillId);
    if (!found) return;
    onChangeCustomerName(found.patientName);
    onChangeCustomerPhone(found.phone);
  };

  return (
    <div className="space-y-4">
      {/* Mobile Sub-View Toggle */}
      <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-white p-1 xl:hidden">
        <button
          type="button"
          onClick={() => setMobileTab('catalog')}
          className={`min-h-[42px] rounded-lg px-3 text-xs font-semibold transition-colors ${
            mobileTab === 'catalog'
              ? 'bg-[#0D9488] text-white'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Medicines ({filteredMedicines.length})
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('cart')}
          className={`min-h-[42px] rounded-lg px-3 text-xs font-semibold transition-colors ${
            mobileTab === 'cart'
              ? 'bg-[#0D9488] text-white'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Bill Cart ({totalUnits}) · {formatINR(grandTotal)}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Search & Medicine Catalog */}
        <div
          className={`space-y-4 xl:col-span-8 ${
            mobileTab === 'cart' ? 'hidden xl:block' : 'block'
          }`}
        >
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search medicine, salt, brand, or batch..."
                  className="min-h-[42px] w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none"
                />
              </div>
              <select
                aria-label="Filter by medicine category"
                value={selectedCategory}
                onChange={(e) =>
                  setSelectedCategory(e.target.value as 'All' | MedCategory)
                }
                className="min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-[#0D9488] focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Medicine List */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-500">
              <span>Medicine & Batch ({filteredMedicines.length})</span>
              <span>Rate / 3D / Add</span>
            </div>

            {filteredMedicines.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                No medicines match &ldquo;{search}&rdquo;. Try searching by generic salt or clear filters.
              </div>
            ) : (
              <div className="max-h-[580px] divide-y divide-slate-100 overflow-y-auto">
                {filteredMedicines.map((med) => {
                  const health = getMedicineHealth(med);
                  const inCartQty =
                    cart.find((c) => c.medicineId === med.id)?.qty ?? 0;
                  const isDisabled = med.stock <= 0 || inCartQty >= med.stock;

                  return (
                    <div
                      key={med.id}
                      className="flex items-center justify-between gap-2 px-3.5 py-3 transition-colors hover:bg-slate-50 sm:gap-4 sm:px-4"
                    >
                      <button
                        type="button"
                        disabled={isDisabled}
                        onClick={() => onAddToCart(med.id)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left disabled:cursor-not-allowed disabled:opacity-55"
                      >
                        <MedicineThumb
                          src={getMedicineImage(med)}
                          alt={med.name}
                          sizeClass="h-10 w-10"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-sm font-semibold text-slate-900">
                              {med.name}
                            </span>
                            {inCartQty > 0 && (
                              <span className="rounded bg-[#CCFBF1] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#0F766E]">
                                In Cart: {inCartQty}
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 truncate text-xs text-slate-500">
                            {med.genericSalt} · Rack {med.rack} ·{' '}
                            <span className="font-mono">{med.batchNo}</span> ·{' '}
                            <span
                              className={`font-semibold tabular-nums ${
                                health === 'out'
                                  ? 'text-red-600'
                                  : health === 'low'
                                  ? 'text-amber-700'
                                  : 'text-emerald-700'
                              }`}
                            >
                              {med.stock <= 0 ? 'Out of stock' : `${med.stock} left`}
                            </span>
                          </div>
                        </div>
                      </button>

                      <div className="flex shrink-0 items-center gap-2">
                        <div className="text-right">
                          <div className="font-mono text-sm font-bold text-[#0F766E] tabular-nums">
                            {formatINR(med.saleRate)}
                          </div>
                          <div className="font-mono text-[10px] text-slate-500">
                            GST {med.gstPercent}%
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onInspect3D(med)}
                          aria-label={`Inspect ${med.name} in 3D`}
                          title="Inspect 3D Pack"
                          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#0D9488] hover:text-[#0F766E]"
                        >
                          <Box className="h-4 w-4" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          disabled={isDisabled}
                          onClick={() => onAddToCart(med.id)}
                          aria-label={`Add ${med.name} to bill`}
                          className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg bg-[#0D9488] text-white transition-colors hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Sticky Billing Cart Panel */}
        <div
          className={`xl:col-span-4 ${
            mobileTab === 'catalog' ? 'hidden xl:block' : 'block'
          }`}
        >
          <div className="sticky top-20 flex flex-col rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
              <h2 className="font-display text-sm font-bold text-slate-900">
                Current Bill ({totalUnits} items)
              </h2>
              {cartDetailed.length > 0 && (
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-xs font-medium text-red-600 hover:underline"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Customer Details */}
            <div className="space-y-2.5 border-b border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="pos-quick-patient"
                  className="text-[11px] font-semibold text-slate-600"
                >
                  Customer / Patient
                </label>
                <select
                  id="pos-quick-patient"
                  defaultValue=""
                  onChange={(e) => {
                    if (e.target.value) handleQuickPickPatient(e.target.value);
                  }}
                  className="max-w-[175px] truncate rounded border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-medium text-slate-700 focus:border-[#0D9488] focus:outline-none"
                >
                  <option value="">Quick-pick patient...</option>
                  {refills.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.patientName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => onChangeCustomerName(e.target.value)}
                  placeholder="Customer Name"
                  className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none"
                />
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => onChangeCustomerPhone(e.target.value)}
                  placeholder="WhatsApp Phone"
                  className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono text-xs text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none"
                />
              </div>
            </div>

            {/* Cart Items */}
            <div className="max-h-72 flex-1 divide-y divide-slate-100 overflow-y-auto px-4">
              {cartDetailed.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500">
                  Tap + on any medicine to add it to this invoice.
                </div>
              ) : (
                cartDetailed.map(({ med, qty, lineTotal }) => (
                  <div
                    key={med.id}
                    className="flex items-center justify-between gap-2 py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold text-slate-900">
                        {med.name}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums">
                        {formatINR(med.saleRate)} × {qty} = {formatINR(lineTotal)}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${med.name}`}
                        onClick={() => onUpdateCartQty(med.id, -1)}
                        className="flex h-9 w-9 items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:border-[#0D9488]"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="w-6 text-center font-mono text-xs font-bold tabular-nums text-slate-900">
                        {qty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${med.name}`}
                        disabled={qty >= med.stock}
                        onClick={() => onUpdateCartQty(med.id, 1)}
                        className="flex h-9 w-9 items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:border-[#0D9488] disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${med.name}`}
                        onClick={() => onRemoveFromCart(med.id)}
                        className="ml-0.5 flex h-9 w-9 items-center justify-center rounded text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Summary & Checkout */}
            <div className="space-y-3 border-t border-slate-200 p-4">
              {/* Discount Segmented */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-600">Discount</span>
                <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5">
                  {DISCOUNT_OPTIONS.map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setDiscountPercent(pct)}
                      className={`min-h-[32px] rounded-md px-2.5 font-mono text-[11px] font-semibold transition-colors ${
                        discountPercent === pct
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>

              {/* Payment Mode Segmented */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-600">Payment</span>
                <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5">
                  {PAYMENT_MODES.map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPaymentMode(mode)}
                      className={`min-h-[32px] rounded-md px-2.5 text-[11px] font-semibold transition-colors ${
                        paymentMode === mode
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <div className="space-y-1 border-t border-dashed border-slate-200 pt-2.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">{formatINR(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount ({discountPercent}%)</span>
                    <span className="font-mono tabular-nums">
                      -{formatINR(discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-slate-500">
                  <span>Included GST (CGST+SGST)</span>
                  <span className="font-mono tabular-nums">
                    {formatINR(Number(gstTotal.toFixed(2)))}
                  </span>
                </div>
                <div className="flex justify-between pt-1.5 text-base font-bold text-slate-900">
                  <span>Net Payable</span>
                  <span className="font-mono tabular-nums text-[#0F766E]">
                    {formatINR(grandTotal)}
                  </span>
                </div>
              </div>

              <label className="flex min-h-[36px] cursor-pointer items-center gap-2 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={sendWhatsapp}
                  onChange={(e) => setSendWhatsapp(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-[#0D9488]"
                />
                <span>Auto-send e-Bill to customer WhatsApp</span>
              </label>

              <button
                type="button"
                disabled={cartDetailed.length === 0}
                onClick={() =>
                  onCheckout({ discountPercent, paymentMode, sendWhatsapp })
                }
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Generate GST Bill</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
