import { Download } from 'lucide-react';
import { BillRecord, MedicineItem, PaymentMode } from '../../data/saasDemoData';
import {
  downloadCsv,
  formatINR,
  formatShortDateTime,
} from '../../utils/pharmacyHelpers';

interface AnalyticsViewProps {
  bills: BillRecord[];
  medicines: MedicineItem[];
  onViewBill: (bill: BillRecord) => void;
}

export function AnalyticsView({
  bills,
  medicines,
  onViewBill,
}: AnalyticsViewProps) {
  const medById = new Map(medicines.map((m) => [m.id, m]));

  const grossRevenue = bills.reduce((sum, b) => sum + b.grandTotal, 0);
  const totalGst = bills.reduce((sum, b) => sum + b.gstTotal, 0);
  const avgBill = bills.length > 0 ? Math.round(grossRevenue / bills.length) : 0;

  // Estimate gross profit from purchaseRate vs billed rate
  let estProfit = 0;
  for (const bill of bills) {
    for (const item of bill.items) {
      const med = medById.get(item.medicineId);
      const cost = med ? med.purchaseRate * item.qty : item.total * 0.78;
      estProfit += item.total - cost;
    }
    estProfit -= bill.discountAmount;
  }

  // Payment mode totals
  const modeTotals: Record<PaymentMode, number> = {
    UPI: 0,
    Cash: 0,
    Card: 0,
    Credit: 0,
  };
  for (const b of bills) {
    modeTotals[b.paymentMode] += b.grandTotal;
  }
  const maxModeVal = Math.max(...Object.values(modeTotals), 1);

  // Top selling medicines by revenue
  const medRevenue = new Map<string, { name: string; revenue: number; qty: number }>();
  for (const b of bills) {
    for (const item of b.items) {
      const prev = medRevenue.get(item.medicineId) ?? {
        name: item.name,
        revenue: 0,
        qty: 0,
      };
      medRevenue.set(item.medicineId, {
        name: item.name,
        revenue: prev.revenue + item.total,
        qty: prev.qty + item.qty,
      });
    }
  }
  const topMedicines = Array.from(medRevenue.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 6);
  const maxMedRev = Math.max(...topMedicines.map((m) => m.revenue), 1);

  const handleExportBills = () => {
    const rows: string[][] = [
      [
        'Bill No',
        'Date Time',
        'Customer',
        'Phone',
        'Items Count',
        'Subtotal',
        'Discount',
        'GST Included',
        'Grand Total',
        'Payment Mode',
      ],
      ...bills.map((b) => [
        b.billNo,
        b.createdAt,
        b.customerName,
        b.customerPhone,
        String(b.items.length),
        String(b.subtotal),
        String(b.discountAmount),
        b.gstTotal.toFixed(2),
        String(b.grandTotal),
        b.paymentMode,
      ]),
    ];
    downloadCsv('madaan-medicos-sales.csv', rows);
  };

  const handleExportInventory = () => {
    const rows: string[][] = [
      [
        'Name',
        'Generic Salt',
        'Brand',
        'Category',
        'Batch No',
        'Expiry',
        'Stock',
        'Min Stock',
        'Purchase Rate',
        'MRP',
        'Sale Rate',
        'GST %',
        'Supplier',
      ],
      ...medicines.map((m) => [
        m.name,
        m.genericSalt,
        m.brand,
        m.category,
        m.batchNo,
        m.expiryDate,
        String(m.stock),
        String(m.minStock),
        String(m.purchaseRate),
        String(m.mrp),
        String(m.saleRate),
        String(m.gstPercent),
        m.supplier,
      ]),
    ];
    downloadCsv('madaan-medicos-inventory.csv', rows);
  };

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Gross Billed Sales</div>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {formatINR(grossRevenue)}
          </div>
          <div className="mt-1 text-xs text-slate-500">{bills.length} total invoices</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Estimated Gross Margin</div>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-emerald-700">
            {formatINR(Math.round(estProfit))}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {grossRevenue > 0
              ? `${Math.round((estProfit / grossRevenue) * 100)}% avg margin`
              : '0% avg margin'}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">GST Output Tax</div>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {formatINR(Number(totalGst.toFixed(2)))}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            CGST {formatINR(Number((totalGst / 2).toFixed(2)))} · SGST{' '}
            {formatINR(Number((totalGst / 2).toFixed(2)))}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Average Basket Value</div>
          <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-900">
            {formatINR(avgBill)}
          </div>
          <div className="mt-1 text-xs text-slate-500">Per counter invoice</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
          <h2 className="font-display text-sm font-bold text-slate-900">
            Collections by Payment Mode
          </h2>
          <p className="mb-4 text-xs text-slate-500">
            UPI, Cash, Card, and Credit ledger split
          </p>
          <div className="space-y-3.5">
            {(Object.entries(modeTotals) as [PaymentMode, number][]).map(
              ([mode, amount]) => {
                const pct = Math.round((amount / maxModeVal) * 100);
                return (
                  <div key={mode} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">{mode}</span>
                      <span className="font-mono font-semibold tabular-nums text-slate-900">
                        {formatINR(amount)}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-sm bg-slate-100">
                      <div
                        className="h-full rounded-sm bg-[#0D9488]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7">
          <h2 className="font-display text-sm font-bold text-slate-900">
            Top Moving Medicines & Devices
          </h2>
          <p className="mb-4 text-xs text-slate-500">
            Ranked by billed revenue across invoices
          </p>
          {topMedicines.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              No billed items yet.
            </div>
          ) : (
            <div className="space-y-3">
              {topMedicines.map((item) => {
                const pct = Math.round((item.revenue / maxMedRev) * 100);
                return (
                  <div key={item.name} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-medium text-slate-800">
                        {item.name}
                      </span>
                      <span className="shrink-0 font-mono text-slate-600 tabular-nums">
                        {item.qty} units ·{' '}
                        <strong className="text-slate-900">
                          {formatINR(item.revenue)}
                        </strong>
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-sm bg-slate-100">
                      <div
                        className="h-full rounded-sm bg-[#134E4A]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Invoice Ledger & Exports */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900">
              GST Invoice Register
            </h2>
            <p className="text-xs text-slate-500">
              Download accounting CSVs or open any bill receipt
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportInventory}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#0D9488] hover:text-[#0F766E]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Inventory CSV</span>
            </button>
            <button
              type="button"
              onClick={handleExportBills}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0F766E]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sales CSV</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500">
                <th className="px-4 py-2.5">Invoice No</th>
                <th className="px-4 py-2.5">Date & Time</th>
                <th className="px-4 py-2.5">Customer</th>
                <th className="px-4 py-2.5">Payment</th>
                <th className="px-4 py-2.5 text-right">GST</th>
                <th className="px-4 py-2.5 text-right">Total</th>
                <th className="px-4 py-2.5 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {bills.map((bill) => (
                <tr key={bill.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-2.5 font-mono text-xs font-semibold text-slate-900">
                    {bill.billNo}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-slate-600">
                    {formatShortDateTime(bill.createdAt)}
                  </td>
                  <td className="px-4 py-2.5 text-xs font-medium text-slate-800">
                    {bill.customerName}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-slate-600">
                    {bill.paymentMode}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-xs tabular-nums text-slate-600">
                    {formatINR(Number(bill.gstTotal.toFixed(2)))}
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
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
