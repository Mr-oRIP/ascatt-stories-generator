import type { ReactNode } from 'react';

/** Etichetta sopra un campo */
export function Field({ label, className = '', children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-[10px] font-semibold text-slate-500">{label}</span>
      {children}
    </label>
  );
}
