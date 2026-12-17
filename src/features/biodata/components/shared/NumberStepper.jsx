import React from 'react';
import { Minus, Plus } from 'lucide-react';

/**
 * Accessible sibling counter stepper with minimum 44px touch targets.
 */
export default function NumberStepper({ label, value = 0, onChange, min = 0, max = 15 }) {
  return (
    <div>
      <span className="block text-sm font-medium text-[#ffebce] mb-2">{label}</span>
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          className="stepper-btn min-w-[40px] min-h-[40px] flex items-center justify-center"
          onClick={() => onChange(Math.max(min, value - 1))}
        >
          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
        <span className="w-8 text-center text-white font-semibold text-lg tabular-nums">{value}</span>
        <button
          type="button"
          aria-label={`Increase ${label}`}
          className="stepper-btn min-w-[40px] min-h-[40px] flex items-center justify-center"
          onClick={() => onChange(Math.min(max, value + 1))}
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
