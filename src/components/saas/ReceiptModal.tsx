import { Printer, MessageSquare, X } from 'lucide-react';
import { BillRecord } from '../../data/saasDemoData';
import { formatINR, formatShortDateTime } from '../../utils/pharmacyHelpers';

interface ReceiptModalProps {
  bill: BillRecord | null;
  onClose: () => void;
  onSendWhatsappReceipt: (bill: BillRecord) => void;
}

export function ReceiptModal({
  bill,
  onClose,
  onSendWhatsappReceipt,
}: ReceiptModalProps) {
  if (!bill) return null;

  const cgst = bill.gstTotal / 2;
  const sgst = bill.gstTotal / 2;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
        {/* Modal Header */}
        <div className="no-print flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <h3 id="receipt-modal-title" className="font-display text-sm font-bold text-slate-900">
            GST Tax Invoice · {bill.billNo}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close invoice"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Printable Invoice Content */}
        <div className="space-y-4 p-6">
          <div className="border-b border-slate-200 pb-4 text-center">
            <div className="font-display text-lg font-bold text-slate-900">
              MADAAN MEDICOS
            </div>
            <div className="mt-0.5 text-xs text-slate-600">
              Bazpur Road, Kashipur, Udham Singh Nagar, Uttarakhand 244713
            </div>
            <div className="mt-1 font-mono text-[11px] text-slate-500">
              Ph: 9837947269 · 9927076609 · DL: UK-USN-2021/4829 · GSTIN: 05AABFM8421K1Z4
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 border-b border-slate-200 pb-3 text-xs">
            <div>
              <div className="text-slate-500">Patient / Customer</div>
              <div className="font-semibold text-slate-900">{bill.customerName}</div>
              {bill.customerPhone && (
                <div className="font-mono text-slate-600">{bill.customerPhone}</div>
              )}
            </div>
            <div className="text-right">
              <div className="text-slate-500">Invoice Details</div>
              <div className="font-mono font-semibold text-slate-900">
                {bill.billNo}
              </div>
              <div className="text-slate-600">
                {formatShortDateTime(bill.createdAt)} · {bill.paymentMode}
              </div>
            </div>
          </div>

          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2">Medicine & Batch</th>
                <th className="py-2 text-right">Qty</th>
                <th className="py-2 text-right">Rate</th>
                <th className="py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bill.items.map((item) => (
                <tr key={`${item.medicineId}-${item.batchNo}`}>
                  <td className="py-2 pr-2">
                    <div className="font-medium text-slate-900">{item.name}</div>
                    <div className="font-mono text-[11px] text-slate-500">
                      Batch {item.batchNo} · GST {item.gstPercent}%
                    </div>
                  </td>
                  <td className="py-2 text-right font-mono tabular-nums text-slate-700">
                    {item.qty}
                  </td>
                  <td className="py-2 text-right font-mono tabular-nums text-slate-700">
                    {formatINR(item.rate)}
                  </td>
                  <td className="py-2 text-right font-mono font-semibold tabular-nums text-slate-900">
                    {formatINR(item.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="space-y-1.5 border-t border-slate-200 pt-3 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">{formatINR(bill.subtotal)}</span>
            </div>
            {bill.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({bill.discountPercent}%)</span>
                <span className="font-mono tabular-nums">
                  -{formatINR(bill.discountAmount)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-slate-500">
              <span>CGST + SGST (Included)</span>
              <span className="font-mono tabular-nums">
                {formatINR(Number(cgst.toFixed(2)))} + {formatINR(Number(sgst.toFixed(2)))}
              </span>
            </div>
            <div className="flex justify-between border-t border-dashed border-slate-200 pt-2 text-base font-bold text-slate-900">
              <span>Grand Total</span>
              <span className="font-mono tabular-nums text-[#0F766E]">
                {formatINR(bill.grandTotal)}
              </span>
            </div>
          </div>

          <div className="pt-2 text-center text-[11px] text-slate-500">
            Get well soon · Genuine Medicines Assured · Return within 7 days with original bill
          </div>
        </div>

        {/* Footer Actions */}
        <div className="no-print flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
          <button
            type="button"
            onClick={() => onSendWhatsappReceipt(bill)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[#0D9488] hover:text-[#0F766E]"
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            <span>{bill.whatsappSent ? 'Resend WhatsApp e-Bill' : 'Send WhatsApp e-Bill'}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F766E]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Print Invoice</span>
          </button>
        </div>
      </div>
    </div>
  );
}
