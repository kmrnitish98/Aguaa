import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileText, Sparkles } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { creationRoute } from '@/utils/routeBuilders';

export default function BlogCTA({ compact = false }) {
  const { currentUser } = useAuth();
  const createHref = creationRoute(currentUser);

  return (
    <section
      aria-label="Create your marriage biodata"
      className={compact ? 'my-10' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16'}
    >
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#35101D] via-[#5E142D] to-[#35101D] border border-[#D4A34A]/55 p-7 sm:p-10 md:p-12 text-[#FFF8ED] shadow-[0_20px_55px_rgba(53,16,29,0.22)]">
        {/* Decorative Corner Mandala SVG */}
        <svg
          aria-hidden="true"
          className="absolute -right-12 -bottom-12 w-56 h-56 text-[#F2D69B] opacity-10 pointer-events-none"
          viewBox="0 0 200 200"
          fill="none"
          stroke="currentColor"
        >
          <circle cx="100" cy="100" r="90" strokeWidth="1" strokeDasharray="4 6" />
          <circle cx="100" cy="100" r="60" strokeWidth="1.2" />
          <circle cx="100" cy="100" r="30" strokeWidth="1" />
        </svg>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-7">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#35101D]/65 border border-[#D4A34A]/50 text-[#F2D69B] text-xs font-semibold uppercase tracking-widest mb-3">
              <Sparkles className="w-3.5 h-3.5 text-[#D4A34A]" aria-hidden="true" />
              <span>Free Marriage Biodata Maker</span>
            </div>

            <h2
              className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#FFF8ED] leading-tight"
              style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif" }}
            >
              Ready to Create Your Shaadi Biodata?
            </h2>

            <p
              lang="hi"
              className="mt-1.5 text-base sm:text-lg text-[#F2D69B] font-medium"
              style={{ fontFamily: "'Noto Sans Devanagari', 'Mukta', sans-serif" }}
            >
              अपना शादी का बायोडाटा मुफ्त में बनाएं।
            </p>

            <p className="mt-2.5 text-sm sm:text-base text-[#F8EEDF]/85 leading-relaxed">
              Choose a design, add your details and download your marriage biodata as a PDF.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-shrink-0">
            <Link
              to={createHref}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#D4A34A] to-[#F2D69B] text-[#35101D] font-bold text-sm sm:text-base shadow-[0_8px_24px_rgba(212,163,74,0.35)] hover:brightness-105 transition-all min-h-[48px]"
            >
              <span>Create Free Biodata</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>

            <Link
              to="/templates"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-[#F2D69B]/45 text-[#FFF8ED] font-semibold text-sm sm:text-base transition-colors min-h-[48px]"
            >
              <FileText className="w-4 h-4 text-[#F2D69B]" aria-hidden="true" />
              <span>View Templates</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
