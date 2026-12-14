import { useMemo, useState } from 'react';
import { MessageSquare, ReceiptIndianRupee, Search, X } from 'lucide-react';
import { CustomerLead, LeadSource, LeadStatus } from '../../data/saasDemoData';
import { formatNowStamp } from '../../utils/pharmacyHelpers';

interface LeadsViewProps {
  leads: CustomerLead[];
  isAddModalOpen: boolean;
  onCloseAddModal: () => void;
  onUpdateLeadStatus: (leadId: string, status: LeadStatus) => void;
  onAddLead: (lead: CustomerLead) => void;
  onSendLeadFollowup: (lead: CustomerLead) => void;
  onConvertToPos: (lead: CustomerLead) => void;
}

const STATUS_LABELS: Record<LeadStatus, { label: string; style: string }> = {
  new: { label: 'New', style: 'bg-blue-50 text-blue-700' },
  contacted: { label: 'Contacted', style: 'bg-amber-50 text-amber-800' },
  converted: { label: 'Converted', style: 'bg-emerald-50 text-emerald-700' },
  lost: { label: 'Lost', style: 'bg-red-50 text-red-700' },
};

export function LeadsView({
  leads,
  isAddModalOpen,
  onCloseAddModal,
  onUpdateLeadStatus,
  onAddLead,
  onSendLeadFollowup,
  onConvertToPos,
}: LeadsViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | LeadStatus>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== 'all' && l.status !== statusFilter) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.phone.includes(q) ||
        l.requestedItems.toLowerCase().includes(q) ||
        l.notes.toLowerCase().includes(q)
      );
    });
  }, [leads, search, statusFilter]);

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
            placeholder="Search customer, phone, or requested medicines..."
            className="min-h-[42px] w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          {(
            [
              ['all', 'All'],
              ['new', 'New'],
              ['contacted', 'Contacted'],
              ['converted', 'Converted'],
              ['lost', 'Lost'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setStatusFilter(val)}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
                statusFilter === val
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
            No enquiries match your current filter.
          </div>
        ) : (
          filtered.map((lead) => (
            <div
              key={lead.id}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-slate-900">
                    {lead.name}
                  </div>
                  <div className="mt-0.5 font-mono text-xs text-slate-500">
                    {lead.phone} · {lead.source}
                  </div>
                </div>
                <select
                  aria-label={`Status for ${lead.name}`}
                  value={lead.status}
                  onChange={(e) =>
                    onUpdateLeadStatus(lead.id, e.target.value as LeadStatus)
                  }
                  className={`min-h-[34px] rounded px-2 py-1 text-xs font-semibold focus:outline-none ${
                    STATUS_LABELS[lead.status].style
                  }`}
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="converted">Converted</option>
                  <option value="lost">Lost</option>
                </select>
              </div>

              <div className="mt-2.5 text-xs font-medium text-slate-800">
                {lead.requestedItems}
              </div>
              {lead.notes && (
                <div className="mt-0.5 text-xs text-slate-500">{lead.notes}</div>
              )}

              <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => onSendLeadFollowup(lead)}
                  className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700"
                >
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Follow-up</span>
                </button>
                <button
                  type="button"
                  onClick={() => onConvertToPos(lead)}
                  className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0D9488] px-3 text-xs font-semibold text-white"
                >
                  <ReceiptIndianRupee className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Bill in POS</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Leads Table */}
      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500">
                <th className="px-4 py-3">Customer / Clinic</th>
                <th className="px-4 py-3">Channel</th>
                <th className="px-4 py-3">Requested Items & Notes</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-slate-500">
                    No enquiries match your current filter.
                  </td>
                </tr>
              ) : (
                filtered.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{lead.name}</div>
                      <div className="font-mono text-xs text-slate-500">
                        {lead.phone} · {lead.createdAt}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-700">
                      {lead.source}
                    </td>
                    <td className="max-w-md px-4 py-3">
                      <div className="font-medium text-slate-800">
                        {lead.requestedItems}
                      </div>
                      {lead.notes && (
                        <div className="mt-0.5 text-xs text-slate-500">
                          {lead.notes}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Status for ${lead.name}`}
                        value={lead.status}
                        onChange={(e) =>
                          onUpdateLeadStatus(lead.id, e.target.value as LeadStatus)
                        }
                        className={`rounded px-2 py-1 text-xs font-semibold focus:outline-none ${
                          STATUS_LABELS[lead.status].style
                        }`}
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="converted">Converted</option>
                        <option value="lost">Lost</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSendLeadFollowup(lead)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-slate-700 hover:border-[#0D9488] hover:text-[#0F766E]"
                        >
                          <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Follow-up</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onConvertToPos(lead)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0D9488] px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#0F766E]"
                        >
                          <ReceiptIndianRupee
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span>Bill in POS</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isAddModalOpen && (
        <AddLeadModal
          onClose={onCloseAddModal}
          onSave={(lead) => {
            onAddLead(lead);
            onCloseAddModal();
          }}
        />
      )}
    </div>
  );
}

function AddLeadModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (lead: CustomerLead) => void;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [source, setSource] = useState<LeadSource>('WhatsApp');
  const [requestedItems, setRequestedItems] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !requestedItems.trim()) return;
    onSave({
      id: `lead-${Date.now()}`,
      name: name.trim(),
      phone: phone.trim() || 'Not provided',
      source,
      status: 'new',
      requestedItems: requestedItems.trim(),
      notes: notes.trim(),
      createdAt: formatNowStamp(),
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
            Log New Prescription / Bulk Enquiry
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
              Customer / Clinic Name *
            </label>
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Gaurav Chauhan"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="98370XXXXX"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-[#0D9488] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Source
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as LeadSource)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
              >
                <option value="WhatsApp">WhatsApp</option>
                <option value="Phone">Phone</option>
                <option value="Walk-in">Walk-in</option>
                <option value="Website">Website</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Requested Medicines / Items *
            </label>
            <textarea
              required
              rows={2}
              value={requestedItems}
              onChange={(e) => setRequestedItems(e.target.value)}
              placeholder="e.g. Telma 40 x 2, Shelcal 500 x 1"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Notes
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Delivery colony or stock confirmation note"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
            />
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
            Save Lead
          </button>
        </div>
      </form>
    </div>
  );
}
