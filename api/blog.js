import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getBackendUrl() {
  const raw =
    process.env.BACKEND_URL ||
    process.env.VITE_BACKEND_URL ||
    (process.env.VITE_API_URL ? process.env.VITE_API_URL.replace(/\/api\/?$/, '') : '') ||
    '';
  return raw.replace(/\/+$/, '');
}

function getBaseHtml() {
  const candidates = [
    path.join(process.cwd(), 'dist', 'index.html'),
    path.join(process.cwd(), 'frontend', 'dist', 'index.html'),
    path.join(__dirname, '..', 'dist', 'index.html'),
  ];
  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) return fs.readFileSync(p, 'utf8');
    } catch {
      /* continue */
    }
  }
  return '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8" /><title>AGUAA Blog</title></head><body><div id="root"></div></body></html>';
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function stripDangerHtml(html = '') {
  return String(html || '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
}

/**
 * Vercel Serverless SSR handler for `/blog/:slug`.
 * Fetches published article metadata + semantic content from backend API so search crawlers
 * and direct refreshes receive full SEO tags, JSON-LD, 301 canonical redirects, or genuine 404 status.
 */
export default async function handler(req, res) {
  try {
    const slug = req.query?.slug || new URL(req.url || '/', 'http://localhost').searchParams.get('slug') || '';
    const cleanSlug = String(slug).trim().toLowerCase();
    const baseHtml = getBaseHtml();

    if (!cleanSlug || !/^[a-z0-9-]+$/.test(cleanSlug)) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.status(404).send(baseHtml);
    }

    const BACKEND_URL = getBackendUrl();
    if (!BACKEND_URL) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.status(200).send(baseHtml);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    let apiRes;
    try {
      apiRes = await fetch(`${BACKEND_URL}/api/blogs/${encodeURIComponent(cleanSlug)}`, {
        signal: controller.signal,
        redirect: 'manual',
      });
    } finally {
      clearTimeout(timer);
    }

    const payload = await apiRes.json().catch(() => ({}));

    if (apiRes.status === 301 && payload?.redirectTo) {
      res.setHeader('Location', `/blog/${encodeURIComponent(payload.redirectTo)}`);
      res.setHeader('Cache-Control', 's-maxage=3600');
      return res.status(301).end();
    }

    if (apiRes.status === 404 || !payload?.blog) {
      const notFoundHtml = baseHtml
        .replace(/<title>[\s\S]*?<\/title>/i, '<title>Article Not Found | AGUAA Blog</title>')
        .replace(
          /<meta name="robots"[^>]*>/i,
          '<meta name="robots" content="noindex, nofollow" />'
        )
        .replace(
          '<div id="root"></div>',
          '<div id="root"><main style="padding:80px 20px;text-align:center;"><h1>Article Not Found (404)</h1><p>The requested article could not be found.</p><a href="/blog">Back to AGUAA Blog</a></main></div>'
        );
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.status(404).send(notFoundHtml);
    }

    const blog = payload.blog;
    const title = escapeHtml(blog.metaTitle || `${blog.title} | AGUAA Blog`);
    const desc = escapeHtml(blog.metaDescription || blog.excerpt);
    const canonical = escapeHtml(blog.canonicalUrl || `https://myaguaa.in/blog/${blog.slug}`);
    const ogImgRaw = blog.ogImage || blog.coverImage || '/og-banner.jpg';
    const ogImage = escapeHtml(ogImgRaw.startsWith('http') ? ogImgRaw : `https://myaguaa.in${ogImgRaw}`);
    const langCode = blog.language === 'hi' ? 'hi-IN' : 'en-IN';

    const schemas = [
      {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: blog.title,
        description: blog.metaDescription || blog.excerpt,
        image: ogImage,
        inLanguage: langCode,
        datePublished: blog.publishedAt || blog.createdAt,
        dateModified: blog.updatedAt || blog.publishedAt || blog.createdAt,
        mainEntityOfPage: { '@type': 'WebPage', '@id': `https://myaguaa.in/blog/${blog.slug}` },
        author: { '@type': 'Organization', name: blog.author?.name || 'AGUAA Editorial Team' },
        publisher: {
          '@type': 'Organization',
          name: 'Aguaa',
          logo: { '@type': 'ImageObject', url: 'https://myaguaa.in/logo.webp' },
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://myaguaa.in/' },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://myaguaa.in/blog' },
          { '@type': 'ListItem', position: 3, name: blog.title, item: `https://myaguaa.in/blog/${blog.slug}` },
        ],
      },
    ];

    if (Array.isArray(blog.faqItems) && blog.faqItems.length > 0) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: blog.faqItems.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      });
    }

    const headInjection = `
  <title>${title}</title>
  <meta name="description" content="${desc}" />
  <link rel="canonical" href="${canonical}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${desc}" />
  <meta property="og:type" content="article" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${ogImage}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${desc}" />
  <meta name="twitter:image" content="${ogImage}" />
  ${schemas.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n  ')}`;

    const ssrArticleBody = `
  <main style="max-width:800px;margin:0 auto;padding:96px 20px 64px;font-family:sans-serif;color:#321923;">
    <nav aria-label="Breadcrumb"><a href="/">Home</a> &gt; <a href="/blog">Blog</a> &gt; <span>${escapeHtml(blog.title)}</span></nav>
    <article lang="${escapeHtml(blog.language || 'en')}">
      <h1>${escapeHtml(blog.title)}</h1>
      <p>${escapeHtml(blog.excerpt)}</p>
      <img src="${ogImage}" alt="${escapeHtml(blog.imageAlt || blog.title)}" style="max-width:100%;height:auto;" />
      <div>${stripDangerHtml(blog.content)}</div>
    </article>
  </main>`;

    let html = baseHtml
      .replace(/<title>[\s\S]*?<\/title>/i, '')
      .replace(/<meta name="description"[^>]*>/i, '')
      .replace(/<link rel="canonical"[^>]*>/i, '')
      .replace(/<\/head>/i, `${headInjection}\n</head>`)
      .replace('<div id="root"></div>', `<div id="root">${ssrArticleBody}</div>`);

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=3600');
    return res.status(200).send(html);
  } catch (err) {
    console.error('[Blog SSR] Error:', err.message);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(getBaseHtml());
  }
}
