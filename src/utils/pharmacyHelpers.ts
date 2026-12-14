import { MedicineItem } from '../data/saasDemoData';
import { CategoryId, ProductItem } from '../data/catalog';

export type StockHealth = 'out' | 'low' | 'expiring' | 'healthy';

const KNOWN_3D_IDS: { match: string; id: string }[] = [
  { match: 'dolo', id: 'dolo-650' },
  { match: 'benadryl', id: 'benadryl-syrup' },
  { match: 'betadine', id: 'betadine-antiseptic' },
  { match: 'accu-chek', id: 'accu-chek-strips' },
  { match: 'omron', id: 'omron-bp-monitor' },
  { match: 'refresh', id: 'refresh-tears-drops' },
  { match: 'mixtard', id: 'insulin-pen-care' },
];

export const REAL_STORE_IMAGES = {
  storefront: '/src/assets/images/madaan_storefront_kashipur_1797221262532.jpg',
  counter: '/src/assets/images/madaan_counter_interior_1797221261884.jpg',
};

const MEDICINE_PHOTO_MATCHES: { match: string; src: string }[] = [
  { match: 'dolo', src: '/src/assets/images/prod_dolo_650_1797217136779.jpg' },
  { match: 'benadryl', src: '/src/assets/images/prod_benadryl_1797217369402.jpg' },
  { match: 'betadine', src: '/src/assets/images/prod_betadine_antiseptic_1797217137776.jpg' },
  { match: 'omron', src: '/src/assets/images/cat_bp_monitor_1797216845069.jpg' },
  { match: 'accu-chek', src: '/src/assets/images/cat_diabetes_care_1797216845322.jpg' },
  { match: 'mixtard', src: '/src/assets/images/cat_diabetes_care_1797216845322.jpg' },
  { match: 'refresh', src: '/src/assets/images/cat_eye_ear_drops_1797216845135.jpg' },
  { match: 'cerelac', src: '/src/assets/images/cat_baby_wellness_1797187857548.jpg' },
  { match: 'shelcal', src: '/src/assets/images/cat_supplements_vitamins_1797216846141.jpg' },
];

const CATEGORY_PHOTO_MAP: Record<MedicineItem['category'], string> = {
  'Tablets & Capsules': '/src/assets/images/cat_medicines_tablets_1797187856482.jpg',
  'Cardiac & BP': '/src/assets/images/cat_medicines_tablets_1797187856482.jpg',
  'Diabetes Care': '/src/assets/images/cat_diabetes_care_1797216845322.jpg',
  'Syrups & Liquids': '/src/assets/images/cat_syrups_liquids_1797187856337.jpg',
  'Surgical & First Aid': '/src/assets/images/cat_surgical_firstaid_1797187856367.jpg',
  'Medical Devices': '/src/assets/images/cat_bp_monitor_1797216845069.jpg',
  Supplements: '/src/assets/images/cat_supplements_vitamins_1797216846141.jpg',
  'Eye & Ear Drops': '/src/assets/images/cat_eye_ear_drops_1797216845135.jpg',
  'Baby Care': '/src/assets/images/cat_baby_wellness_1797187857548.jpg',
};

export function getMedicineImage(med: MedicineItem): string {
  const lower = med.name.toLowerCase();
  const matched = MEDICINE_PHOTO_MATCHES.find((entry) => lower.includes(entry.match));
  return matched ? matched.src : CATEGORY_PHOTO_MAP[med.category];
}

export function to3DProductItem(med: MedicineItem): ProductItem {
  const catMap: Record<MedicineItem['category'], Exclude<CategoryId, 'all'>> = {
    'Tablets & Capsules': 'tablets',
    'Cardiac & BP': 'tablets',
    'Diabetes Care': 'diabetes',
    'Syrups & Liquids': 'syrups',
    'Surgical & First Aid': 'surgical',
    'Medical Devices': 'devices',
    Supplements: 'supplements',
    'Eye & Ear Drops': 'drops',
    'Baby Care': 'baby',
  };

  const lower = med.name.toLowerCase();
  const matched = KNOWN_3D_IDS.find((entry) => lower.includes(entry.match));

  return {
    id: matched ? matched.id : med.id,
    name: med.name,
    brand: med.brand,
    category: catMap[med.category] ?? 'tablets',
    categoryLabel: med.category,
    packSize: `Batch ${med.batchNo} · Exp ${med.expiryDate}`,
    mrpNote: `₹${med.saleRate} (MRP ₹${med.mrp})`,
    summary: `${med.genericSalt}. Stored in Rack ${med.rack}. GST ${med.gstPercent}%.`,
  };
}

export const REFERENCE_YEAR_MONTH = '2026-12';

export function isExpiringSoon(expiryDate: string): boolean {
  // Within 3 months of Dec 2026 -> <= 2027-03
  const [yStr, mStr] = expiryDate.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  if (!year || !month) return false;
  const totalMonths = year * 12 + month;
  const refMonths = 2026 * 12 + 12;
  return totalMonths - refMonths <= 3;
}

export function getMedicineHealth(med: MedicineItem): StockHealth {
  if (med.stock <= 0) return 'out';
  if (med.stock <= med.minStock) return 'low';
  if (isExpiringSoon(med.expiryDate)) return 'expiring';
  return 'healthy';
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function formatShortDateTime(isoOrDate: string): string {
  const date = new Date(isoOrDate);
  if (Number.isNaN(date.getTime())) return isoOrDate;
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatNowStamp(): string {
  return new Date().toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function downloadCsv(filename: string, rows: string[][]): void {
  const escaped = rows.map((row) =>
    row
      .map((cell) => {
        const str = String(cell ?? '');
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      })
      .join(',')
  );
  const blob = new Blob([escaped.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
