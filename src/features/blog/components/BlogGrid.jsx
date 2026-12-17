import React from 'react';
import BlogCard from './BlogCard';
import BlogSkeleton from './BlogSkeleton';
import BlogEmptyState from './BlogEmptyState';

export default function BlogGrid({
  blogs = [],
  loading = false,
  error = '',
  hasFilters = false,
  onClearFilters,
  onRetry,
}) {
  return (
    <section
      id="blog-articles-grid"
      aria-label="Latest articles"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12"
    >
      <div className="mb-7 sm:mb-9 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h2
            className="text-3xl sm:text-4xl font-bold text-[#35101D]"
            style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif" }}
          >
            Latest Articles
          </h2>
          <p className="mt-1 text-sm sm:text-base text-[#5e3c48]">
            Helpful advice for your marriage journey.
          </p>
        </div>
        <div
          aria-hidden="true"
          className="h-0.5 w-20 bg-gradient-to-r from-[#D4A34A] to-transparent hidden sm:block"
        />
      </div>

      {error ? (
        <div
          role="alert"
          className="p-6 rounded-2xl bg-red-50 border border-red-200 text-red-900 text-center max-w-lg mx-auto"
        >
          <p className="text-sm sm:text-base mb-4">{error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="px-5 py-2.5 rounded-xl bg-[#5E142D] text-[#FFF8ED] text-sm font-semibold hover:bg-[#781D3D] transition-colors"
            >
              Try Again
            </button>
          )}
        </div>
      ) : loading ? (
        <BlogSkeleton count={6} />
      ) : blogs.length === 0 ? (
        <BlogEmptyState hasFilters={hasFilters} onReset={onClearFilters} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {blogs.map((blog) => (
            <BlogCard key={blog._id || blog.slug} blog={blog} />
          ))}
        </div>
      )}
    </section>
  );
}
