import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUp, Calendar, ChevronRight, Clock, FileText, RefreshCw, User } from 'lucide-react';
import { useSEO } from '@/hooks/useSEO';
import { useAuth } from '@/hooks/useAuth';
import { creationRoute } from '@/utils/routeBuilders';
import SchemaMarkup, { FAQSchema } from '@/components/seo/SchemaMarkup';
import NotFoundPage from '@/pages/errors/NotFoundPage';
import { useBlogDetail } from '../hooks/useBlogDetail';
import { formatBlogDate, getCategoryLabel, optimizeCoverUrl } from '../utils/blogFormatter';
import { formatReadingTimeLabel } from '../utils/readingTime';
import TableOfContents from '../components/TableOfContents';
import BlogContent from '../components/BlogContent';
import ArticleShare from '../components/ArticleShare';
import RelatedArticles from '../components/RelatedArticles';
import BlogCTA from '../components/BlogCTA';
import '../styles/blog.css';

export default function BlogDetailPage() {
  const { slug } = useParams();
  const { currentUser } = useAuth();
  const { blog, contentHtml, headings, navigation, related, loading, notFound, error } = useBlogDetail(slug);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const docEl = document.documentElement;
      const total = docEl.scrollHeight - window.innerHeight;
      if (total > 0) {
        setScrollProgress(Math.min(100, Math.max(0, Math.round((window.scrollY / total) * 100))));
      }
      setShowBackToTop(window.scrollY > 500);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const seoConfig = useMemo(() => {
    if (!blog) return null;
    const catLabel = getCategoryLabel(blog.category, blog.language);
    return {
      title: blog.metaTitle || `${blog.title} | AGUAA Blog`,
      description: blog.metaDescription || blog.excerpt,
      canonical: blog.canonicalUrl || `https://myaguaa.in/blog/${blog.slug}`,
      ogType: 'article',
      breadcrumb: [
        { name: 'Home', url: 'https://myaguaa.in/' },
        { name: 'Blog', url: 'https://myaguaa.in/blog' },
        { name: catLabel, url: `https://myaguaa.in/blog?category=${encodeURIComponent(blog.category)}` },
        { name: blog.title, url: `https://myaguaa.in/blog/${blog.slug}` },
      ],
    };
  }, [blog]);

  useSEO(seoConfig || {
    title: notFound ? 'Article Not Found | AGUAA Blog' : 'Loading Article | AGUAA Blog',
    description: 'Marriage biodata and wedding guides on AGUAA.',
    noIndex: Boolean(notFound),
  });

  if (notFound) {
    return <NotFoundPage />;
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FFF8ED] pt-24 pb-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto animate-pulse space-y-6">
          <div className="h-4 w-56 bg-[#e6d5b8] rounded" />
          <div className="h-10 w-5/6 bg-[#e6d5b8] rounded" />
          <div className="h-5 w-2/3 bg-[#efe3cf] rounded" />
          <div className="aspect-[16/9] bg-[#e6d5b8] rounded-3xl" />
          <div className="space-y-3 pt-4">
            <div className="h-4 w-full bg-[#efe3cf] rounded" />
            <div className="h-4 w-11/12 bg-[#efe3cf] rounded" />
            <div className="h-4 w-4/5 bg-[#efe3cf] rounded" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !blog) {
    return (
      <main className="min-h-screen bg-[#FFF8ED] pt-28 pb-20 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-white border border-[#D4A34A]/45 rounded-3xl p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-[#35101D] mb-2">Unable to Load Article</h1>
          <p className="text-sm text-[#573542] mb-6">{error || 'This article could not be loaded right now.'}</p>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5E142D] text-[#FFF8ED] text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Blog</span>
          </Link>
        </div>
      </main>
    );
  }

  const isHindi = blog.language === 'hi';
  const catLabel = getCategoryLabel(blog.category, blog.language);
  const pubDate = formatBlogDate(blog.publishedAt, blog.language);
  const showUpdated =
    blog.updatedAt &&
    blog.publishedAt &&
    new Date(blog.updatedAt).getTime() - new Date(blog.publishedAt).getTime() > 24 * 60 * 60 * 1000;
  const updatedDate = showUpdated ? formatBlogDate(blog.updatedAt, blog.language) : '';
  const readTime = formatReadingTimeLabel(blog.readingTime, blog.language);

  const postingSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: blog.title,
    description: blog.metaDescription || blog.excerpt,
    image: blog.ogImage || blog.coverImage
      ? `https://myaguaa.in${blog.coverImage.startsWith('/') ? blog.coverImage : ''}`
      : 'https://myaguaa.in/og-banner.jpg',
    inLanguage: isHindi ? 'hi-IN' : 'en-IN',
    datePublished: blog.publishedAt || blog.createdAt,
    dateModified: blog.updatedAt || blog.publishedAt || blog.createdAt,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://myaguaa.in/blog/${blog.slug}`,
    },
    author: {
      '@type': 'Organization',
      name: blog.author?.name || 'AGUAA Editorial Team',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Aguaa',
      logo: {
        '@type': 'ImageObject',
        url: 'https://myaguaa.in/logo.webp',
      },
    },
  };

  if (blog.coverImage?.startsWith('http')) {
    postingSchema.image = blog.coverImage;
  }

  return (
    <main className="min-h-screen bg-[#FFF8ED] text-[#321923] pt-20 sm:pt-24 pb-16">
      {/* Subtle Top Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-50 h-1 bg-transparent pointer-events-none no-print"
      >
        <div
          className="h-full bg-gradient-to-r from-[#5E142D] via-[#D4A34A] to-[#F2D69B] transition-[width] duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <SchemaMarkup id="schema-blog-posting" schema={postingSchema} />
      {blog.faqItems?.length > 0 && <FAQSchema faqs={blog.faqItems} />}

      <article className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="mb-6 pt-2 text-xs sm:text-sm text-[#6b4855] no-print">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link to="/" className="hover:text-[#35101D] underline-offset-2 hover:underline">
                Home
              </Link>
            </li>
            <li aria-hidden="true"><ChevronRight className="w-3.5 h-3.5" /></li>
            <li>
              <Link to="/blog" className="hover:text-[#35101D] underline-offset-2 hover:underline">
                Blog
              </Link>
            </li>
            <li aria-hidden="true"><ChevronRight className="w-3.5 h-3.5" /></li>
            <li>
              <Link
                to={`/blog?category=${encodeURIComponent(blog.category)}`}
                className="hover:text-[#35101D] underline-offset-2 hover:underline"
              >
                {catLabel}
              </Link>
            </li>
            <li aria-hidden="true"><ChevronRight className="w-3.5 h-3.5" /></li>
            <li aria-current="page" className="text-[#35101D] font-medium truncate max-w-[220px] sm:max-w-sm">
              {blog.title}
            </li>
          </ol>
        </nav>

        {/* Article Header Container */}
        <header className="max-w-4xl mx-auto mb-8">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <Link
              to={`/blog?category=${encodeURIComponent(blog.category)}`}
              className="inline-flex items-center px-3 py-1 rounded-full bg-[#5E142D] text-[#FFF8ED] text-xs font-semibold"
            >
              {catLabel}
            </Link>
            {isHindi && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#D4A34A]/25 text-[#5E142D] text-xs font-bold">
                हिंदी लेख
              </span>
            )}
          </div>

          <h1
            lang={blog.language}
            className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#35101D] leading-tight mb-4"
            style={{
              fontFamily: isHindi
                ? "'Noto Sans Devanagari', 'Playfair Display', Georgia, serif"
                : "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
            }}
          >
            {blog.title}
          </h1>

          <p
            lang={blog.language}
            className="text-base sm:text-lg text-[#573542] leading-relaxed mb-5"
          >
            {blog.excerpt}
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#6b4855] py-3.5 border-y border-[#D4A34A]/35">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#35101D]">
              <User className="w-4 h-4 text-[#781D3D]" aria-hidden="true" />
              <span>{blog.author?.name || 'AGUAA Editorial Team'}</span>
            </span>
            {pubDate && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#9e6b1e]" aria-hidden="true" />
                <time dateTime={blog.publishedAt}>{isHindi ? `प्रकाशित: ${pubDate}` : `Published: ${pubDate}`}</time>
              </span>
            )}
            {updatedDate && (
              <span className="inline-flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 text-[#9e6b1e]" aria-hidden="true" />
                <time dateTime={blog.updatedAt}>{isHindi ? `अपडेटेड: ${updatedDate}` : `Updated: ${updatedDate}`}</time>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#9e6b1e]" aria-hidden="true" />
              <span>{readTime}</span>
            </span>
          </div>
        </header>

        {/* Featured Editorial Image */}
        <figure className="max-w-4xl mx-auto mb-9 rounded-3xl overflow-hidden border border-[#D4A34A]/45 shadow-[0_14px_40px_rgba(53,16,29,0.12)] bg-[#35101D]">
          <img
            src={optimizeCoverUrl(blog.coverImage, 1200)}
            alt={blog.imageAlt || blog.title}
            width="1200"
            height="675"
            fetchPriority="high"
            className="w-full h-auto aspect-[16/9] object-cover"
            onError={(e) => {
              if (!e.currentTarget.dataset.fb) {
                e.currentTarget.dataset.fb = '1';
                e.currentTarget.src = '/blog/hero-wedding.webp';
              }
            }}
          />
        </figure>

        {/* Main 2-Column Editorial Body + Unified Sticky Sidebar */}
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Article Column (~760px readable measure) */}
          <div className="lg:col-span-8 max-w-[780px] w-full mx-auto lg:mx-0">
            <TableOfContents headings={headings} language={blog.language} variant="mobile" />

            <BlogContent
              html={contentHtml}
              language={blog.language}
              faqItems={blog.faqItems}
              tags={blog.tags}
            />

            <div className="mt-8">
              <ArticleShare
                title={blog.title}
                url={`https://myaguaa.in/blog/${blog.slug}`}
                language={blog.language}
              />
            </div>

            <BlogCTA compact />

            <RelatedArticles
              related={related}
              navigation={navigation}
              language={blog.language}
            />

            <div className="mt-8 pt-6 border-t border-[#D4A34A]/30 no-print">
              <Link
                to="/blog"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#5E142D] hover:text-[#781D3D]"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>{isHindi ? 'सभी ब्लॉग लेखों पर वापस जाएँ' : 'Back to AGUAA Blog'}</span>
              </Link>
            </div>
          </div>

          {/* Desktop Unified Sticky Sidebar: Internal Scrollable TOC + Fixed-Visible Compact CTA */}
          <aside
            aria-label={isHindi ? 'लेख सहायक पैनल' : 'Article Sidebar'}
            className="hidden lg:flex lg:col-span-4 blog-sidebar no-print"
          >
            <TableOfContents headings={headings} language={blog.language} variant="desktop" />

            <div className="blog-sidebar-cta rounded-2xl bg-gradient-to-br from-[#35101D] to-[#5E142D] border border-[#D4A34A]/50 p-5 text-[#FFF8ED] shadow-md">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#F2D69B] mb-1">
                AGUAA Biodata Maker
              </p>
              <h3
                className="text-xl font-bold text-white leading-snug mb-1.5"
                style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif" }}
              >
                {isHindi ? 'अपना बायोडाटा बनाएं' : 'Create Your Biodata'}
              </h3>
              <p className="blog-sidebar-cta-desc text-xs sm:text-sm text-[#F8EEDF]/85 leading-relaxed mb-3.5">
                {isHindi
                  ? 'शादी का बायोडाटा डिज़ाइन करें और PDF डाउनलोड करें।'
                  : 'Design and download your marriage biodata PDF.'}
              </p>
              <div className="blog-sidebar-cta-actions">
                <Link
                  to={creationRoute(currentUser)}
                  className="inline-flex items-center justify-center w-full text-center px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4A34A] to-[#F2D69B] text-[#35101D] font-bold text-xs sm:text-sm whitespace-nowrap hover:brightness-105 transition-all"
                >
                  {isHindi ? 'बायोडाटा बनाएं' : 'Create Biodata'}
                </Link>
                <Link
                  to="/templates"
                  className="inline-flex items-center justify-center gap-1.5 w-full px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-[#F2D69B]/40 text-xs font-semibold text-[#FFF8ED] whitespace-nowrap transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-[#F2D69B] flex-shrink-0" aria-hidden="true" />
                  <span>{isHindi ? 'टेम्पलेट्स देखें' : 'View Templates'}</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </article>

      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll back to top"
          className="no-print fixed bottom-20 md:bottom-6 right-5 z-40 w-11 h-11 rounded-full bg-[#5E142D] hover:bg-[#781D3D] text-[#F2D69B] border border-[#D4A34A]/60 shadow-lg flex items-center justify-center transition-all"
        >
          <ArrowUp className="w-5 h-5" aria-hidden="true" />
        </button>
      )}
    </main>
  );
}
