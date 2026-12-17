# AGUAA Blog Editorial Platform & Owner Guide

This guide explains how the website owner and administrators manage AGUAA Blog articles directly from the Admin Control Panel without editing code, along with how the public `/blog` platform, SEO metadata, SSR, and sitemap work.

---

## 1. Admin Access & Navigation

Sign in with an administrator account (`role: 'admin'`) at `/login`, then open **Blog Management** (`/admin/blogs`) from the Admin Panel sidebar:

- **All Articles** (`/admin/blogs`): View database-driven stats (`Total Articles`, `Published`, `Drafts`, `Scheduled`, `Featured`), filter by category/language, search by title/slug/tag, and manage every post.
- **Create Article** (`/admin/blogs/new`): Open the article editor.
- **Categories** (`/admin/blogs/categories`): Create bilingual (`en` / `hi`) blog categories or delete unused custom categories.
- **Drafts / Scheduled / Published / Archived**: One-click status filters in the sidebar and tabs.

---

## 2. How to Create and Publish an Article (No Coding Required)

### Step A — Title, URL Slug & Short Description
1. Click **Create Article** (`/admin/blogs/new`).
2. Enter the **Article Title** (English or Hindi).
3. An SEO-friendly URL slug (`/blog/...`) is generated automatically for English titles and remains freely editable at any time. For Hindi-only titles, enter a clear Romanized English slug (for example: `about-myself-for-marriage-biodata-hindi`).
   > **Automatic Canonical Redirects:** If you change the slug of an existing published article, AGUAA stores the previous slug in `previousSlugs` and automatically returns HTTP **301** redirects to the new canonical URL.
4. Write a concise 1–2 sentence **Short Description (Excerpt)** that appears on article cards and the article header.

### Step B — Writing Rich-Text & Hindi Content
Use the editorial toolbar in **Article Content**:
- **Text formatting**: Bold (`B`), Italic (`I`), `H2`, `H3`, Paragraph (`¶`), Remove Formatting (`Tx`), Undo/Redo.
- **Structure**: Bullet lists, Numbered lists, Blockquotes, and 3-column HTML Tables (including bilingual biodata tables).
- **Links**: Add **Internal Links** (e.g., `/create`, `/templates`, `/hindi-biodata-maker`) or **External Links** (`rel="noopener noreferrer"`).
- **Inline Images**: Upload an image or paste an image URL along with descriptive alt text and optional caption.
- **HTML Source Mode**: Toggle **HTML Source** when pasting formatted editorial markup.
- **Hindi Support**: Type directly in Hindi (Devanagari) in the title, excerpt, editor, FAQs, and SEO fields, and set **Article Language** to **Hindi (`hi`)** so Hindi typography, localized reading time (`मिनट पढ़ें`), and Hindi labels render cleanly.
- Live **Word Count** and **Estimated Reading Time** appear in the bottom bar of the editor.
- An isolated local draft backup (`localStorage`) is auto-saved per form session (excluding image files/credentials) with an unsaved-changes guard before closing.

### Step C — Upload Cover Image & Alt Text
Under **Featured Cover Image**:
1. Click **Upload Cover Photo** to upload a JPG, PNG, or WebP image (maximum 5 MB) directly to Cloudinary, **or** paste an existing local asset path (e.g. `/blog/cover-boys-biodata.webp`) or HTTPS image URL.
2. Fill **Image Alt Text (Accessibility & SEO)** describing the scene clearly.

### Step D — Configure Category, Author, Tags, FAQs & Related Articles
In the right publishing panel:
- Choose a **Category** (`Biodata Guides`, `Matrimonial`, `Wedding Planning`, `Relationships`, etc.).
- Set **Article Language** (`English (en)` or `Hindi (hi)`).
- Customize **Author Name** and **Author Role / Desk** if desired.
- Add comma/Enter-separated **Tags** and optional visible **Article FAQs** (visible FAQs also power valid `FAQPage` JSON-LD structured data automatically).
- Optionally select manual **Related Articles**; if left unchecked, related articles matching category/tags/language are chosen automatically.

### Step E — Configure SEO Metadata & Snippet Preview
In **SEO Metadata & Search Snippet Preview**:
- Customize **Meta Title** (~50–60 chars recommended) and **Meta Description** (~140–160 chars recommended).
- Set optional custom **Canonical URL** or **OG Image URL** (defaults to canonical `https://myaguaa.in/blog/<slug>` and the cover image).
- Review the **Illustrative Search Result Snippet Preview** to check title, slug, and summary length. *(Actual search engine rendering may vary.)*

### Step F — Save Draft, Preview, Feature, Schedule, Publish or Archive
- **Save Draft**: Saves privately with status `draft`. Drafts never appear in public `/blog`, public APIs, RSS/sitemaps, or SSR URLs (`/blog/:slug` returns `404`).
- **Preview**: Opens a full-screen editorial preview modal inside the Admin Panel before publishing.
- **Publish Article** / **Update Article**: Publishes immediately (`status: 'published'`, stamps `publishedAt`) and adds the article to `/blog` and `/sitemap.xml`.
- **Schedule Publication**: Change Status to **Scheduled**, pick your local **Scheduled Publish Date & Time**, and click **Schedule Article**. Once the scheduled timestamp arrives, the server transitions the article cleanly to `published` without manual intervention.
- **Set as Featured Hero Article**: Highlight one article at the top of `/blog`. Selecting a new featured article automatically unfeatures the previous one, and featured articles are excluded from duplication on Page 1 of the Latest Articles grid.
- **Edit / Duplicate / Archive / Delete** (from `/admin/blogs`):
  - **Duplicate as Draft**: Clones an existing article into a fresh `draft` with a unique `-copy` slug.
  - **Archive**: Removes the article safely from public listings and sitemaps without deleting database history.

---

## 3. Architecture & SEO Notes

- **Frontend Public Features** (`frontend/src/features/blog/`):
  - `BlogPage.jsx`: Hero + bilingual debounced search, URL-synced category & Hindi filters (preserving Browser Back/Forward history), Featured section, 9-per-page server pagination, Conversion CTAs.
  - `BlogDetailPage.jsx`: Reading progress bar, semantic H1/H2/H3 outline, sticky/collapsible Table of Contents, print styling, WhatsApp + Copy Link + Web Share API, previous/next navigation, related cards, `BlogPosting`, `BreadcrumbList`, and `FAQPage` JSON-LD.
- **Vercel SSR & Dynamic Sitemap**:
  - `frontend/vercel.json` rewrites `/blog/:slug` requests to `frontend/api/blog.js`, returning pre-populated `<title>`, Open Graph/Twitter meta tags, JSON-LD, article semantic HTML, 301 canonical redirects for `previousSlugs`, and genuine `404` status for missing/draft slugs.
  - `frontend/api/sitemap.xml.js` dynamically fetches published blogs from `${BACKEND_URL}/api/blogs` and includes `/blog` + all published `/blog/:slug` entries while excluding drafts/archived/scheduled items.
- **Static Editorial Assets** (`frontend/public/blog/`):
  - Optimized 16:9 WebP images (`hero-wedding.webp` and 9 distinct article cover images).

---

## 4. Seeding Starter Articles Locally

Starter articles live in `backend/src/seeds/starterBlogs.js` and are inserted idempotently into a **local development/test database**:

```bash
cd backend
npm run seed:blogs
```

> **Production Safety:** `backend/scripts/seed_blogs.js` refuses to execute when `NODE_ENV=production` unless `ALLOW_PRODUCTION_SEED=true` is explicitly set.
