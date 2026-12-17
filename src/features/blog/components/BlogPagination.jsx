import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function BlogPagination({
  currentPage = 1,
  totalPages = 1,
  category = 'all',
  search = '',
  onPageChange,
}) {
  if (totalPages <= 1) return null;

  const buildPageHref = (pg) => {
    const params = new URLSearchParams();
    if (category && category !== 'all') params.set('category', category);
    if (search && search.trim()) params.set('search', search.trim());
    if (pg > 1) params.set('page', String(pg));
    const qs = params.toString();
    return qs ? `/blog?${qs}` : '/blog';
  };

  const handleGo = (e, targetPage) => {
    e.preventDefault();
    if (targetPage < 1 || targetPage > totalPages || targetPage === currentPage) return;
    onPageChange(targetPage);
    const grid = document.getElementById('blog-articles-grid');
    if (grid) {
      grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const pages = [];
  for (let i = 1; i <= totalPages; i += 1) {
    pages.push(i);
  }

  return (
    <nav
      aria-label="Blog pagination"
      className="flex flex-wrap items-center justify-center gap-2 pb-12 px-4"
    >
      {currentPage > 1 ? (
        <Link
          to={buildPageHref(currentPage - 1)}
          onClick={(e) => handleGo(e, currentPage - 1)}
          aria-label="Previous page"
          className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-white border border-[#D4A34A]/45 text-sm font-medium text-[#35101D] hover:border-[#5E142D] min-h-[44px]"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span>Previous</span>
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-[#F8EEDF] border border-[#D4A34A]/20 text-sm font-medium text-[#9e818a] opacity-60 cursor-not-allowed min-h-[44px]"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span>Previous</span>
        </span>
      )}

      <div className="flex items-center gap-1.5">
        {pages.map((p) => {
          const isCurrent = p === currentPage;
          return (
            <Link
              key={p}
              to={buildPageHref(p)}
              onClick={(e) => handleGo(e, p)}
              aria-label={`Page ${p}`}
              aria-current={isCurrent ? 'page' : undefined}
              className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-semibold transition-all ${
                isCurrent
                  ? 'bg-[#5E142D] text-[#FFF8ED] border border-[#D4A34A] shadow'
                  : 'bg-white text-[#35101D] border border-[#D4A34A]/35 hover:border-[#5E142D]'
              }`}
            >
              {p}
            </Link>
          );
        })}
      </div>

      {currentPage < totalPages ? (
        <Link
          to={buildPageHref(currentPage + 1)}
          onClick={(e) => handleGo(e, currentPage + 1)}
          aria-label="Next page"
          className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-white border border-[#D4A34A]/45 text-sm font-medium text-[#35101D] hover:border-[#5E142D] min-h-[44px]"
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-[#F8EEDF] border border-[#D4A34A]/20 text-sm font-medium text-[#9e818a] opacity-60 cursor-not-allowed min-h-[44px]"
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}
