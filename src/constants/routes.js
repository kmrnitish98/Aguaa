/**
 * routes.js — Single source of truth for all application route paths.
 */

export const ROUTES = {
  // ── Public ─────────────────────────────────────────────────────
  HOME:             '/',
  TEMPLATES:        '/templates',
  GALLERY:          '/gallery',
  BLOG:             '/blog',
  BLOG_DETAIL:      (slug) => `/blog/${slug}`,
  ABOUT:            '/about',
  PRICING:          '/pricing',
  PRIVACY:          '/privacy',
  TERMS:            '/terms',
  REFUND:           '/refund',
  CONTACT:          '/contact',
  EXPLORE:          '/explore',

  // ── SEO Landing Pages ──────────────────────────────────────────
  HINDI_BIODATA:    '/hindi-biodata-maker',
  MUSLIM_BIODATA:   '/muslim-marriage-biodata',
  BIODATA_FORMAT:   '/biodata-format-for-marriage',
  BIODATA_PDF:      '/biodata-pdf-download',
  BIHAR_UP_BIODATA: '/bihar-up-shaadi-biodata',

  // ── Auth ───────────────────────────────────────────────────────
  LOGIN:            '/login',
  SIGNUP:           '/signup',
  FORGOT_PASSWORD:  '/forgot-password',
  RESET_PASSWORD:   '/reset-password',
  VERIFY_EMAIL:     '/verify-email',

  // ── Protected ─────────────────────────────────────────────────
  DASHBOARD:        '/dashboard',
  CREATE:           '/create',
  ADMIN_BLOGS:      '/admin/blogs',
  ADMIN_BLOG_NEW:   '/admin/blogs/new',
  ADMIN_BLOG_CATEGORIES: '/admin/blogs/categories',
  ADMIN_BLOG_EDIT:  (id) => `/admin/blogs/${id}/edit`,
  ADMIN_REVIEWS:    '/admin/reviews',

  // ── Dynamic (functions & bases) ────────────────────────────────
  PROFILE_BASE:     '/profile',
  EDIT_BASE:        '/edit',
  PREVIEW_BASE:     '/preview',
  PROFILE:  (id) => `/profile/${id}`,
  EDIT:     (id) => `/edit/${id}`,
  PREVIEW:  (biodataId, templateId) =>
    templateId ? `/preview/${biodataId}/${encodeURIComponent(templateId)}` : `/preview/${biodataId}`,

  // ── Error pages ────────────────────────────────────────────────
  NOT_FOUND:        '*',
  SERVER_ERROR:     '/500',
};

export const STATIC_SEO_ROUTES = [
  ROUTES.HINDI_BIODATA,
  ROUTES.MUSLIM_BIODATA,
  ROUTES.BIODATA_FORMAT,
  ROUTES.BIODATA_PDF,
  ROUTES.BIHAR_UP_BIODATA,
];

export default ROUTES;
