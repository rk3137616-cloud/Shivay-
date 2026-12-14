import { useState } from 'react';
import { Pill } from 'lucide-react';

interface MedicineThumbProps {
  src: string;
  alt: string;
  sizeClass?: string;
}

export function MedicineThumb({
  src,
  alt,
  sizeClass = 'h-10 w-10',
}: MedicineThumbProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-teal-50 text-[#0F766E] ${sizeClass}`}
        aria-hidden="true"
      >
        <Pill className="h-4 w-4" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`shrink-0 rounded-lg border border-slate-200 bg-slate-50 object-cover ${sizeClass}`}
    />
  );
}
