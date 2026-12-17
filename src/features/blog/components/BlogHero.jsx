import React from 'react';
import { Sparkles } from 'lucide-react';
import BlogSearch from './BlogSearch';

export default function BlogHero({ searchValue, onSearchChange, onClearSearch }) {
  return (
    <section
      aria-label="AGUAA Blog introduction"
      className="relative overflow-hidden pt-24 sm:pt-28 pb-12 sm:pb-16 bg-[#35101D] text-[#FFF8ED]"
    >
      {/* Optimized Static Editorial Wedding Background Photograph */}
      <img
        src="/blog/hero-wedding.webp"
        alt="Indian wedding marigold garlands and glowing brass diyas on maroon silk"
        width="1600"
        height="900"
        fetchPriority="high"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-40"
      />

      {/* Rich Maroon Editorial Overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(53, 16, 29, 0.86) 0%, rgba(94, 20, 45, 0.78) 52%, rgba(53, 16, 29, 0.96) 100%)',
        }}
      />

      {/* Subtle Corner Mandala Accent */}
      <svg
        aria-hidden="true"
        className="absolute -right-24 -top-16 w-72 h-72 text-[#F2D69B] opacity-[0.09] pointer-events-none hidden sm:block"
        viewBox="0 0 200 200"
        fill="none"
        stroke="currentColor"
      >
        <circle cx="100" cy="100" r="88" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="100" cy="100" r="62" strokeWidth="1" />
        <circle cx="100" cy="100" r="36" strokeWidth="1" />
      </svg>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#D4A34A]/55 bg-[#35101D]/70 text-[#F2D69B] text-xs font-semibold tracking-[0.22em] uppercase mb-4">
          <Sparkles className="w-3.5 h-3.5 text-[#D4A34A]" aria-hidden="true" />
          <span>AGUAA JOURNAL</span>
        </div>

        <h1
          className="text-4xl sm:text-5xl font-bold tracking-tight text-[#FFF8ED]"
          style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif" }}
        >
          AGUAA Blog
        </h1>

        <p
          className="mt-2 text-xl sm:text-2xl font-medium text-[#F2D69B]"
          style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif" }}
        >
          Biodata, Rishtas &amp; Wedding Inspiration
        </p>

        <p
          lang="hi"
          className="mt-2.5 text-base sm:text-lg text-[#F8EEDF] font-medium"
          style={{ fontFamily: "'Noto Sans Devanagari', 'Mukta', sans-serif" }}
        >
          रिश्ता तय होने से लेकर शादी तक, हर कदम पर आपका साथ।
        </p>

        <p className="mt-2.5 text-sm sm:text-base text-[#F8EEDF]/85 max-w-xl mx-auto leading-relaxed">
          Discover practical marriage biodata tips, matrimonial guidance and Indian wedding inspiration.
        </p>

        <BlogSearch
          value={searchValue}
          onChange={onSearchChange}
          onClear={onClearSearch}
        />
      </div>

      {/* Bottom Gold Ornamental Divider */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#5E142D] via-[#D4A34A] to-[#5E142D] opacity-85"
      />
    </section>
  );
}
