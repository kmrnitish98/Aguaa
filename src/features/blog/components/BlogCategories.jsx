import React from 'react';
import {
  BookOpen,
  FileText,
  HeartHandshake,
  Sparkles,
  Users,
  Languages,
} from 'lucide-react';
import { BLOG_CATEGORIES } from '../utils/blogFormatter';

const CATEGORY_ICONS = {
  all: BookOpen,
  'biodata-guides': FileText,
  matrimonial: HeartHandshake,
  'wedding-planning': Sparkles,
  relationships: Users,
  hindi: Languages,
};

export default function BlogCategories({ activeCategory, onSelectCategory }) {
  return (
    <nav
      aria-label="Blog categories"
      className="bg-[#F8EEDF] border-b border-[#D4A34A]/30 sticky top-16 z-30 backdrop-blur-sm"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className="flex items-center gap-2.5 py-3.5 overflow-x-auto scrollbar-hide"
          role="tablist"
          aria-label="Filter articles by category"
        >
          {BLOG_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.key] || BookOpen;
            const active = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(cat.key)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all flex-shrink-0 min-h-[42px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5E142D] ${
                  active
                    ? 'bg-[#5E142D] text-[#FFF8ED] shadow-[0_6px_18px_rgba(94,20,45,0.28)] border border-[#D4A34A]/60'
                    : 'bg-[#FFF8ED] text-[#321923] border border-[#D4A34A]/35 hover:border-[#781D3D]/60 hover:bg-white'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${active ? 'text-[#F2D69B]' : 'text-[#781D3D]'}`}
                  aria-hidden="true"
                />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
