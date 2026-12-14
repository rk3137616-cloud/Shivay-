import { ArrowUpRight, Box, MapPin, MessageSquare, Phone, ReceiptIndianRupee } from 'lucide-react';
import {
  BillRecord,
  CustomerLead,
  MedicineItem,
  RefillReminder,
} from '../../data/saasDemoData';
import { NavSection } from '../../data/i18n';
import {
  formatINR,
  formatShortDateTime,
  getMedicineHealth,
  REAL_STORE_IMAGES,
} from '../../utils/pharmacyHelpers';

interface DashboardViewProps {
  medicines: MedicineItem[];
  bills: BillRecord[];
  refills: RefillReminder[];
  leads: CustomerLead[];
  onNavigate: (section: NavSection) => void;
  onSendRefillReminder: (refillId: string) => void;
  onLoadRefillToPos: (refill: RefillReminder) => void;
  onViewBill: (bill: BillRecord) => void;
}

export function DashboardView({
  medicines,
  bills,
  refills,
  leads,
  onNavigate,
  onSendRefillReminder,
  onLoadRefillToPos,
  onViewBill,
}: DashboardViewProps) {
  const totalRevenue = bills.reduce((sum, b) => sum + b.grandTotal, 0);
  const totalGst = bills.reduce((sum, b) => sum + b.gstTotal, 0);
  const pendingRefills = refills.filter((r) => r.status !== 'dispensed');
  const alertMeds = medicines.filter((m) => getMedicineHealth(m) !== 'healthy');
  const openLeads = leads.filter((l) => l.status === 'new' || l.status === 'contacted');

  // Category revenue breakdown from bills
  const categoryTotals = new Map<string, number>();
  const medById = new Map(medicines.map((m) => [m.id, m]));
  for (const bill of bills) {
    for (const item of bill.items) {
      const med = medById.get(item.medicineId);
      const cat = med ? med.category : 'General';
      categoryTotals.set(cat, (categoryTotals.get(cat) ?? 0) + item.total);
    }
  }
  const categoryRows = Array.from(categoryTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const maxCategoryVal = Math.max(...categoryRows.map(([, v]) => v), 1);

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <section aria-label="Key store metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Total Billed Revenue</div>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {formatINR(totalRevenue)}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
            <span className="font-mono tabular-nums text-emerald-700">
              GST {formatINR(totalGst)}
            </span>
            <span aria-hidden="true">·</span>
            <span>{bills.length} invoices</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Refills Due / Overdue</div>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {pendingRefills.length}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
            <span>Chronic patient queue</span>
            <button
              type="button"
              onClick={() => onNavigate('refills')}
              className="inline-flex items-center gap-0.5 font-semibold text-[#0F766E] hover:underline"
            >
              <span>Manage</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Stock & Expiry Alerts</div>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {alertMeds.length}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
            <span className={alertMeds.length > 0 ? 'font-medium text-amber-700' : 'text-emerald-700'}>
              {alertMeds.length > 0 ? 'Attention required' : 'All batches nominal'}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('inventory')}
              className="inline-flex items-center gap-0.5 font-semibold text-[#0F766E] hover:underline"
            >
              <span>Review</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Active Enquiries</div>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {openLeads.length}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
            <span>WhatsApp · Walk-in · Phone</span>
            <button
              type="button"
              onClick={() => onNavigate('leads')}
              className="inline-flex items-center gap-0.5 font-semibold text-[#0F766E] hover:underline"
            >
              <span>Open CRM</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Middle Analytical & Refill Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Category Sales Breakdown */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900">
                Revenue by Category
              </h2>
              <p className="text-xs text-slate-500">Live share from billed invoices</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="text-xs font-semibold text-[#0F766E] hover:underline"
            >
              Full Report
            </button>
          </div>

          {categoryRows.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              No sales recorded yet.
            </div>
          ) : (
            <div className="space-y-3.5">
              {categoryRows.map(([cat, amount]) => {
                const pct = Math.round((amount / maxCategoryVal) * 100);
                return (
                  <div key={cat} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">{cat}</span>
                      <span className="font-mono font-semibold tabular-nums text-slate-900">
                        {formatINR(amount)}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-sm bg-slate-100">
                      <div
                        className="h-full rounded-sm bg-[#0D9488] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Urgent Patient Refills Queue */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-bold text-slate-900">
                Priority Chronic Refills
              </h2>
              <p className="text-xs text-slate-500">
                Send a WhatsApp reminder or load directly into POS billing
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('refills')}
              className="text-xs font-semibold text-[#0F766E] hover:underline"
            >
              View All ({refills.length})
            </button>
          </div>

          {pendingRefills.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              All scheduled chronic refills have been dispensed.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {pendingRefills.slice(0, 4).map((refill) => {
                const dueLabel =
                  refill.daysDelta < 0
                    ? `${Math.abs(refill.daysDelta)}d overdue`
                    : refill.daysDelta === 0
                    ? 'Due today'
                    : `In ${refill.daysDelta}d`;
                return (
                  <div
                    key={refill.id}
                    className="flex flex-col justify-between gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-slate-900">
                          {refill.patientName}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                            refill.daysDelta < 0
                              ? 'bg-red-50 text-red-700'
                              : refill.daysDelta === 0
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {dueLabel}
                        </span>
                        {refill.status === 'reminded' && (
                          <span className="text-[11px] font-medium text-emerald-700">
                            · Reminded
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 truncate text-xs text-slate-500">
                        {refill.condition} ·{' '}
                        {refill.medicines.map((m) => `${m.name} ×${m.qty}`).join(', ')}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onSendRefillReminder(refill.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-slate-700 transition-colors hover:border-[#0D9488] hover:text-[#0F766E]"
                      >
                        <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remind</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onLoadRefillToPos(refill)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#0F766E]"
                      >
                        <ReceiptIndianRupee className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Bill in POS</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Bottom Split: Recent Bills & Stock Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Bills */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="font-display text-sm font-bold text-slate-900">
              Recent GST Invoices
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('pos')}
              className="text-xs font-semibold text-[#0F766E] hover:underline"
            >
              Open POS Counter
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500">
                  <th className="px-4 py-2.5">Invoice</th>
                  <th className="px-4 py-2.5">Customer</th>
                  <th className="px-4 py-2.5">Mode</th>
                  <th className="px-4 py-2.5 text-right">Amount</th>
                  <th className="px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {bills.slice(0, 5).map((bill) => (
                  <tr key={bill.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5">
                      <div className="font-mono text-xs font-semibold text-slate-900">
                        {bill.billNo}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {formatShortDateTime(bill.createdAt)}
                      </div>
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-slate-800">{bill.customerName}</div>
                      <div className="text-[11px] text-slate-500">
                        {bill.items.length} item{bill.items.length === 1 ? '' : 's'}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-xs font-medium text-slate-600">
                      {bill.paymentMode}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums text-slate-900">
                      {formatINR(bill.grandTotal)}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => onViewBill(bill)}
                        className="text-xs font-semibold text-[#0F766E] hover:underline"
                      >
                        Receipt
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Low Stock & Near Expiry */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="font-display text-sm font-bold text-slate-900">
              Low Stock & Near Expiry
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('inventory')}
              className="text-xs font-semibold text-[#0F766E] hover:underline"
            >
              Inventory
            </button>
          </div>

          {alertMeds.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              All medicines are stocked above minimum thresholds.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {alertMeds.slice(0, 5).map((med) => {
                const health = getMedicineHealth(med);
                return (
                  <div
                    key={med.id}
                    className="flex items-center justify-between gap-3 px-5 py-3"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-slate-900">
                        {med.name}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        Batch {med.batchNo} · Exp {med.expiryDate} · Rack {med.rack}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <span
                        className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${
                          health === 'out'
                            ? 'bg-red-50 text-red-700'
                            : health === 'low'
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-orange-50 text-orange-800'
                        }`}
                      >
                        {health === 'out'
                          ? 'Out of Stock'
                          : health === 'low'
                          ? `Low (${med.stock})`
                          : `Exp ${med.expiryDate}`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Storefront & Counter Showcase */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900">
              Madaan Medicose · Bazpur Road, Kashipur
            </h2>
            <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                <span>Bazpur Road, Kashipur (U.S. Nagar), Uttarakhand 244713</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono">
                <Phone className="h-3 w-3 text-[#0F766E]" aria-hidden="true" />
                <span>9837947269 · 9927076609</span>
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('studio3d')}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0D9488] px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#0F766E]"
          >
            <Box className="h-4 w-4" aria-hidden="true" />
            <span>Open 3D Pack Studio</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2">
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
            <img
              src={REAL_STORE_IMAGES.storefront}
              alt="Madaan Medicose Wholesale and Retail Chemist storefront on Bazpur Road, Kashipur"
              referrerPolicy="no-referrer"
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="px-3.5 py-2.5 text-xs text-slate-600">
              <strong className="text-slate-900">Bazpur Road Storefront</strong> · Wholesale & Retail Chemist and Druggist
            </div>
          </div>
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
            <img
              src={REAL_STORE_IMAGES.counter}
              alt="Madaan Medicose dispensing counter and stocked medicine shelves"
              referrerPolicy="no-referrer"
              className="aspect-[4/3] w-full object-cover"
            />
            <div className="px-3.5 py-2.5 text-xs text-slate-600">
              <strong className="text-slate-900">Dispensing Counter & Rack Inventory</strong> · UPI Counter & Cold-Chain Storage
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
