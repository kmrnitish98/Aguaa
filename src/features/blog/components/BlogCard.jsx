import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, User } from 'lucide-react';
import { formatBlogDate, getCategoryLabel, optimizeCoverUrl } from '../utils/blogFormatter';
import { formatReadingTimeLabel } from '../utils/readingTime';

export default function BlogCard({ blog }) {
  if (!blog) return null;

  const isHindi = blog.language === 'hi';
  const catLabel = getCategoryLabel(blog.category, blog.language);
  const pubDate = formatBlogDate(blog.publishedAt, blog.language);
  const readTime = formatReadingTimeLabel(blog.readingTime, blog.language);

  return (
    <article className="h-full">
      <Link
        to={`/blog/${blog.slug}`}
        className="group aguaa-blog-card-hover flex flex-col h-full rounded-2xl overflow-hidden bg-white border border-[#D4A34A]/35 shadow-[0_8px_26px_rgba(53,16,29,0.06)] hover:shadow-[0_18px_40px_rgba(53,16,29,0.12)] hover:border-[#D4A34A]/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5E142D]"
      >
      {/* Top 16:9 Cover Image */}
      <div className="relative aspect-[16/9] overflow-hidden bg-[#35101D]">
        <img
          src={optimizeCoverUrl(blog.coverImage, 800)}
          alt={blog.imageAlt || blog.title}
          width="800"
          height="450"
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            if (!e.currentTarget.dataset.fb) {
              e.currentTarget.dataset.fb = '1';
              e.currentTarget.src = '/blog/hero-wedding.webp';
            }
          }}
        />
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#35101D]/88 backdrop-blur-sm border border-[#D4A34A]/50 text-[#F2D69B] text-[11px] font-semibold">
            {catLabel}
          </span>
          {isHindi && (
            <span className="inline-flex items-center px-2 py-1 rounded-full bg-[#FFF8ED]/95 text-[#5E142D] text-[11px] font-bold">
              हिंदी
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col">
        <h3
          lang={blog.language}
          className="text-xl font-bold text-[#35101D] leading-snug mb-2.5 line-clamp-2 group-hover:text-[#781D3D] transition-colors"
          style={{
            fontFamily: isHindi
              ? "'Noto Sans Devanagari', 'Playfair Display', Georgia, serif"
              : "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
          }}
        >
          {blog.title}
        </h3>

        <p
          lang={blog.language}
          className="text-sm sm:text-[15px] text-[#573542] leading-relaxed line-clamp-3 mb-4 flex-1"
        >
          {blog.excerpt}
        </p>

        {/* Author + Date + Reading time */}
        <div className="pt-3.5 border-t border-[#F8EEDF] space-y-2.5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6b4855]">
            <span className="inline-flex items-center gap-1 font-medium text-[#321923]">
              <User className="w-3.5 h-3.5 text-[#781D3D]" aria-hidden="true" />
              {blog.author?.name || 'AGUAA Editorial Team'}
            </span>
            {pubDate && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#9e6b1e]" aria-hidden="true" />
                <time dateTime={blog.publishedAt}>{pubDate}</time>
              </span>
            )}
          </div>

          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="inline-flex items-center gap-1 text-[#6b4855] font-normal">
              <Clock className="w-3.5 h-3.5 text-[#9e6b1e]" aria-hidden="true" />
              {readTime}
            </span>
            <span className="inline-flex items-center gap-1 text-[#5E142D] group-hover:text-[#781D3D] transition-colors">
              <span>{isHindi ? 'पूरा लेख पढ़ें' : 'Read More'}</span>
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </span>
          </div>
        </div>
      </div>
      </Link>
    </article>
  );
}
