import React from 'react';
import { ShieldCheck, FileText, Globe2, Sparkles } from 'lucide-react';

const TRUST_ITEMS = [
  { icon: ShieldCheck, label: 'Private by Default' },
  { icon: FileText, label: 'Instant A4 PDF' },
  { icon: Globe2, label: 'Hindi & English Support' },
  { icon: Sparkles, label: 'Indian Wedding Templates' },
];

export default function TrustBar({ className = '' }) {
  return (
    <div
      className={`grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 ${className}`}
      aria-label="AGUAA platform highlights"
    >
      {TRUST_ITEMS.map(({ icon: Icon, label }) => (
        <div
          key={label}
          className="flex items-center justify-center sm:justify-start gap-2 px-3 py-2.5 rounded-xl bg-[#220a0e]/75 border border-yellow-600/20 text-amber-100/90 text-xs sm:text-sm font-medium"
        >
          <Icon className="w-4 h-4 text-yellow-500 flex-shrink-0" aria-hidden="true" />
          <span className="truncate">{label}</span>
        </div>
      ))}
    </div>
  );
}
