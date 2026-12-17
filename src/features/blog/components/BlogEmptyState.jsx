import React from 'react';
import { BookX, RotateCcw } from 'lucide-react';

export default function BlogEmptyState({ hasFilters, onReset }) {
  return (
    <div className="text-center py-14 px-6 rounded-3xl bg-white border border-[#D4A34A]/35 shadow-sm max-w-xl mx-auto">
      <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-[#F8EEDF] border border-[#D4A34A]/40 flex items-center justify-center text-[#5E142D]">
        <BookX className="w-7 h-7" aria-hidden="true" />
      </div>
      <h3
        className="text-2xl font-bold text-[#35101D] mb-2"
        style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif" }}
      >
        {hasFilters ? 'No Matching Articles Found' : 'Articles Coming Soon'}
      </h3>
      <p className="text-sm sm:text-base text-[#573542] leading-relaxed mb-6">
        {hasFilters
          ? 'We could not find articles matching your search or category filter. Try clearing filters to view all published marriage and wedding guides.'
          : 'New matrimonial and wedding planning articles will appear here once published by the AGUAA Editorial Team.'}
      </p>
      {hasFilters && onReset && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5E142D] hover:bg-[#781D3D] text-[#FFF8ED] text-sm font-semibold transition-colors min-h-[44px]"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Show All Articles</span>
        </button>
      )}
    </div>
  );
}
