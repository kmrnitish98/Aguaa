import React from 'react';
import { useSEO } from '@/hooks/useSEO';
import SchemaMarkup from '@/components/seo/SchemaMarkup';
import { useBlogs } from '../hooks/useBlogs';
import BlogHero from '../components/BlogHero';
import BlogCategories from '../components/BlogCategories';
import FeaturedArticle from '../components/FeaturedArticle';
import BlogGrid from '../components/BlogGrid';
import BlogPagination from '../components/BlogPagination';
import BlogCTA from '../components/BlogCTA';
import '../styles/blog.css';

const BLOG_LIST_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Blog',
  name: 'AGUAA Blog — Biodata, Rishtas & Wedding Inspiration',
  description:
    'Practical marriage biodata tips, Indian matrimonial guidance, Hindi biodata guides, and wedding planning inspiration for families.',
  url: 'https://myaguaa.in/blog',
  publisher: {
    '@type': 'Organization',
    name: 'Aguaa',
    url: 'https://myaguaa.in',
    logo: {
      '@type': 'ImageObject',
      url: 'https://myaguaa.in/logo.webp',
    },
  },
};

export default function BlogPage() {
  const {
    category,
    search,
    debouncedSearch,
    setPage,
    featuredBlog,
    featuredLoading,
    showFeaturedSection,
    blogs,
    pagination,
    loading,
    error,
    reload,
    handleSelectCategory,
    handleSearchChange,
    handleClearFilters,
  } = useBlogs({ pageSize: 9 });

  useSEO({
    title: 'AGUAA Blog | Marriage Biodata Guides, Rishta & Wedding Tips',
    description:
      'Explore authentic marriage biodata formats, Hindi biodata examples, matrimonial safety tips, and Indian wedding checklists from AGUAA.',
    canonical: 'https://myaguaa.in/blog',
    ogType: 'website',
    breadcrumb: [
      { name: 'Home', url: 'https://myaguaa.in/' },
      { name: 'Blog', url: 'https://myaguaa.in/blog' },
    ],
  });

  const hasFilters = category !== 'all' || Boolean(debouncedSearch.trim());

  return (
    <main className="min-h-screen bg-[#FFF8ED] text-[#321923]">
      <SchemaMarkup id="schema-blog-index" schema={BLOG_LIST_SCHEMA} />

      <BlogHero
        searchValue={search}
        onSearchChange={handleSearchChange}
        onClearSearch={() => handleSearchChange('')}
      />

      <BlogCategories
        activeCategory={category}
        onSelectCategory={handleSelectCategory}
      />

      {showFeaturedSection ? (
        <FeaturedArticle blog={featuredBlog} />
      ) : (
        featuredLoading &&
        category === 'all' &&
        !debouncedSearch.trim() && (
          <section aria-hidden="true" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
            <div className="rounded-3xl bg-[#F8EEDF]/80 border border-[#D4A34A]/25 h-[420px] lg:min-h-[380px] animate-pulse" />
          </section>
        )
      )}

      <BlogGrid
        blogs={blogs}
        loading={loading}
        error={error}
        hasFilters={hasFilters}
        onClearFilters={handleClearFilters}
        onRetry={reload}
      />

      <BlogPagination
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        category={category}
        search={debouncedSearch}
        onPageChange={setPage}
      />

      <BlogCTA />
    </main>
  );
}
