import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, Star, User } from 'lucide-react';
import { formatBlogDate, getCategoryLabel, optimizeCoverUrl } from '../utils/blogFormatter';
import { formatReadingTimeLabel } from '../utils/readingTime';

export default function FeaturedArticle({ blog }) {
  if (!blog) return null;

  const isHindi = blog.language === 'hi';
  const catLabel = getCategoryLabel(blog.category, blog.language);
  const pubDate = formatBlogDate(blog.publishedAt, blog.language);
  const readTime = formatReadingTimeLabel(blog.readingTime, blog.language);

  return (
    <section aria-label="Featured article" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
      <div className="rounded-3xl overflow-hidden bg-white border border-[#D4A34A]/45 shadow-[0_18px_50px_rgba(53,16,29,0.09)] grid grid-cols-1 lg:grid-cols-12">
        {/* Editorial Cover Image */}
        <Link
          to={`/blog/${blog.slug}`}
          className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[380px] overflow-hidden bg-[#35101D] group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5E142D]"
        >
          <img
            src={optimizeCoverUrl(blog.coverImage, 1200)}
            alt={blog.imageAlt || blog.title}
            width="1200"
            height="675"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => {
              if (!e.currentTarget.dataset.fb) {
                e.currentTarget.dataset.fb = '1';
                e.currentTarget.src = '/blog/hero-wedding.webp';
              }
            }}
          />
          <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#35101D]/90 border border-[#D4A34A] text-[#F2D69B] text-xs font-semibold tracking-wide shadow">
            <Star className="w-3.5 h-3.5 fill-[#D4A34A] text-[#D4A34A]" aria-hidden="true" />
            <span>Featured</span>
          </div>
        </Link>

        {/* Right Article Summary */}
        <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between bg-gradient-to-br from-[#FFF8ED] to-white">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#5E142D]/10 text-[#5E142D] text-xs font-semibold border border-[#5E142D]/20">
                {catLabel}
              </span>
              {isHindi && (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#D4A34A]/20 text-[#5E142D] text-xs font-semibold">
                  हिंदी लेख
                </span>
              )}
            </div>

            <h2
              lang={blog.language}
              className="text-2xl sm:text-3xl font-bold text-[#35101D] leading-snug mb-3"
              style={{
                fontFamily: isHindi
                  ? "'Noto Sans Devanagari', 'Playfair Display', Georgia, serif"
                  : "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
              }}
            >
              <Link
                to={`/blog/${blog.slug}`}
                className="hover:text-[#781D3D] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5E142D] rounded"
              >
                {blog.title}
              </Link>
            </h2>

            <p
              lang={blog.language}
              className="text-[#4a2b36] text-base leading-relaxed line-clamp-3 mb-6"
            >
              {blog.excerpt}
            </p>
          </div>

          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-[#6b4855] pt-4 border-t border-[#D4A34A]/25">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#321923]">
                <User className="w-3.5 h-3.5 text-[#781D3D]" aria-hidden="true" />
                {blog.author?.name || 'AGUAA Editorial Team'}
              </span>
              {pubDate && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#9e6b1e]" aria-hidden="true" />
                  <time dateTime={blog.publishedAt}>{pubDate}</time>
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#9e6b1e]" aria-hidden="true" />
                {readTime}
              </span>
            </div>

            <Link
              to={`/blog/${blog.slug}`}
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl bg-[#5E142D] hover:bg-[#781D3D] text-[#FFF8ED] font-semibold text-sm transition-colors shadow-[0_8px_22px_rgba(94,20,45,0.22)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A34A]"
            >
              <span>Read Full Article</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
