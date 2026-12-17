import React from 'react';

export default function BlogSkeleton({ count = 6 }) {
  return (
    <div
      aria-label="Loading blog articles"
      aria-busy="true"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl overflow-hidden bg-white border border-[#D4A34A]/25 shadow-sm animate-pulse flex flex-col"
        >
          <div className="aspect-[16/9] bg-[#eadbc3]" />
          <div className="p-5 space-y-3 flex-1">
            <div className="h-4 w-24 rounded-full bg-[#e6d5b8]" />
            <div className="h-6 w-5/6 rounded bg-[#e6d5b8]" />
            <div className="h-4 w-full rounded bg-[#efe3cf]" />
            <div className="h-4 w-3/4 rounded bg-[#efe3cf]" />
          </div>
          <div className="px-5 py-3.5 border-t border-[#F8EEDF] flex justify-between">
            <div className="h-3 w-24 rounded bg-[#e6d5b8]" />
            <div className="h-3 w-16 rounded bg-[#e6d5b8]" />
          </div>
        </div>
      ))}
    </div>
  );
}
