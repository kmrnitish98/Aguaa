import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import BlogCard from './BlogCard';

export default function RelatedArticles({
  related = [],
  navigation = { previous: null, next: null },
  language = 'en',
}) {
  const isHindi = language === 'hi';

  return (
    <div className="space-y-10 no-print">
      {/* Previous / Next Article Navigation */}
      {(navigation?.previous || navigation?.next) && (
        <nav
          aria-label="Article navigation"
          className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 border-t border-[#D4A34A]/35"
        >
          {navigation.previous ? (
            <Link
              to={`/blog/${navigation.previous.slug}`}
              className="group p-4 rounded-2xl bg-white border border-[#D4A34A]/35 hover:border-[#5E142D] transition-colors flex flex-col justify-between"
            >
              <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#781D3D] mb-1">
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isHindi ? 'पिछला लेख' : 'Previous Article'}</span>
              </span>
              <span className="text-sm sm:text-base font-bold text-[#35101D] group-hover:text-[#781D3D] line-clamp-2">
                {navigation.previous.title}
              </span>
            </Link>
          ) : (
            <div className="hidden sm:block" />
          )}

          {navigation.next && (
            <Link
              to={`/blog/${navigation.next.slug}`}
              className="group p-4 rounded-2xl bg-white border border-[#D4A34A]/35 hover:border-[#5E142D] transition-colors flex flex-col justify-between sm:text-right sm:items-end"
            >
              <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#781D3D] mb-1">
                <span>{isHindi ? 'अगला लेख' : 'Next Article'}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span className="text-sm sm:text-base font-bold text-[#35101D] group-hover:text-[#781D3D] line-clamp-2">
                {navigation.next.title}
              </span>
            </Link>
          )}
        </nav>
      )}

      {/* Related Articles Grid */}
      {related?.length > 0 && (
        <section aria-label="Related articles" className="pt-4">
          <div className="flex items-center justify-between gap-4 mb-6">
            <h2
              className="text-2xl sm:text-3xl font-bold text-[#35101D]"
              style={{
                fontFamily: isHindi
                  ? "'Noto Sans Devanagari', 'Playfair Display', Georgia, serif"
                  : "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
              }}
            >
              {isHindi ? 'संबंधित लेख भी पढ़ें' : 'Related Articles'}
            </h2>
            <Link
              to="/blog"
              className="text-sm font-semibold text-[#781D3D] hover:text-[#35101D] inline-flex items-center gap-1"
            >
              <span>{isHindi ? 'सभी लेख देखें' : 'All Articles'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((item) => (
              <BlogCard key={item._id || item.slug} blog={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
