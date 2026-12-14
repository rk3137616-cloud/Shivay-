import { useMemo, useState } from 'react';
import { MessageSquare, ReceiptIndianRupee, Search, X } from 'lucide-react';
import { MedicineItem, RefillReminder } from '../../data/saasDemoData';

interface RefillsViewProps {
  refills: RefillReminder[];
  medicines: MedicineItem[];
  isAddModalOpen: boolean;
  onCloseAddModal: () => void;
  onSendReminder: (refillId: string) => void;
  onLoadToPos: (refill: RefillReminder) => void;
  onAddRefill: (refill: RefillReminder) => void;
}

export function RefillsView({
  refills,
  medicines,
  isAddModalOpen,
  onCloseAddModal,
  onSendReminder,
  onLoadToPos,
  onAddRefill,
}: RefillsViewProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'urgent' | 'reminded' | 'dispensed'>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return refills.filter((r) => {
      if (filter === 'urgent' && (r.status === 'dispensed' || r.daysDelta > 1)) {
        return false;
      }
      if (filter === 'reminded' && r.status !== 'reminded') return false;
      if (filter === 'dispensed' && r.status !== 'dispensed') return false;
      if (!q) return true;
      return (
        r.patientName.toLowerCase().includes(q) ||
        r.phone.includes(q) ||
        r.condition.toLowerCase().includes(q) ||
        r.medicines.some((m) => m.name.toLowerCase().includes(q))
      );
    });
  }, [refills, search, filter]);

  return (
    <div className="space-y-5">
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
            placeholder="Search patient name, phone, condition, or medicine..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          {(
            [
              ['all', 'All Patients'],
              ['urgent', 'Due / Overdue'],
              ['reminded', 'Reminded'],
              ['dispensed', 'Dispensed'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setFilter(val)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                filter === val
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Refill Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          No patient refills match your current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((refill) => {
            const dueLabel =
              refill.status === 'dispensed'
                ? 'Refilled'
                : refill.daysDelta < 0
                ? `${Math.abs(refill.daysDelta)}d overdue`
                : refill.daysDelta === 0
                ? 'Due today'
                : `Due in ${refill.daysDelta}d`;

            return (
              <div
                key={refill.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-sm font-bold text-slate-900">
                        {refill.patientName}
                      </h3>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {refill.condition} ·{' '}
                        <span className="font-mono">{refill.phone}</span>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded px-2 py-0.5 text-[11px] font-semibold ${
                        refill.status === 'dispensed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : refill.daysDelta < 0
                          ? 'bg-red-50 text-red-700'
                          : refill.daysDelta === 0
                          ? 'bg-amber-50 text-amber-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {dueLabel}
                    </span>
                  </div>

                  <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3">
                    {refill.medicines.map((m) => (
                      <div
                        key={m.medicineId}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="truncate font-medium text-slate-700">
                          {m.name}
                        </span>
                        <span className="ml-2 shrink-0 font-mono text-slate-500 tabular-nums">
                          ×{m.qty}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3">
                  <div className="mb-3 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Due Date: {refill.dueDate}</span>
                    {refill.lastRemindedAt && (
                      <span className="text-emerald-700">
                        Sent {refill.lastRemindedAt}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={refill.status === 'dispensed'}
                      onClick={() => onSendReminder(refill.id)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0D9488] hover:text-[#0F766E] disabled:opacity-50"
                    >
                      <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {refill.status === 'reminded' ? 'Remind Again' : 'WhatsApp'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onLoadToPos(refill)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0D9488] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0F766E]"
                    >
                      <ReceiptIndianRupee className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Load in POS</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isAddModalOpen && (
        <AddRefillModal
          medicines={medicines}
          onClose={onCloseAddModal}
          onSave={(newRefill) => {
            onAddRefill(newRefill);
            onCloseAddModal();
          }}
        />
      )}
    </div>
  );
}

interface AddRefillModalProps {
  medicines: MedicineItem[];
  onClose: () => void;
  onSave: (refill: RefillReminder) => void;
}

function AddRefillModal({ medicines, onClose, onSave }: AddRefillModalProps) {
  const [patientName, setPatientName] = useState('');
  const [phone, setPhone] = useState('');
  const [condition, setCondition] = useState('Hypertension / BP');
  const [selectedMedId, setSelectedMedId] = useState(medicines[0]?.id ?? '');
  const [qty, setQty] = useState('2');
  const [dueDate, setDueDate] = useState('2026-12-15');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const med = medicines.find((m) => m.id === selectedMedId);
    if (!patientName.trim() || !phone.trim() || !med) return;

    const delta = Math.round(
      (new Date(dueDate).getTime() - new Date('2026-12-13').getTime()) /
        (1000 * 60 * 60 * 24)
    );

    onSave({
      id: `ref-${Date.now()}`,
      patientName: patientName.trim(),
      phone: phone.trim(),
      condition: condition.trim() || 'Chronic Care',
      medicines: [
        { medicineId: med.id, name: med.name, qty: Math.max(1, Number(qty) || 1) },
      ],
      dueDate,
      daysDelta: delta,
      status: 'pending',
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
        className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <h3 className="font-display text-sm font-bold text-slate-900">
            Schedule Chronic Refill Reminder
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-3.5 p-5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Patient Name *
            </label>
            <input
              required
              type="text"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="e.g. Suresh Chandra Pandey"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                WhatsApp Number *
              </label>
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="98370XXXXX"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-[#0D9488] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Next Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-[#0D9488] focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Therapy / Condition
            </label>
            <input
              type="text"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-4 gap-3">
            <div className="col-span-3">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Primary Medicine
              </label>
              <select
                value={selectedMedId}
                onChange={(e) => setSelectedMedId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
              >
                {medicines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Qty
              </label>
              <input
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-[#0D9488] focus:outline-none"
              />
            </div>
          </div>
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
            Save Refill Schedule
          </button>
        </div>
      </form>
    </div>
  );
}
