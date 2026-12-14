import { useState } from 'react';
import { Box, Image as ImageIcon, ReceiptIndianRupee, X } from 'lucide-react';
import { MedicineItem } from '../../data/saasDemoData';
import { formatINR, getMedicineImage, to3DProductItem } from '../../utils/pharmacyHelpers';
import { Product3DViewer } from '../Product3DViewer';

interface Medicine3DModalProps {
  medicine: MedicineItem | null;
  onClose: () => void;
  onAddToPos: (medicineId: string) => void;
}

export function Medicine3DModal({
  medicine,
  onClose,
  onAddToPos,
}: Medicine3DModalProps) {
  const [tab, setTab] = useState<'3d' | 'photo'>('3d');

  if (!medicine) return null;

  const product3D = to3DProductItem(medicine);
  const photoUrl = getMedicineImage(medicine);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/55 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="med-3d-modal-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-white shadow-xl sm:rounded-xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <h3
              id="med-3d-modal-title"
              className="truncate font-display text-sm font-bold text-slate-900"
            >
              {medicine.name}
            </h3>
            <p className="truncate text-xs text-slate-500">
              {medicine.genericSalt} · Rack {medicine.rack}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="flex items-center gap-0.5 rounded-lg bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => setTab('3d')}
                className={`inline-flex min-h-[32px] items-center gap-1 rounded-md px-2.5 text-xs font-semibold ${
                  tab === '3d' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <Box className="h-3.5 w-3.5" aria-hidden="true" />
                <span>3D</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('photo')}
                className={`inline-flex min-h-[32px] items-center gap-1 rounded-md px-2.5 text-xs font-semibold ${
                  tab === 'photo' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Photo</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close inspector"
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 3D Canvas or Real Photo */}
        <div className="p-4">
          {tab === '3d' ? (
            <Product3DViewer
              product={product3D}
              heightClass="h-[300px] sm:h-[380px]"
              initialAutoRotate={true}
              showProductBadge={false}
            />
          ) : (
            <div className="h-[300px] overflow-hidden rounded-xl border border-slate-200 bg-slate-50 sm:h-[380px]">
              <img
                src={photoUrl}
                alt={medicine.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          )}
        </div>

        {/* Footer Specs + Action */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
          <div className="text-xs text-slate-600">
            <span className="font-mono font-bold text-[#0F766E] tabular-nums">
              {formatINR(medicine.saleRate)}
            </span>{' '}
            · Batch <span className="font-mono">{medicine.batchNo}</span> · Exp{' '}
            <span className="font-mono">{medicine.expiryDate}</span> ·{' '}
            <span className="font-semibold">
              {medicine.stock > 0 ? `${medicine.stock} in stock` : 'Out of stock'}
            </span>
          </div>
          <button
            type="button"
            disabled={medicine.stock <= 0}
            onClick={() => {
              onAddToPos(medicine.id);
              onClose();
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F766E] disabled:opacity-50"
          >
            <ReceiptIndianRupee className="h-4 w-4" aria-hidden="true" />
            <span>Add to POS Bill</span>
          </button>
        </div>
      </div>
    </div>
  );
}
