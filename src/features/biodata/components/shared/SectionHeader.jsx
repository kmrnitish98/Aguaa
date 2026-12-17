import React from 'react';

export default function SectionHeader({ title }) {
  return (
    <div className="sm:col-span-2 flex items-center gap-3 pt-2">
      <p className="section-label whitespace-nowrap">{title}</p>
      <div className="flex-1 h-px bg-gradient-to-r from-yellow-800/40 to-transparent" />
    </div>
  );
}
