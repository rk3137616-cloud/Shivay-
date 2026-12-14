import { useMemo, useState } from 'react';
import { Box, Pencil, Plus, Search, X } from 'lucide-react';
import { MedCategory, MedicineItem } from '../../data/saasDemoData';
import {
  formatINR,
  getMedicineHealth,
  getMedicineImage,
  StockHealth,
} from '../../utils/pharmacyHelpers';
import { MedicineThumb } from './MedicineThumb';

interface InventoryViewProps {
  medicines: MedicineItem[];
  isAddModalOpen: boolean;
  onCloseAddModal: () => void;
  onOpenAddModal: () => void;
  onSaveMedicine: (med: MedicineItem) => void;
  onRestockMedicine: (medicineId: string, addQty: number) => void;
  onInspect3D: (med: MedicineItem) => void;
}

const CATEGORIES: MedCategory[] = [
  'Tablets & Capsules',
  'Cardiac & BP',
  'Diabetes Care',
  'Syrups & Liquids',
  'Surgical & First Aid',
  'Medical Devices',
  'Supplements',
  'Eye & Ear Drops',
  'Baby Care',
];

export function InventoryView({
  medicines,
  isAddModalOpen,
  onCloseAddModal,
  onOpenAddModal,
  onSaveMedicine,
  onRestockMedicine,
  onInspect3D,
}: InventoryViewProps) {
  const [search, setSearch] = useState('');
  const [healthFilter, setHealthFilter] = useState<'all' | StockHealth>('all');
  const [editingMed, setEditingMed] = useState<MedicineItem | null>(null);

  const counts = useMemo(() => {
    const out = medicines.filter((m) => getMedicineHealth(m) === 'out').length;
    const low = medicines.filter((m) => getMedicineHealth(m) === 'low').length;
    const expiring = medicines.filter((m) => getMedicineHealth(m) === 'expiring').length;
    return { total: medicines.length, out, low, expiring };
  }, [medicines]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return medicines.filter((m) => {
      const health = getMedicineHealth(m);
      if (healthFilter !== 'all' && health !== healthFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.genericSalt.toLowerCase().includes(q) ||
        m.batchNo.toLowerCase().includes(q) ||
        m.supplier.toLowerCase().includes(q)
      );
    });
  }, [medicines, search, healthFilter]);

  const totalStockValue = useMemo(
    () => medicines.reduce((sum, m) => sum + m.stock * m.purchaseRate, 0),
    [medicines]
  );

  return (
    <div className="space-y-5">
      {/* Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Total SKUs</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900">
            {counts.total}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Value {formatINR(totalStockValue)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Low Stock</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums text-amber-700">
            {counts.low}
          </div>
          <div className="mt-1 text-xs text-slate-500">Below reorder threshold</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Expiring (≤3 Mo)</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums text-orange-700">
            {counts.expiring}
          </div>
          <div className="mt-1 text-xs text-slate-500">Priority clearance</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Out of Stock</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums text-red-600">
            {counts.out}
          </div>
          <div className="mt-1 text-xs text-slate-500">Order with supplier</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search medicine, batch, salt, supplier..."
            className="min-h-[42px] w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          {(
            [
              ['all', 'All'],
              ['healthy', 'In Stock'],
              ['low', 'Low Stock'],
              ['expiring', 'Expiring'],
              ['out', 'Out'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setHealthFilter(val)}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                healthFilter === val
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Cards View */}
      <div className="space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            <div>No matching medicines found.</div>
            <button
              type="button"
              onClick={onOpenAddModal}
              className="mt-3 inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add New Medicine</span>
            </button>
          </div>
        ) : (
          filtered.map((med) => {
            const health = getMedicineHealth(med);
            return (
              <div
                key={med.id}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <MedicineThumb
                      src={getMedicineImage(med)}
                      alt={med.name}
                      sizeClass="h-10 w-10"
                    />
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-sm text-slate-900">
                        {med.name}
                      </div>
                      <div className="mt-0.5 truncate text-xs text-slate-500">
                        {med.genericSalt} · Rack {med.rack}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded px-2 py-0.5 text-[11px] font-semibold ${
                      health === 'out'
                        ? 'bg-red-50 text-red-700'
                        : health === 'low'
                        ? 'bg-amber-50 text-amber-800'
                        : health === 'expiring'
                        ? 'bg-orange-50 text-orange-800'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {health === 'out'
                      ? 'Out'
                      : health === 'low'
                      ? `Low (${med.stock})`
                      : health === 'expiring'
                      ? `Exp ${med.expiryDate}`
                      : `${med.stock} left`}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                  <div className="font-mono text-xs text-slate-600 tabular-nums">
                    <strong className="text-sm text-[#0F766E]">
                      {formatINR(med.saleRate)}
                    </strong>{' '}
                    · Batch {med.batchNo}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onInspect3D(med)}
                      aria-label={`Inspect ${med.name} in 3D`}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700"
                    >
                      <Box className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRestockMedicine(med.id, 10)}
                      className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs font-semibold text-slate-800"
                    >
                      +10
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingMed(med)}
                      aria-label={`Edit ${med.name}`}
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Inventory Table */}
      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500">
                <th className="px-4 py-3">Medicine & Salt</th>
                <th className="px-4 py-3">Batch · Rack</th>
                <th className="px-4 py-3">Expiry</th>
                <th className="px-4 py-3 text-right">Stock</th>
                <th className="px-4 py-3 text-right">Rate / MRP</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-500">
                    <div>No matching medicines found.</div>
                    <button
                      type="button"
                      onClick={onOpenAddModal}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0F766E]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add New Medicine</span>
                    </button>
                  </td>
                </tr>
              ) : (
                filtered.map((med) => {
                  const health = getMedicineHealth(med);
                  return (
                    <tr key={med.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <MedicineThumb
                            src={getMedicineImage(med)}
                            alt={med.name}
                            sizeClass="h-9 w-9"
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900">{med.name}</div>
                            <div className="text-xs text-slate-500">
                              {med.genericSalt} · {med.brand} · {med.category}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-mono text-xs text-slate-800">
                          {med.batchNo}
                        </div>
                        <div className="text-xs text-slate-500">
                          Rack {med.rack} · {med.supplier}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700 tabular-nums">
                        {med.expiryDate}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">
                        <span className="font-bold text-slate-900">{med.stock}</span>
                        <span className="text-xs text-slate-400"> / min {med.minStock}</span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">
                        <div className="font-semibold text-slate-900">
                          {formatINR(med.saleRate)}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          MRP {formatINR(med.mrp)} · {med.gstPercent}% GST
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
                            health === 'out'
                              ? 'bg-red-50 text-red-700'
                              : health === 'low'
                              ? 'bg-amber-50 text-amber-800'
                              : health === 'expiring'
                              ? 'bg-orange-50 text-orange-800'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {health === 'out'
                            ? 'Out of Stock'
                            : health === 'low'
                            ? 'Low Stock'
                            : health === 'expiring'
                            ? 'Expiring Soon'
                            : 'In Stock'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onInspect3D(med)}
                            aria-label={`Inspect ${med.name} in 3D`}
                            title="3D Pack"
                            className="rounded border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-[#0D9488] hover:text-[#0F766E]"
                          >
                            <Box className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRestockMedicine(med.id, 10)}
                            className="rounded border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 hover:border-[#0D9488] hover:text-[#0F766E]"
                          >
                            +10
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingMed(med)}
                            aria-label={`Edit ${med.name}`}
                            className="rounded border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-[#0D9488] hover:text-[#0F766E]"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {(isAddModalOpen || editingMed) && (
        <MedicineFormModal
          initial={editingMed}
          onClose={() => {
            setEditingMed(null);
            onCloseAddModal();
          }}
          onSave={(med) => {
            onSaveMedicine(med);
            setEditingMed(null);
            onCloseAddModal();
          }}
        />
      )}
    </div>
  );
}

interface MedicineFormModalProps {
  initial: MedicineItem | null;
  onClose: () => void;
  onSave: (med: MedicineItem) => void;
}

function MedicineFormModal({ initial, onClose, onSave }: MedicineFormModalProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [genericSalt, setGenericSalt] = useState(initial?.genericSalt ?? '');
  const [brand, setBrand] = useState(initial?.brand ?? '');
  const [category, setCategory] = useState<MedCategory>(
    initial?.category ?? 'Tablets & Capsules'
  );
  const [batchNo, setBatchNo] = useState(initial?.batchNo ?? '');
  const [expiryDate, setExpiryDate] = useState(initial?.expiryDate ?? '2027-10');
  const [stock, setStock] = useState(String(initial?.stock ?? 25));
  const [minStock, setMinStock] = useState(String(initial?.minStock ?? 10));
  const [purchaseRate, setPurchaseRate] = useState(String(initial?.purchaseRate ?? 80));
  const [mrp, setMrp] = useState(String(initial?.mrp ?? 120));
  const [saleRate, setSaleRate] = useState(String(initial?.saleRate ?? 108));
  const [gstPercent, setGstPercent] = useState<0 | 5 | 12 | 18>(
    initial?.gstPercent ?? 12
  );
  const [supplier, setSupplier] = useState(
    initial?.supplier ?? 'Shree Sai Pharma Haldwani'
  );
  const [rack, setRack] = useState(initial?.rack ?? 'A-01');
  const [isChronic, setIsChronic] = useState(initial?.isChronic ?? false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      id: initial?.id ?? `med-${Date.now()}`,
      name: name.trim(),
      genericSalt: genericSalt.trim() || 'Standard Formulation',
      brand: brand.trim() || 'Generic',
      category,
      batchNo: batchNo.trim() || `B-${Math.floor(100 + Math.random() * 900)}`,
      expiryDate,
      stock: Math.max(0, Number(stock) || 0),
      minStock: Math.max(1, Number(minStock) || 5),
      purchaseRate: Math.max(1, Number(purchaseRate) || 1),
      mrp: Math.max(1, Number(mrp) || 1),
      saleRate: Math.max(1, Number(saleRate) || 1),
      gstPercent,
      supplier: supplier.trim() || 'Local Distributor',
      rack: rack.trim() || 'A-01',
      isChronic,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4"
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <h3 className="font-display text-sm font-bold text-slate-900">
            {initial ? 'Edit Medicine Batch' : 'Add New Medicine / Batch'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3.5 p-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Medicine Name & Pack Size *
            </label>
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Amlokind-AT Tablet (15s)"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Generic Salt
            </label>
            <input
              type="text"
              value={genericSalt}
              onChange={(e) => setGenericSalt(e.target.value)}
              placeholder="e.g. Amlodipine 5mg + Atenolol 50mg"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Manufacturer / Brand
            </label>
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="e.g. Mankind"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as MedCategory)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Batch No.
            </label>
            <input
              type="text"
              value={batchNo}
              onChange={(e) => setBatchNo(e.target.value)}
              placeholder="e.g. AML-402"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Expiry (YYYY-MM)
            </label>
            <input
              type="month"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Rack Location
            </label>
            <input
              type="text"
              value={rack}
              onChange={(e) => setRack(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Current Stock Qty
            </label>
            <input
              type="number"
              min={0}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Min Stock Alert
            </label>
            <input
              type="number"
              min={1}
              value={minStock}
              onChange={(e) => setMinStock(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Purchase Rate (INR)
            </label>
            <input
              type="number"
              min={1}
              value={purchaseRate}
              onChange={(e) => setPurchaseRate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              MRP (INR)
            </label>
            <input
              type="number"
              min={1}
              value={mrp}
              onChange={(e) => setMrp(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Sale Rate (INR)
            </label>
            <input
              type="number"
              min={1}
              value={saleRate}
              onChange={(e) => setSaleRate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              GST Slab
            </label>
            <select
              value={gstPercent}
              onChange={(e) =>
                setGstPercent(Number(e.target.value) as 0 | 5 | 12 | 18)
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm focus:border-[#0D9488] focus:outline-none"
            >
              <option value={0}>0% (Exempt)</option>
              <option value={5}>5% GST</option>
              <option value={12}>12% GST</option>
              <option value={18}>18% GST</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Distributor / Supplier
            </label>
            <input
              type="text"
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 sm:col-span-2">
            <input
              type="checkbox"
              checked={isChronic}
              onChange={(e) => setIsChronic(e.target.checked)}
              className="h-4 w-4 accent-[#0D9488]"
            />
            <span>Chronic therapy medicine (eligible for monthly refill tracking)</span>
          </label>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F766E]"
          >
            {initial ? 'Update Medicine' : 'Save to Inventory'}
          </button>
        </div>
      </form>
    </div>
  );
}
