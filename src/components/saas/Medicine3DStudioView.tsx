import { useMemo, useState } from 'react';
import { Box, Image as ImageIcon, ReceiptIndianRupee, Search } from 'lucide-react';
import { MedicineItem } from '../../data/saasDemoData';
import {
  formatINR,
  getMedicineHealth,
  getMedicineImage,
  to3DProductItem,
} from '../../utils/pharmacyHelpers';
import { Product3DViewer } from '../Product3DViewer';
import { MedicineThumb } from './MedicineThumb';

interface Medicine3DStudioViewProps {
  medicines: MedicineItem[];
  selectedMedicineId: string;
  onSelectMedicineId: (id: string) => void;
  onAddToPosCart: (medicineId: string) => void;
  onOpenPos: () => void;
}

export function Medicine3DStudioView({
  medicines,
  selectedMedicineId,
  onSelectMedicineId,
  onAddToPosCart,
  onOpenPos,
}: Medicine3DStudioViewProps) {
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'3d' | 'photo'>('3d');

  const selectedMed = useMemo(
    () => medicines.find((m) => m.id === selectedMedicineId) ?? medicines[0],
    [medicines, selectedMedicineId]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return medicines;
    return medicines.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.genericSalt.toLowerCase().includes(q) ||
        m.brand.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
    );
  }, [medicines, search]);

  if (!selectedMed) return null;

  const product3D = to3DProductItem(selectedMed);
  const photoUrl = getMedicineImage(selectedMed);
  const health = getMedicineHealth(selectedMed);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* 3D Interactive Stage or Real Photo */}
      <div className="space-y-4 lg:col-span-8">
        <div className="flex items-center justify-between gap-3">
          <div className="text-xs font-medium text-slate-600">
            Visual Mode: <strong className="text-slate-900">{viewMode === '3d' ? 'Interactive 3D Pack' : 'Product Photo'}</strong>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-slate-200/75 p-1">
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors ${
                viewMode === '3d'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Box className="h-3.5 w-3.5" aria-hidden="true" />
              <span>3D Pack</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('photo')}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors ${
                viewMode === 'photo'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Real Photo</span>
            </button>
          </div>
        </div>

        {viewMode === '3d' ? (
          <Product3DViewer
            product={product3D}
            heightClass="h-[350px] sm:h-[440px] lg:h-[510px]"
            initialAutoRotate={true}
            showProductBadge={true}
          />
        ) : (
          <div className="relative h-[350px] overflow-hidden rounded-xl border border-slate-200 bg-white sm:h-[440px] lg:h-[510px]">
            <img
              src={photoUrl}
              alt={selectedMed.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/80 via-slate-900/35 to-transparent p-5 text-white">
              <div className="font-mono text-xs text-teal-200">
                {selectedMed.brand} · {selectedMed.category}
              </div>
              <div className="font-display text-lg font-bold">{selectedMed.name}</div>
              <div className="mt-0.5 text-xs text-slate-200">
                {selectedMed.genericSalt} · Batch {selectedMed.batchNo}
              </div>
            </div>
          </div>
        )}

        {/* Selected Pack Details + Primary Action */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-center gap-3">
            <MedicineThumb src={photoUrl} alt={selectedMed.name} sizeClass="h-12 w-12" />
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate font-display text-base font-bold text-slate-900">
                  {selectedMed.name}
                </h2>
                <span
                  className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                    health === 'out'
                      ? 'bg-red-50 text-red-700'
                      : health === 'low'
                      ? 'bg-amber-50 text-amber-800'
                      : 'bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {selectedMed.stock <= 0 ? 'Out of Stock' : `${selectedMed.stock} in stock`}
                </span>
              </div>
              <p className="truncate text-xs text-slate-600">
                {selectedMed.genericSalt} · Rack {selectedMed.rack} · GST{' '}
                <span className="font-mono">{selectedMed.gstPercent}%</span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="text-right">
              <div className="font-mono text-lg font-bold tabular-nums text-[#0F766E]">
                {formatINR(selectedMed.saleRate)}
              </div>
              {selectedMed.mrp > selectedMed.saleRate && (
                <div className="font-mono text-[11px] text-slate-400 line-through tabular-nums">
                  MRP {formatINR(selectedMed.mrp)}
                </div>
              )}
            </div>
            <button
              type="button"
              disabled={selectedMed.stock <= 0}
              onClick={() => {
                onAddToPosCart(selectedMed.id);
                onOpenPos();
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#0F766E] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ReceiptIndianRupee className="h-4 w-4" aria-hidden="true" />
              <span>Add & Open POS</span>
            </button>
          </div>
        </div>
      </div>

      {/* Pack Switcher List */}
      <aside className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-4 lg:max-h-[660px]">
        <div className="border-b border-slate-200 p-3.5">
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Inspect Pack ({filtered.length})
            </h3>
            <span className="text-[11px] text-slate-500">Tap to load</span>
          </div>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search medicine or salt..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none"
            />
          </div>
        </div>

        <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto lg:max-h-none lg:flex-1">
          {filtered.map((med) => {
            const isActive = med.id === selectedMed.id;
            return (
              <button
                key={med.id}
                type="button"
                onClick={() => onSelectMedicineId(med.id)}
                className={`flex min-h-[60px] w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors ${
                  isActive
                    ? 'bg-teal-50/75 text-slate-900'
                    : 'hover:bg-slate-50'
                }`}
              >
                <MedicineThumb src={getMedicineImage(med)} alt={med.name} sizeClass="h-10 w-10" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-slate-900">
                    {med.name}
                  </div>
                  <div className="truncate text-xs text-slate-500">
                    {med.category} · {med.brand}
                  </div>
                </div>
                <div className="shrink-0 text-right font-mono text-xs font-bold tabular-nums text-[#0F766E]">
                  {formatINR(med.saleRate)}
                </div>
              </button>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
