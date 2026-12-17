import React, { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, X } from 'lucide-react';
import {
  adminCreateBlog,
  adminUpdateBlog,
  adminGetBlogs,
  adminGetBlogCategories,
} from '@/services/blogService';
import { slugifyBlogTitle } from '@/features/blog/utils/blogFormatter';
import BlogImageUploader from './BlogImageUploader';
import BlogSeoSettings from './BlogSeoSettings';
import BlogPublishPanel from './BlogPublishPanel';
import '@/features/blog/styles/blog.css';

// Lazy-load the rich-text editor chunk only inside the admin editor page
const BlogEditor = lazy(() => import('./BlogEditor'));

const DRAFT_KEY = 'aguaa_admin_blog_draft';

const INITIAL_STATE = {
  title: '',
  slug: '',
  excerpt: '',
  content: '<p></p>',
  category: 'biodata-guides',
  tags: [],
  language: 'en',
  coverImage: '',
  coverImagePublicId: '',
  imageAlt: '',
  authorName: 'AGUAA Editorial Team',
  authorRole: 'Matrimonial & Family Guides',
  status: 'draft',
  isFeatured: false,
  scheduledAt: '',
  metaTitle: '',
  metaDescription: '',
  canonicalUrl: '',
  ogImage: '',
  faqItems: [],
  relatedPosts: [],
};

function toDateTimeLocal(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function BlogArticleForm({ mode = 'create', initialBlog = null }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(() => {
    if (mode === 'edit' && initialBlog) {
      return {
        title: initialBlog.title || '',
        slug: initialBlog.slug || '',
        excerpt: initialBlog.excerpt || '',
        content: initialBlog.content || '<p></p>',
        category: initialBlog.category || 'biodata-guides',
        tags: initialBlog.tags || [],
        language: initialBlog.language || 'en',
        coverImage: initialBlog.coverImage || '',
        coverImagePublicId: initialBlog.coverImagePublicId || '',
        imageAlt: initialBlog.imageAlt || '',
        authorName: initialBlog.author?.name || 'AGUAA Editorial Team',
        authorRole: initialBlog.author?.role || 'Matrimonial & Family Guides',
        status: initialBlog.status || 'draft',
        isFeatured: Boolean(initialBlog.isFeatured),
        scheduledAt: toDateTimeLocal(initialBlog.scheduledAt),
        metaTitle: initialBlog.metaTitle || '',
        metaDescription: initialBlog.metaDescription || '',
        canonicalUrl: initialBlog.canonicalUrl || '',
        ogImage: initialBlog.ogImage || '',
        faqItems: initialBlog.faqItems || [],
        relatedPosts: (initialBlog.relatedPosts || []).map((p) => (typeof p === 'string' ? p : p._id)),
      };
    }
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.title) return { ...INITIAL_STATE, ...parsed };
      }
    } catch {
      /* ignore */
    }
    return INITIAL_STATE;
  });

  const [slugTouched, setSlugTouched] = useState(Boolean(mode === 'edit' && initialBlog?.slug));
  const [categories, setCategories] = useState([]);
  const [availableBlogs, setAvailableBlogs] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [draftNotice, setDraftNotice] = useState('');
  const [dirty, setDirty] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    Promise.all([
      adminGetBlogCategories().catch(() => ({ categories: [] })),
      adminGetBlogs({ limit: 50 }).catch(() => ({ blogs: [] })),
    ]).then(([catRes, blogsRes]) => {
      setCategories(Array.isArray(catRes?.categories) ? catRes.categories : []);
      const others = (blogsRes?.blogs || []).filter((b) => b._id !== initialBlog?._id);
      setAvailableBlogs(others);
    });
  }, [initialBlog?._id]);

  // Auto-save create draft in localStorage when meaningful changes exist
  useEffect(() => {
    if (mode !== 'create' || !dirty) return undefined;
    const t = setTimeout(() => {
      if (!form.title.trim() && !form.excerpt.trim()) return;
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
        setDraftNotice('Local draft saved');
        setTimeout(() => setDraftNotice(''), 2000);
      } catch {
        /* ignore quota error */
      }
    }, 900);
    return () => clearTimeout(t);
  }, [form, mode, dirty]);

  // Unsaved changes browser warning
  useEffect(() => {
    if (!dirty) return undefined;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const updateField = (key, value) => {
    setDirty(true);
    setError('');
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'title' && !slugTouched) {
        next.slug = slugifyBlogTitle(value);
      }
      return next;
    });
  };

  const handleSlugChange = (val) => {
    setSlugTouched(true);
    updateField('slug', slugifyBlogTitle(val));
  };

  const submitWithStatus = async (overrideStatus) => {
    const finalStatus = overrideStatus || form.status;
    if (!form.title.trim()) {
      setError('Please enter an article title.');
      return;
    }
    if (!form.excerpt.trim() || form.excerpt.trim().length < 10) {
      setError('Please enter a short description (at least 10 characters).');
      return;
    }
    if (!form.content || form.content.replace(/<[^>]+>/g, '').trim().length < 15) {
      setError('Please write article content before saving.');
      return;
    }
    if (finalStatus === 'scheduled' && !form.scheduledAt) {
      setError('Please pick a date and time for scheduled publication.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim() || slugifyBlogTitle(form.title),
        excerpt: form.excerpt.trim(),
        content: form.content,
        category: form.category,
        tags: form.tags,
        language: form.language,
        coverImage: form.coverImage.trim(),
        coverImagePublicId: form.coverImagePublicId,
        imageAlt: form.imageAlt.trim() || form.title.trim(),
        author: {
          name: form.authorName.trim() || 'AGUAA Editorial Team',
          role: form.authorRole.trim() || 'Matrimonial & Family Guides',
        },
        status: finalStatus,
        isFeatured: form.isFeatured,
        scheduledAt: finalStatus === 'scheduled' ? new Date(form.scheduledAt).toISOString() : null,
        metaTitle: form.metaTitle.trim(),
        metaDescription: form.metaDescription.trim(),
        canonicalUrl: form.canonicalUrl.trim(),
        ogImage: form.ogImage.trim(),
        faqItems: form.faqItems.filter((f) => f.question.trim() && f.answer.trim()),
        relatedPosts: form.relatedPosts,
      };

      if (mode === 'edit' && initialBlog?._id) {
        await adminUpdateBlog(initialBlog._id, payload);
      } else {
        await adminCreateBlog(payload);
        localStorage.removeItem(DRAFT_KEY);
      }
      setDirty(false);
      navigate('/admin/blogs');
    } catch (err) {
      setError(err?.data?.message || err?.message || 'Failed to save article.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <Link
            to="/admin/blogs"
            className="inline-flex items-center gap-1.5 text-xs text-yellow-400 hover:text-yellow-300 mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Articles</span>
          </Link>
          <h1
            className="text-2xl sm:text-3xl font-bold text-white"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            {mode === 'edit' ? 'Edit Blog Article' : 'Create New Article'}
          </h1>
        </div>

        {draftNotice && (
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300 bg-emerald-950/50 border border-emerald-700/40 px-3 py-1.5 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {draftNotice}
          </span>
        )}
      </div>

      {error && (
        <div role="alert" className="mb-5 p-4 rounded-2xl bg-red-950/60 border border-red-700/50 text-red-200 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Main Editorial Column */}
        <div className="xl:col-span-8 space-y-5">
          <div className="rounded-2xl bg-[#16050b] border border-yellow-900/30 p-4 sm:p-6 space-y-4">
            <div>
              <label className="block text-xs text-amber-200/80 mb-1.5">Article Title *</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="e.g. Marriage Biodata Format for Boys: A Practical Guide with Examples"
                className="w-full px-4 py-3 rounded-xl bg-[#100307] border border-yellow-900/45 text-white text-base sm:text-lg font-semibold placeholder-gray-500 focus:outline-none focus:border-yellow-500/70"
              />
            </div>

            <div>
              <label className="block text-xs text-amber-200/80 mb-1.5">URL Slug *</label>
              <div className="flex items-center rounded-xl bg-[#100307] border border-yellow-900/45 overflow-hidden">
                <span className="px-3 py-2.5 text-xs text-gray-400 bg-white/5 border-r border-yellow-900/30">
                  /blog/
                </span>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  placeholder="marriage-biodata-format-for-boys"
                  className="flex-1 px-3 py-2.5 bg-transparent text-sm text-yellow-300 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-amber-200/80 mb-1.5">Short Description (Excerpt) *</label>
              <textarea
                rows={3}
                value={form.excerpt}
                onChange={(e) => updateField('excerpt', e.target.value)}
                placeholder="Concise 1-2 sentence overview shown on cards and in article header"
                className="w-full px-4 py-3 rounded-xl bg-[#100307] border border-yellow-900/45 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500/70"
              />
            </div>
          </div>

          <Suspense
            fallback={
              <div className="rounded-2xl bg-[#16050b] border border-yellow-900/30 p-8 text-center text-sm text-yellow-300">
                Loading article editor…
              </div>
            }
          >
            <BlogEditor
              value={form.content}
              onChange={(html) => updateField('content', html)}
              language={form.language}
            />
          </Suspense>

          <BlogImageUploader
            coverImage={form.coverImage}
            imageAlt={form.imageAlt}
            onChangeImage={(url, pubId) => {
              setDirty(true);
              setForm((p) => ({ ...p, coverImage: url, coverImagePublicId: pubId || p.coverImagePublicId }));
            }}
            onChangeAlt={(alt) => updateField('imageAlt', alt)}
          />

          <BlogSeoSettings
            title={form.title}
            slug={form.slug}
            excerpt={form.excerpt}
            metaTitle={form.metaTitle}
            metaDescription={form.metaDescription}
            canonicalUrl={form.canonicalUrl}
            ogImage={form.ogImage}
            onChangeField={updateField}
          />
        </div>

        {/* Right Publishing Sidebar */}
        <div className="xl:col-span-4">
          <BlogPublishPanel
            mode={mode}
            status={form.status}
            scheduledAt={form.scheduledAt}
            isFeatured={form.isFeatured}
            category={form.category}
            language={form.language}
            tags={form.tags}
            authorName={form.authorName}
            authorRole={form.authorRole}
            faqItems={form.faqItems}
            relatedPosts={form.relatedPosts}
            availableBlogs={availableBlogs}
            categories={categories}
            saving={saving}
            onChangeField={updateField}
            onSaveDraft={() => submitWithStatus('draft')}
            onPublish={() =>
              submitWithStatus(form.status === 'scheduled' ? 'scheduled' : 'published')
            }
            onPreview={() => setPreviewOpen(true)}
          />
        </div>
      </div>

      {/* Live Preview Modal */}
      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Article Preview"
          className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-sm overflow-y-auto p-4 sm:p-8"
        >
          <div className="max-w-4xl mx-auto rounded-3xl bg-[#FFF8ED] text-[#321923] border border-[#D4A34A] overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 bg-[#35101D] text-[#FFF8ED]">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#F2D69B]">
                Editorial Article Preview ({form.status})
              </span>
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setPreviewOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 sm:p-10 space-y-5">
              <h2
                className="text-3xl sm:text-4xl font-bold text-[#35101D]"
                style={{ fontFamily: "'Cormorant Garamond', 'Noto Sans Devanagari', Georgia, serif" }}
              >
                {form.title || 'Untitled Article'}
              </h2>
              {form.excerpt && <p className="text-base text-[#573542]">{form.excerpt}</p>}
              {form.coverImage && (
                <img
                  src={form.coverImage}
                  alt={form.imageAlt || form.title}
                  className="w-full aspect-[16/9] object-cover rounded-2xl border border-[#D4A34A]/40"
                />
              )}
              <div
                lang={form.language}
                className="aguaa-prose pt-2"
                dangerouslySetInnerHTML={{ __html: form.content }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
