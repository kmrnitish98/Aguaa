import React from 'react';
import { Search, X } from 'lucide-react';

export default function BlogSearch({ value, onChange, onClear }) {
  return (
    <form
      role="search"
      aria-label="Search blog articles"
      onSubmit={(e) => e.preventDefault()}
      className="relative max-w-2xl mx-auto mt-6"
    >
      <div className="relative flex items-center rounded-2xl bg-[#FFF8ED]/95 border border-[#D4A34A]/65 shadow-[0_14px_40px_rgba(20,4,10,0.35)] focus-within:border-[#F2D69B] focus-within:ring-2 focus-within:ring-[#D4A34A]/50 transition-all">
        <Search
          className="w-5 h-5 text-[#781D3D] ml-4 flex-shrink-0"
          aria-hidden="true"
        />
        <input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search biodata, marriage and wedding articles..."
          aria-label="Search biodata, marriage and wedding articles"
          className="w-full bg-transparent px-3.5 py-3.5 text-base text-[#321923] placeholder-[#7f5d68] focus:outline-none min-h-[50px]"
        />
        {value && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search query"
            className="mr-2.5 p-2 rounded-xl text-[#5E142D] hover:bg-[#5E142D]/10 transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </form>
  );
}
