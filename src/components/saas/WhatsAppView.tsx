import { useMemo, useState } from 'react';
import { Search, Send, X } from 'lucide-react';
import { WhatsAppLog, WhatsAppType } from '../../data/saasDemoData';
import { formatNowStamp } from '../../utils/pharmacyHelpers';

interface WhatsAppViewProps {
  logs: WhatsAppLog[];
  isComposeOpen: boolean;
  onCloseCompose: () => void;
  onAddLog: (log: WhatsAppLog) => void;
}

const TEMPLATES: {
  id: string;
  type: WhatsAppType;
  label: string;
  body: string;
}[] = [
  {
    id: 'prescription_ready_pickup',
    type: 'utility',
    label: 'Prescription Ready for Pickup',
    body: 'Namaste! Your prescription order is packed and ready at Madaan Medicos, Main Market Road, Kashipur. Please collect before 10:00 PM or reply DELIVERY.',
  },
  {
    id: 'chronic_refill_due',
    type: 'utility',
    label: 'Monthly Chronic Refill Check-in',
    body: 'Namaste! Your monthly BP/Diabetes medicines from Madaan Medicos are due for refill this week. Reply YES to reserve your batch.',
  },
  {
    id: 'winter_health_camp',
    type: 'marketing',
    label: 'Free Sugar & BP Checkup Camp',
    body: 'Madaan Medicos Kashipur: Visit us this Sunday (9 AM - 1 PM) for a complimentary Blood Sugar & BP screening plus 10% savings on diagnostic strips.',
  },
  {
    id: 'baby_winter_essentials',
    type: 'marketing',
    label: 'Baby & Immunity Care Offer',
    body: 'Madaan Medicos: Fresh stock of infant care, Vitamin D3 drops, and winter immunity essentials is now available. WhatsApp your list for same-day local delivery.',
  },
];

export function WhatsAppView({
  logs,
  isComposeOpen,
  onCloseCompose,
  onAddLog,
}: WhatsAppViewProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | WhatsAppType>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (!q) return true;
      return (
        item.recipientName.toLowerCase().includes(q) ||
        item.recipientPhone.includes(q) ||
        item.messageBody.toLowerCase().includes(q) ||
        item.templateName.toLowerCase().includes(q)
      );
    });
  }, [logs, search, typeFilter]);

  const utilityCount = logs.filter((l) => l.type === 'utility').length;
  const marketingCount = logs.filter((l) => l.type === 'marketing').length;

  return (
    <div className="space-y-5">
      {/* Metrics Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Total Messages Sent</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900">
            {logs.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">Logged WhatsApp dispatches</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Utility (e-Bills & Refills)</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums text-blue-700">
            {utilityCount}
          </div>
          <div className="mt-1 text-xs text-slate-500">Transactional alerts</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Marketing & Health Camps</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums text-amber-700">
            {marketingCount}
          </div>
          <div className="mt-1 text-xs text-slate-500">Preventive care outreach</div>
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
            placeholder="Search recipient, template, or message text..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          {(
            [
              ['all', 'All Messages'],
              ['utility', 'Utility'],
              ['marketing', 'Marketing'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setTypeFilter(val)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                typeFilter === val
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Log Feed */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            No WhatsApp messages match your filter.
          </div>
        ) : (
          filtered.map((msg) => (
            <div
              key={msg.id}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-sm text-slate-900">
                    {msg.recipientName}
                  </span>
                  <span className="font-mono text-xs text-slate-500">
                    {msg.recipientPhone}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                      msg.type === 'utility'
                        ? 'bg-blue-50 text-blue-700'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {msg.type === 'utility' ? 'Utility' : 'Marketing'}
                  </span>
                </div>
                <div className="font-mono text-xs text-slate-500">
                  {msg.timestamp}
                </div>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {msg.messageBody}
              </p>

              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>
                  Template: <span className="font-mono text-slate-700">{msg.templateName}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-emerald-700">
                  Status: {msg.deliveryStatus}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {isComposeOpen && (
        <ComposeWhatsappModal
          onClose={onCloseCompose}
          onSend={(newLog) => {
            onAddLog(newLog);
            onCloseCompose();
          }}
        />
      )}
    </div>
  );
}

function ComposeWhatsappModal({
  onClose,
  onSend,
}: {
  onClose: () => void;
  onSend: (log: WhatsAppLog) => void;
}) {
  const [templateId, setTemplateId] = useState(TEMPLATES[0].id);
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [messageBody, setMessageBody] = useState(TEMPLATES[0].body);

  const selectedTemplate =
    TEMPLATES.find((t) => t.id === templateId) ?? TEMPLATES[0];

  const handleTemplateChange = (id: string) => {
    setTemplateId(id);
    const found = TEMPLATES.find((t) => t.id === id);
    if (found) setMessageBody(found.body);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientName.trim() || !messageBody.trim()) return;
    onSend({
      id: `wa-${Date.now()}`,
      type: selectedTemplate.type,
      recipientName: recipientName.trim(),
      recipientPhone: recipientPhone.trim() || 'Broadcast List',
      templateName: selectedTemplate.id,
      messageBody: messageBody.trim(),
      deliveryStatus: 'Delivered',
      timestamp: formatNowStamp(),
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
        className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <h3 className="font-display text-sm font-bold text-slate-900">
            Dispatch WhatsApp Message / Campaign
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
              Approved Template
            </label>
            <select
              value={templateId}
              onChange={(e) => handleTemplateChange(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
            >
              {TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  [{t.type.toUpperCase()}] {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Recipient / List Name *
              </label>
              <input
                required
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="e.g. Kashipur Chronic Patients"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#0D9488] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Phone / Broadcast
              </label>
              <input
                type="text"
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                placeholder="98370XXXXX or Broadcast"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-[#0D9488] focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Message Preview *
            </label>
            <textarea
              required
              rows={4}
              value={messageBody}
              onChange={(e) => setMessageBody(e.target.value)}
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
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F766E]"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Send & Log</span>
          </button>
        </div>
      </form>
    </div>
  );
}
