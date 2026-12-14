import { STORE_CONFIG } from '../data/catalog';

export interface StoreStatusInfo {
  isOpen: boolean;
  label: string;
  detail: string;
  currentTimeIST: string;
}

export function getStoreStatus(): StoreStatusInfo {
  const now = new Date();
  const istParts = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  }).formatToParts(now);

  const hour = Number(istParts.find((p) => p.type === 'hour')?.value ?? '12');
  const minute = Number(istParts.find((p) => p.type === 'minute')?.value ?? '0');
  const decimalHour = hour + minute / 60;

  const isOpen =
    decimalHour >= STORE_CONFIG.openHour && decimalHour < STORE_CONFIG.closeHour;

  const formattedTime = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(now);

  return {
    isOpen,
    label: isOpen ? 'Open Now' : 'Closed Now',
    detail: isOpen
      ? `Open until 10:00 PM IST (${STORE_CONFIG.hoursDisplay})`
      : `Opens daily at 8:30 AM IST (${STORE_CONFIG.hoursDisplay})`,
    currentTimeIST: formattedTime,
  };
}

export function buildSingleProductWhatsAppUrl(productName: string, categoryLabel: string, packSize?: string): string {
  const text = `Namaste Madaan Medicose, mujhe "${productName}" (${categoryLabel}${packSize ? `, ${packSize}` : ''}) ke baare mein availability aur price jaankari chahiye.`;
  return `https://wa.me/${STORE_CONFIG.phoneRaw}?text=${encodeURIComponent(text)}`;
}

export function buildBasketWhatsAppUrl(
  items: Array<{ name: string; brand: string; packSize: string; quantity: number }>,
  customerNote?: string
): string {
  const lines = [
    'Namaste Madaan Medicose,',
    'Mujhe neeche diye gaye items ki availability aur bill confirm karwani hai:',
    '',
    ...items.map(
      (item, index) =>
        `${index + 1}. ${item.name} (${item.brand} · ${item.packSize}) — Qty: ${item.quantity}`
    ),
  ];

  if (customerNote && customerNote.trim().length > 0) {
    lines.push('', `Note: ${customerNote.trim()}`);
  }

  return `https://wa.me/${STORE_CONFIG.phoneRaw}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export const WEEKLY_HOURS = [
  { day: 'Monday', hours: '8:30 AM – 10:00 PM' },
  { day: 'Tuesday', hours: '8:30 AM – 10:00 PM' },
  { day: 'Wednesday', hours: '8:30 AM – 10:00 PM' },
  { day: 'Thursday', hours: '8:30 AM – 10:00 PM' },
  { day: 'Friday', hours: '8:30 AM – 10:00 PM' },
  { day: 'Saturday', hours: '8:30 AM – 10:00 PM' },
  { day: 'Sunday', hours: '9:00 AM – 9:30 PM' },
];
