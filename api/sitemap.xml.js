// Vercel Serverless Function — generates XML sitemap including public profile URLs.
//
// BACKEND_URL must be set in Vercel environment variables dashboard.
// This is a SERVER-SIDE runtime variable — NOT the Vite VITE_API_URL build-time variable.

export default async function handler(req, res) {
  try {
    const rawBackend =
      process.env.BACKEND_URL ||
      process.env.VITE_BACKEND_URL ||
      (process.env.VITE_API_URL ? process.env.VITE_API_URL.replace(/\/api\/?$/, '') : '') ||
      '';
    const BACKEND_URL = rawBackend.replace(/\/+$/, '');

    let profileUrls = [];
    let blogUrls = [];
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

    // Fetch public profile IDs from the backend if BACKEND_URL is configured.
    // The /api/biodata/public endpoint returns { biodatas: [...], pagination: {...} }
    // We extract only valid public profiles to build profile URLs.
    if (BACKEND_URL) {
      try {
        const response = await fetch(`${BACKEND_URL}/api/biodata/public?limit=50&page=1`, {
          signal: AbortSignal.timeout(5000), // 5s timeout — don't block sitemap for slow API
        });

        if (response.ok) {
          const json = await response.json();
          let list = Array.isArray(json) ? json : (json?.biodatas || []);

          const totalPages = json?.pagination?.totalPages || 1;
          if (totalPages > 1) {
            try {
              const pagePromises = [];
              for (let p = 2; p <= Math.min(totalPages, 10); p++) {
                pagePromises.push(
                  fetch(`${BACKEND_URL}/api/biodata/public?limit=50&page=${p}`, {
                    signal: AbortSignal.timeout(4000),
                  })
                    .then((r) => (r.ok ? r.json() : null))
                    .then((d) => (Array.isArray(d) ? d : (d?.biodatas || [])))
                    .catch(() => [])
                );
              }
              const extraPages = await Promise.all(pagePromises);
              extraPages.forEach((pageItems) => {
                if (Array.isArray(pageItems) && pageItems.length > 0) {
                  list = list.concat(pageItems);
                }
              });
            } catch (pageErr) {
              console.warn('[Sitemap] Could not fetch additional pages:', pageErr.message);
            }
          }

          // Robust age calculation supporting Indian and standard formats
          const calculateAge = (dob) => {
            if (!dob) return null;
            let birthDate = null;
            if (typeof dob === 'string') {
              const trimmed = dob.trim();
              const dmyMatch = trimmed.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/);
              if (dmyMatch) {
                const day = parseInt(dmyMatch[1], 10);
                const month = parseInt(dmyMatch[2], 10) - 1;
                const year = parseInt(dmyMatch[3], 10);
                birthDate = new Date(year, month, day);
              } else {
                birthDate = new Date(trimmed);
              }
            } else {
              birthDate = new Date(dob);
            }
            if (!birthDate || isNaN(birthDate.getTime())) return null;
            const now = new Date();
            let age = now.getFullYear() - birthDate.getFullYear();
            const m = now.getMonth() - birthDate.getMonth();
            if (m < 0 || (m === 0 && now.getDate() < birthDate.getDate())) age--;
            return age >= 18 && age <= 120 ? age : null;
          };

          const getSlug = (b) => {
            const fullId = (b._id || '').toString();
            const shortId = (b.shortId || (fullId.length >= 8 ? fullId.substring(0, 8) : fullId)).toLowerCase();
            const rawName = b.personalInfo?.fullName || 'profile';
            const nameSlug = rawName
              .toLowerCase()
              .normalize('NFD')
              .replace(/[\u0300-\u036f]/g, '')
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-+|-+$/g, '') || 'profile';
            const age = calculateAge(b.personalInfo?.dob);
            return age ? `${nameSlug}-${age}-${shortId}` : `${nameSlug}-${shortId}`;
          };

          profileUrls = list
            .filter((b) => b && b._id && b.isPublic !== false)
            .map((b) => {
              const lastmod = b.updatedAt
                ? new Date(b.updatedAt).toISOString().split('T')[0]
                : today;
              const slug = getSlug(b);
              return `
  <url>
    <loc>https://myaguaa.in/profile/${slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`;
            });
        }
      } catch (fetchErr) {
        console.warn('[Sitemap] Could not fetch profile IDs from backend:', fetchErr.message);
      }

      // Fetch published blog articles dynamically so drafts/archived posts are excluded automatically
      try {
        const blogRes = await fetch(`${BACKEND_URL}/api/blogs?limit=50&page=1`, {
          signal: AbortSignal.timeout(4000),
        });
        if (blogRes.ok) {
          const blogJson = await blogRes.json();
          let allBlogs = Array.isArray(blogJson?.blogs) ? blogJson.blogs : [];
          const totalBlogPages = blogJson?.pagination?.totalPages || 1;
          if (totalBlogPages > 1) {
            const extra = await Promise.all(
              Array.from({ length: Math.min(totalBlogPages - 1, 10) }).map((_, i) =>
                fetch(`${BACKEND_URL}/api/blogs?limit=50&page=${i + 2}`, {
                  signal: AbortSignal.timeout(3500),
                })
                  .then((r) => (r.ok ? r.json() : null))
                  .then((d) => (Array.isArray(d?.blogs) ? d.blogs : []))
                  .catch(() => [])
              )
            );
            extra.forEach((arr) => {
              if (arr.length) allBlogs = allBlogs.concat(arr);
            });
          }

          blogUrls = allBlogs
            .filter((b) => b && b.slug)
            .map((b) => {
              const lastmod = (b.updatedAt || b.publishedAt)
                ? new Date(b.updatedAt || b.publishedAt).toISOString().split('T')[0]
                : today;
              return `
  <url>
    <loc>https://myaguaa.in/blog/${encodeURIComponent(b.slug)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
            });
        }
      } catch (blogErr) {
        console.warn('[Sitemap] Could not fetch blog URLs from backend:', blogErr.message);
      }
    } else {
      console.warn('[Sitemap] BACKEND_URL is not set — profile URLs will be omitted from sitemap');
    }

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">

  <!-- Core Pages -->
  <url>
    <loc>https://myaguaa.in/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
    <xhtml:link rel="alternate" hreflang="en-IN" href="https://myaguaa.in/" />
    <xhtml:link rel="alternate" hreflang="hi-IN" href="https://myaguaa.in/hindi-biodata-maker" />
    <xhtml:link rel="alternate" hreflang="x-default" href="https://myaguaa.in/" />
  </url>
  <url>
    <loc>https://myaguaa.in/hindi-biodata-maker</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.95</priority>
    <xhtml:link rel="alternate" hreflang="hi-IN" href="https://myaguaa.in/hindi-biodata-maker" />
    <xhtml:link rel="alternate" hreflang="en-IN" href="https://myaguaa.in/" />
  </url>
  <url>
    <loc>https://myaguaa.in/biodata-format-for-marriage</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.95</priority>
  </url>
  <url>
    <loc>https://myaguaa.in/biodata-pdf-download</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.95</priority>
  </url>
  <url>
    <loc>https://myaguaa.in/muslim-marriage-biodata</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.90</priority>
  </url>
  <url>
    <loc>https://myaguaa.in/bihar-up-shaadi-biodata</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.90</priority>
  </url>
  <url>
    <loc>https://myaguaa.in/explore</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.90</priority>
  </url>
  <url>
    <loc>https://myaguaa.in/templates</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.90</priority>
  </url>
  <url>
    <loc>https://myaguaa.in/blog</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
  </url>
  <url>
    <loc>https://myaguaa.in/gallery</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
  </url>
  <url>
    <loc>https://myaguaa.in/pricing</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.80</priority>
  </url>
  <url>
    <loc>https://myaguaa.in/about</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.80</priority>
  </url>
  <url>
    <loc>https://myaguaa.in/contact</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.70</priority>
  </url>
  <url>
    <loc>https://myaguaa.in/privacy</loc>
    <lastmod>${today}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.40</priority>
  </url>
  <url>
    <loc>https://myaguaa.in/terms</loc>
    <lastmod>${today}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.40</priority>
  </url>
  <url>
    <loc>https://myaguaa.in/refund</loc>
    <lastmod>${today}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.30</priority>
  </url>

  <!-- Dynamic published blog articles -->
${blogUrls.join('')}

  <!-- Dynamic public profile pages -->
${profileUrls.join('')}

</urlset>`;

    res.setHeader('Content-Type', 'text/xml; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=86400');
    return res.status(200).send(sitemap.trim());

  } catch (error) {
    console.error('[Sitemap] Unexpected error:', error.message);
    return res.status(500).send('Internal Server Error');
  }
}