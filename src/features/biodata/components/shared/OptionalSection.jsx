import React from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * Collapsible optional section accordion that auto-displays how many optional
 * fields inside have been filled, and expands automatically if validation focuses inside.
 */
export default function OptionalSection({
  lang = 'en',
  en,
  hi,
  filledCount = 0,
  defaultOpen = false,
  children,
}) {
  const isHindi = lang === 'hi';
  return (
    <details
      open={defaultOpen || undefined}
      className="sm:col-span-2 group rounded-2xl border border-[#8f5e6c]/60 bg-[#1a0710]/70 overflow-hidden"
    >
      <summary className="flex items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none text-sm font-medium text-[#ffebce] hover:text-white transition-colors list-none min-h-[48px]">
        <span className="flex flex-wrap items-center gap-2">
          <span>{isHindi ? hi : en}</span>
          <span className="text-xs font-normal text-[#ccaab3]">
            ({isHindi ? 'वैकल्पिक' : 'Optional'})
          </span>
          {filledCount > 0 && (
            <span className="inline-flex items-center rounded-full bg-yellow-500/15 border border-yellow-500/35 px-2 py-0.5 text-[11px] font-medium text-yellow-300">
              {filledCount} {isHindi ? 'भरे गए' : 'added'}
            </span>
          )}
        </span>
        <ChevronDown
          className="w-4 h-4 text-[#d4a017] transition-transform duration-200 group-open:rotate-180 flex-shrink-0"
          aria-hidden="true"
        />
      </summary>
      <div className="p-4 pt-3 border-t border-[#8f5e6c]/35 grid grid-cols-1 sm:grid-cols-2 gap-5">
        {children}
      </div>
    </details>
  );
}
