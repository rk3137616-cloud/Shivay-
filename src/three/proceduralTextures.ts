import * as THREE from 'three';
import { ProductItem } from '../data/catalog';

export interface ProductPalette {
  primary: string;
  secondary: string;
  tint: string;
  ink: string;
  bottleColor: string;
  capColor: string;
  accentBand: string;
}

const PRODUCT_PALETTES: Record<string, Partial<ProductPalette>> = {
  'crocin-500': {
    primary: '#0B63CE',
    secondary: '#E11D48',
    tint: '#F0F6FF',
    capColor: '#0B63CE',
  },
  'dolo-650': {
    primary: '#0284C7',
    secondary: '#0F172A',
    tint: '#F0F9FF',
    capColor: '#0284C7',
  },
  combiflam: {
    primary: '#B91C1C',
    secondary: '#F59E0B',
    tint: '#FEF2F2',
    capColor: '#B91C1C',
  },
  'azithral-500': {
    primary: '#0369A1',
    secondary: '#0A7C59',
    tint: '#F0F9FF',
    capColor: '#0369A1',
  },
  'benadryl-syrup': {
    primary: '#C2410C',
    secondary: '#0A7C59',
    tint: '#FFF7ED',
    bottleColor: '#5C240A',
    capColor: '#FFFFFF',
  },
  'ascoril-ls': {
    primary: '#0F766E',
    secondary: '#EA580C',
    tint: '#F0FDFA',
    bottleColor: '#5B280D',
    capColor: '#0F766E',
  },
  'betadine-antiseptic': {
    primary: '#9A3412',
    secondary: '#0F172A',
    tint: '#FFF7ED',
    bottleColor: '#7C2D12',
    capColor: '#FFFFFF',
  },
  'volini-gel': {
    primary: '#1D4ED8',
    secondary: '#DC2626',
    tint: '#EFF6FF',
    capColor: '#1D4ED8',
  },
  'revital-h': {
    primary: '#B45309',
    secondary: '#DC2626',
    tint: '#FFFBEB',
    bottleColor: '#3B2314',
    capColor: '#B45309',
  },
  zincovit: {
    primary: '#6D28D9',
    secondary: '#0A7C59',
    tint: '#F5F3FF',
    capColor: '#6D28D9',
  },
  'dabur-chyawanprash': {
    primary: '#991B1B',
    secondary: '#D97706',
    tint: '#FEF2F2',
    bottleColor: '#451A03',
    capColor: '#B91C1C',
  },
  'himalaya-liv52': {
    primary: '#047857',
    secondary: '#EA580C',
    tint: '#ECFDF5',
    bottleColor: '#F8FAFC',
    capColor: '#047857',
  },
  'pampers-diapers': {
    primary: '#0D9488',
    secondary: '#F59E0B',
    tint: '#F0FDFA',
  },
  'johnson-baby-lotion': {
    primary: '#DB2777',
    secondary: '#0284C7',
    tint: '#FDF2F8',
    bottleColor: '#FCE7F3',
    capColor: '#FFFFFF',
  },
  'dettol-soap': {
    primary: '#0A7C59',
    secondary: '#0F172A',
    tint: '#ECFDF5',
  },
  'hand-sanitizer': {
    primary: '#0284C7',
    secondary: '#0A7C59',
    tint: '#F0F9FF',
    bottleColor: '#E0F2FE',
    capColor: '#FFFFFF',
  },
  'accu-chek-strips': {
    primary: '#0F172A',
    secondary: '#0284C7',
    tint: '#F1F5F9',
  },
  'insulin-pen-care': {
    primary: '#1E40AF',
    secondary: '#0EA5E9',
    tint: '#EFF6FF',
  },
  'omron-bp-monitor': {
    primary: '#1E3A8A',
    secondary: '#0284C7',
    tint: '#EFF6FF',
  },
  'refresh-tears-drops': {
    primary: '#0284C7',
    secondary: '#0A7C59',
    tint: '#F0F9FF',
    bottleColor: '#F8FAFC',
    capColor: '#0284C7',
  },
  'ciplox-drops': {
    primary: '#0369A1',
    secondary: '#0F172A',
    tint: '#F0F9FF',
    bottleColor: '#F8FAFC',
    capColor: '#FFFFFF',
  },
};

export function getProductPalette(product: ProductItem): ProductPalette {
  const categoryDefaults: Record<ProductItem['category'], ProductPalette> = {
    tablets: {
      primary: '#0A7C59',
      secondary: '#0369A1',
      tint: '#F2F9F6',
      ink: '#111C18',
      bottleColor: '#5C280E',
      capColor: '#0A7C59',
      accentBand: '#0A7C59',
    },
    syrups: {
      primary: '#C2410C',
      secondary: '#0A7C59',
      tint: '#FFF7ED',
      ink: '#1C1917',
      bottleColor: '#5C240A',
      capColor: '#F8FAFC',
      accentBand: '#C2410C',
    },
    otc: {
      primary: '#1D4ED8',
      secondary: '#DC2626',
      tint: '#EFF6FF',
      ink: '#0F172A',
      bottleColor: '#7C2D12',
      capColor: '#1D4ED8',
      accentBand: '#1D4ED8',
    },
    surgical: {
      primary: '#0369A1',
      secondary: '#0A7C59',
      tint: '#F0F9FF',
      ink: '#0F172A',
      bottleColor: '#F8FAFC',
      capColor: '#0369A1',
      accentBand: '#0369A1',
    },
    diabetes: {
      primary: '#1E40AF',
      secondary: '#0284C7',
      tint: '#EFF6FF',
      ink: '#0F172A',
      bottleColor: '#F8FAFC',
      capColor: '#1E40AF',
      accentBand: '#1E40AF',
    },
    devices: {
      primary: '#1E3A8A',
      secondary: '#0A7C59',
      tint: '#F1F5F9',
      ink: '#0F172A',
      bottleColor: '#F8FAFC',
      capColor: '#1E3A8A',
      accentBand: '#1E3A8A',
    },
    drops: {
      primary: '#0284C7',
      secondary: '#0A7C59',
      tint: '#F0F9FF',
      ink: '#0F172A',
      bottleColor: '#F8FAFC',
      capColor: '#0284C7',
      accentBand: '#0284C7',
    },
    baby: {
      primary: '#0D9488',
      secondary: '#DB2777',
      tint: '#F0FDFA',
      ink: '#134E4A',
      bottleColor: '#FCE7F3',
      capColor: '#FFFFFF',
      accentBand: '#0D9488',
    },
    supplements: {
      primary: '#B45309',
      secondary: '#0A7C59',
      tint: '#FFFBEB',
      ink: '#1C1917',
      bottleColor: '#3B2314',
      capColor: '#B45309',
      accentBand: '#B45309',
    },
    ayurvedic: {
      primary: '#047857',
      secondary: '#B45309',
      tint: '#ECFDF5',
      ink: '#111C18',
      bottleColor: '#451A03',
      capColor: '#047857',
      accentBand: '#047857',
    },
    daily: {
      primary: '#0A7C59',
      secondary: '#0284C7',
      tint: '#ECFDF5',
      ink: '#111C18',
      bottleColor: '#E0F2FE',
      capColor: '#FFFFFF',
      accentBand: '#0A7C59',
    },
  };

  const base = categoryDefaults[product.category];
  const override = PRODUCT_PALETTES[product.id] ?? {};
  return {
    ...base,
    ...override,
    accentBand: override.primary ?? base.accentBand,
  };
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function createProductLabelTexture(
  product: ProductItem,
  palette: ProductPalette,
  maxAnisotropy: number,
  variant: 'carton' | 'bottle' | 'side' = 'carton'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  const width = variant === 'side' ? 512 : 1024;
  const height = variant === 'bottle' ? 512 : 1024;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const fallback = new THREE.CanvasTexture(canvas);
    fallback.colorSpace = THREE.SRGBColorSpace;
    return fallback;
  }

  // Clean pharmaceutical carton stock
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  if (variant === 'side') {
    // Side panel: barcode, batch seal, brand footer
    ctx.fillStyle = palette.tint;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = palette.primary;
    ctx.fillRect(0, 0, width, 96);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(product.brand.toUpperCase(), 42, 60);

    ctx.fillStyle = palette.ink;
    ctx.font = '700 34px "Plus Jakarta Sans", system-ui, sans-serif';
    const sideLines = wrapText(ctx, product.name, width - 84);
    sideLines.slice(0, 2).forEach((line, idx) => {
      ctx.fillText(line, 42, 185 + idx * 44);
    });

    ctx.fillStyle = '#4B5E57';
    ctx.font = '600 24px "DM Sans", system-ui, sans-serif';
    ctx.fillText(product.packSize, 42, 310);
    ctx.fillText(product.mrpNote, 42, 355);

    // Store seal
    ctx.strokeStyle = palette.primary;
    ctx.lineWidth = 4;
    ctx.strokeRect(42, 420, width - 84, 150);
    ctx.fillStyle = palette.primary;
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText('MADAAN MEDICOSE · KASHIPUR', 64, 478);
    ctx.fillStyle = '#4B5E57';
    ctx.font = '500 20px "JetBrains Mono", monospace';
    ctx.fillText('AUTHORIZED STOCK · VERIFIED', 64, 526);

    // Clean GS1-style barcode lines at bottom
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(42, height - 250, width - 84, 180);
    ctx.fillStyle = '#111C18';
    const barPattern = [4, 2, 6, 3, 2, 5, 4, 2, 7, 2, 3, 5, 2, 4, 6, 2, 3, 4, 5, 2, 6, 3];
    let bx = 76;
    for (let i = 0; i < barPattern.length; i++) {
      const w = barPattern[i] * 3;
      if (i % 2 === 0 && bx + w < width - 76) {
        ctx.fillRect(bx, height - 224, w, 108);
      }
      bx += w + 6;
    }
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText(`MM-${product.id.toUpperCase().slice(0, 12)}`, 84, height - 88);
  } else if (variant === 'bottle') {
    // Wrap-around bottle label (front-centered so front camera reads cleanly)
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = palette.tint;
    ctx.fillRect(0, 0, width, 118);

    ctx.fillStyle = palette.primary;
    ctx.fillRect(0, 0, width, 24);
    ctx.fillRect(0, height - 34, width, 34);

    // Center focal zone (around x = 256..768)
    const cx = width * 0.5;
    ctx.textAlign = 'center';

    ctx.fillStyle = palette.primary;
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.fillText(product.brand.toUpperCase(), cx, 82);

    ctx.fillStyle = palette.ink;
    ctx.font = '800 56px "Plus Jakarta Sans", system-ui, sans-serif';
    const lines = wrapText(ctx, product.name, 560);
    lines.slice(0, 2).forEach((line, idx) => {
      ctx.fillText(line, cx, 210 + idx * 64);
    });

    ctx.fillStyle = palette.secondary;
    ctx.fillRect(cx - 140, 326, 280, 6);

    ctx.fillStyle = '#4B5E57';
    ctx.font = '600 30px "DM Sans", system-ui, sans-serif';
    ctx.fillText(product.packSize, cx, 386);

    ctx.fillStyle = '#6E8279';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText(`${product.categoryLabel.toUpperCase()} · ${product.mrpNote.toUpperCase()}`, cx, 434);
    ctx.textAlign = 'left';
  } else {
    // Main front carton artwork
    ctx.fillStyle = palette.tint;
    ctx.fillRect(0, 0, width, height);

    // Asymmetric diagonal pharma color wave
    ctx.fillStyle = palette.primary;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(width, 0);
    ctx.lineTo(width, 250);
    ctx.quadraticCurveTo(width * 0.55, 315, 0, 225);
    ctx.closePath();
    ctx.fill();

    // Accent ribbon
    ctx.fillStyle = palette.secondary;
    ctx.beginPath();
    ctx.moveTo(0, 225);
    ctx.quadraticCurveTo(width * 0.55, 315, width, 250);
    ctx.lineTo(width, 276);
    ctx.quadraticCurveTo(width * 0.55, 342, 0, 250);
    ctx.closePath();
    ctx.fill();

    // White lower card panel
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(48, 304, width - 96, height - 388);
    ctx.strokeStyle = '#DCE4E0';
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 304, width - 96, height - 388);

    // Top brand header
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = '700 34px "JetBrains Mono", monospace';
    ctx.fillText(product.brand.toUpperCase(), 64, 96);

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = '600 26px "DM Sans", system-ui, sans-serif';
    ctx.fillText(product.categoryLabel.toUpperCase(), 64, 146);

    // Rx / Verified mark top right
    const badgeLabel = product.prescriptionNote ? 'Rx' : 'GENUINE';
    ctx.fillStyle = product.prescriptionNote ? '#DC2626' : 'rgba(255,255,255,0.22)';
    ctx.fillRect(width - 230, 56, 166, 62);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = '800 30px "JetBrains Mono", monospace';
    ctx.fillText(badgeLabel, width - 147, 98);
    ctx.textAlign = 'left';

    // Product Title
    ctx.fillStyle = palette.ink;
    ctx.font = '800 72px "Plus Jakarta Sans", system-ui, sans-serif';
    const titleLines = wrapText(ctx, product.name, width - 176);
    titleLines.slice(0, 3).forEach((line, idx) => {
      ctx.fillText(line, 88, 420 + idx * 84);
    });

    // Pack Size pill box
    const infoY = 420 + Math.min(titleLines.length, 3) * 84 + 34;
    ctx.fillStyle = palette.tint;
    ctx.fillRect(88, infoY, width - 176, 86);
    ctx.fillStyle = palette.primary;
    ctx.fillRect(88, infoY, 12, 86);

    ctx.fillStyle = palette.ink;
    ctx.font = '700 32px "JetBrains Mono", monospace';
    ctx.fillText(product.packSize, 124, infoY + 54);

    // Summary snippet
    ctx.fillStyle = '#4B5E57';
    ctx.font = '500 28px "DM Sans", system-ui, sans-serif';
    const summaryLines = wrapText(ctx, product.summary, width - 176);
    summaryLines.slice(0, 2).forEach((line, idx) => {
      ctx.fillText(line, 88, infoY + 148 + idx * 40);
    });

    // Bottom footer strip
    ctx.fillStyle = palette.primary;
    ctx.fillRect(0, height - 64, width, 64);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText(`MADAAN MEDICOSE · ${product.mrpNote.toUpperCase()}`, 64, height - 24);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  texture.needsUpdate = true;
  return texture;
}

export function createMonitorScreenTexture(
  product: ProductItem,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Crisp backlit medical LCD
    ctx.fillStyle = '#D7E5DE';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = '#9BB2A7';
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, 488, 488);

    ctx.fillStyle = '#132A22';
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.fillText(product.category === 'diabetes' ? 'GLUCOSE mg/dL' : 'SYS  mmHg', 40, 68);

    ctx.font = '800 132px "JetBrains Mono", monospace';
    ctx.fillText(product.category === 'diabetes' ? '98' : '120', 40, 200);

    if (product.category !== 'diabetes') {
      ctx.font = '700 26px "JetBrains Mono", monospace';
      ctx.fillText('DIA  mmHg', 40, 276);
      ctx.font = '800 108px "JetBrains Mono", monospace';
      ctx.fillText('80', 40, 382);
    } else {
      ctx.font = '700 30px "JetBrains Mono", monospace';
      ctx.fillText('NORMAL RANGE', 40, 290);
      ctx.fillText('STRIP VERIFIED', 40, 344);
    }

    ctx.fillStyle = '#0A7C59';
    ctx.fillRect(36, 418, 440, 54);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 28px "JetBrains Mono", monospace';
    ctx.fillText(product.category === 'diabetes' ? 'FASTING OK' : 'PULSE 72 BPM', 58, 455);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
  tex.needsUpdate = true;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
    grad.addColorStop(0, 'rgba(17, 28, 24, 0.28)');
    grad.addColorStop(0.45, 'rgba(17, 28, 24, 0.12)');
    grad.addColorStop(1, 'rgba(17, 28, 24, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
