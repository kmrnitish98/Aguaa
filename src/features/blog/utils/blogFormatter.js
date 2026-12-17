export const BLOG_CATEGORIES = [
  { key: 'all', label: 'All Articles', labelHi: 'सभी लेख', slug: 'all' },
  { key: 'biodata-guides', label: 'Biodata Guides', labelHi: 'बायोडाटा गाइड', slug: 'biodata-guides' },
  { key: 'matrimonial', label: 'Matrimonial', labelHi: 'वैवाहिक', slug: 'matrimonial' },
  { key: 'wedding-planning', label: 'Wedding Planning', labelHi: 'शादी की तैयारी', slug: 'wedding-planning' },
  { key: 'relationships', label: 'Relationships', labelHi: 'रिश्ते', slug: 'relationships' },
  { key: 'hindi', label: 'Hindi Articles', labelHi: 'हिंदी लेख', slug: 'hindi' },
];

export const CATEGORY_LABELS = {
  'biodata-guides': { en: 'Biodata Guides', hi: 'बायोडाटा गाइड' },
  matrimonial: { en: 'Matrimonial', hi: 'वैवाहिक' },
  'wedding-planning': { en: 'Wedding Planning', hi: 'शादी की तैयारी' },
  relationships: { en: 'Relationships', hi: 'रिश्ते' },
};

export function getCategoryLabel(categorySlug = '', language = 'en') {
  const slug = String(categorySlug || '').toLowerCase();
  const entry = CATEGORY_LABELS[slug];
  if (entry) return language === 'hi' ? entry.hi : entry.en;
  return slug
    .split('-')
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ') || 'Guides';
}

export function slugifyBlogTitle(input = '') {
  return String(input || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

export function formatBlogDate(dateInput, language = 'en') {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Extract H2/H3 headings from sanitized article HTML and ensure each has a unique `id`
 * for Table of Contents scrolling & highlight tracking.
 */
export function buildArticleToc(rawHtml = '') {
  const headings = [];
  const usedIds = new Set();

  const html = String(rawHtml || '').replace(
    /<(h2|h3)([^>]*)>([\s\S]*?)<\/\1>/gi,
    (full, tag, attrs, inner) => {
      const level = tag.toLowerCase() === 'h2' ? 2 : 3;
      const text = inner.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      if (!text) return full;

      let idBase = slugifyBlogTitle(text) || `section-${headings.length + 1}`;
      let id = idBase;
      let counter = 2;
      while (usedIds.has(id)) {
        id = `${idBase}-${counter}`;
        counter += 1;
      }
      usedIds.add(id);
      headings.push({ id, text, level });

      const cleanAttrs = String(attrs || '').replace(/\sid\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
      return `<${tag} id="${id}"${cleanAttrs}>${inner}</${tag}>`;
    }
  );

  return { html, headings };
}

/**
 * Cloudinary auto-format / width optimizer when a cover image is hosted on Cloudinary,
 * leaving local `/blog/*.webp` assets untouched.
 */
export function optimizeCoverUrl(url = '', width = 900) {
  if (!url) return '/blog/hero-wedding.webp';
  if (url.includes('res.cloudinary.com') && url.includes('/upload/') && !url.includes('/f_auto')) {
    return url.replace('/upload/', `/upload/f_auto,q_auto,w_${width},c_fill/`);
  }
  return url;
}
