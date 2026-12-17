import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Archive,
  CheckCircle2,
  Copy,
  Edit3,
  Eye,
  FilePlus2,
  FolderKanban,
  Search,
  Send,
  Star,
  Trash2,
} from 'lucide-react';
import {
  adminArchiveBlog,
  adminCreateBlogCategory,
  adminDeleteBlog,
  adminDeleteBlogCategory,
  adminDuplicateBlog,
  adminFeatureBlog,
  adminGetBlogCategories,
  adminGetBlogs,
  adminPublishBlog,
} from '@/services/blogService';
import { formatBlogDate, getCategoryLabel } from '@/features/blog/utils/blogFormatter';
import { useToast } from '@/hooks/useToast';

const TABS = [
  { key: 'all', label: 'All Articles' },
  { key: 'draft', label: 'Drafts' },
  { key: 'scheduled', label: 'Scheduled' },
  { key: 'published', label: 'Published' },
  { key: 'archived', label: 'Archived' },
  { key: 'categories', label: 'Categories' },
];

export default function AdminBlogsPage({ initialTab = 'all' }) {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || initialTab;

  const [blogs, setBlogs] = useState([]);
  const [stats, setStats] = useState({ total: 0, published: 0, draft: 0, scheduled: 0, archived: 0, featured: 0 });
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [languageFilter, setLanguageFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  // Category manager state
  const [categories, setCategories] = useState([]);
  const [catName, setCatName] = useState('');
  const [catNameHi, setCatNameHi] = useState('');
  const [catDesc, setCatDesc] = useState('');

  const loadCategories = useCallback(async () => {
    try {
      const res = await adminGetBlogCategories();
      setCategories(Array.isArray(res?.categories) ? res.categories : []);
    } catch {
      /* ignore */
    }
  }, []);

  const loadBlogs = useCallback(async (pg = 1) => {
    await Promise.resolve();
    if (activeTab === 'categories') {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await adminGetBlogs({
        page: pg,
        limit: 15,
        status: activeTab === 'all' ? 'all' : activeTab,
        category: categoryFilter,
        language: languageFilter,
        search,
      });
      setBlogs(res?.blogs || []);
      if (res?.stats) setStats(res.stats);
      if (res?.pagination) setPagination(res.pagination);
    } catch (err) {
      setError(err?.message || 'Failed to load blog articles.');
    } finally {
      setLoading(false);
    }
  }, [activeTab, categoryFilter, languageFilter, search]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) loadCategories();
    });
    return () => { active = false; };
  }, [loadCategories]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) loadBlogs(1);
    });
    return () => { active = false; };
  }, [loadBlogs]);

  const setTab = (key) => {
    setSearchParams(key === 'all' ? {} : { tab: key });
  };

  const handlePublishToggle = async (blog) => {
    const target = blog.status === 'published' ? 'draft' : 'published';
    try {
      await adminPublishBlog(blog._id, target);
      toast.success(target === 'published' ? 'Article published' : 'Article moved to drafts');
      loadBlogs(pagination.currentPage);
    } catch (err) {
      toast.error(err?.message || 'Action failed');
    }
  };

  const handleArchive = async (id) => {
    try {
      await adminArchiveBlog(id);
      toast.success('Article archived');
      loadBlogs(pagination.currentPage);
    } catch (err) {
      toast.error(err?.message || 'Archive failed');
    }
  };

  const handleFeature = async (id) => {
    try {
      await adminFeatureBlog(id);
      toast.success('Featured status updated');
      loadBlogs(pagination.currentPage);
    } catch (err) {
      toast.error(err?.message || 'Feature toggle failed');
    }
  };

  const handleDuplicate = async (id) => {
    try {
      await adminDuplicateBlog(id);
      toast.success('Duplicated as draft');
      loadBlogs(1);
    } catch (err) {
      toast.error(err?.message || 'Duplicate failed');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!confirmDelete) return;
    try {
      await adminDeleteBlog(confirmDelete._id);
      toast.success('Article deleted');
      setConfirmDelete(null);
      loadBlogs(pagination.currentPage);
    } catch (err) {
      toast.error(err?.message || 'Delete failed');
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      await adminCreateBlogCategory({ name: catName, nameHi: catNameHi, description: catDesc });
      setCatName('');
      setCatNameHi('');
      setCatDesc('');
      toast.success('Category added');
      loadCategories();
    } catch (err) {
      toast.error(err?.data?.message || err?.message || 'Could not create category');
    }
  };

  const handleDeleteCategory = async (id) => {
    try {
      await adminDeleteBlogCategory(id);
      toast.success('Category deleted');
      loadCategories();
    } catch (err) {
      toast.error(err?.message || 'Could not delete category');
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-yellow-500/75 mb-1">
            Editorial CMS
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Blog Management
          </h1>
        </div>
        <Link
          to="/admin/blogs/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4A34A] to-[#F2D69B] text-[#35101D] font-bold text-sm hover:brightness-105 shadow"
        >
          <FilePlus2 className="w-4 h-4" />
          <span>Create Article</span>
        </Link>
      </div>

      {/* Live DB Stats Strip (Zero Fabricated Metrics) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          ['Total Articles', stats.total, 'text-white'],
          ['Published', stats.published, 'text-emerald-400'],
          ['Drafts', stats.draft, 'text-amber-300'],
          ['Scheduled', stats.scheduled, 'text-sky-300'],
          ['Featured', stats.featured, 'text-yellow-400'],
        ].map(([label, val, color]) => (
          <div key={label} className="rounded-2xl bg-[#16050b] border border-yellow-900/30 p-4">
            <p className="text-xs text-amber-200/70">{label}</p>
            <p className={`text-2xl font-bold mt-1 tabular-nums ${color}`}>{val}</p>
          </div>
        ))}
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-yellow-900/25 pb-3">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors ${
              activeTab === t.key
                ? 'bg-[#5E142D] text-[#FFF8ED] border border-[#D4A34A]/60'
                : 'bg-[#16050b] text-amber-200/75 border border-yellow-900/30 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'categories' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddCategory}
            className="lg:col-span-4 rounded-2xl bg-[#16050b] border border-yellow-900/30 p-5 space-y-4 h-fit"
          >
            <div className="flex items-center gap-2 text-yellow-300 font-semibold text-sm">
              <FolderKanban className="w-4 h-4" />
              <span>Add Blog Category</span>
            </div>
            <div>
              <label className="block text-xs text-amber-200/80 mb-1">Category Name (English) *</label>
              <input
                type="text"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                required
                placeholder="e.g. Regional Customs"
                className="w-full px-3 py-2 rounded-xl bg-[#100307] border border-yellow-900/40 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-amber-200/80 mb-1">Hindi Name (Optional)</label>
              <input
                type="text"
                value={catNameHi}
                onChange={(e) => setCatNameHi(e.target.value)}
                placeholder="जैसे: क्षेत्रीय रीति-रिवाज"
                className="w-full px-3 py-2 rounded-xl bg-[#100307] border border-yellow-900/40 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-amber-200/80 mb-1">Description</label>
              <textarea
                rows={2}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#100307] border border-yellow-900/40 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-yellow-500 text-black font-bold text-sm hover:bg-yellow-400"
            >
              Create Category
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {categories.map((c) => (
              <div
                key={c._id}
                className="rounded-2xl bg-[#16050b] border border-yellow-900/30 p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white">{c.name}</span>
                    {c.nameHi && <span className="text-xs text-yellow-300">({c.nameHi})</span>}
                    <span className="text-[11px] text-gray-400">/{c.slug}</span>
                  </div>
                  {c.description && <p className="text-xs text-amber-100/70 mt-1">{c.description}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(c._id)}
                  className="p-2 rounded-lg text-red-400 hover:bg-red-950/60"
                  aria-label={`Delete ${c.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Filter Bar */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-yellow-500/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title, slug, or tag..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#16050b] border border-yellow-900/40 text-sm text-white placeholder-gray-500"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2.5 rounded-xl bg-[#16050b] border border-yellow-900/40 text-sm text-white"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              className="px-3 py-2.5 rounded-xl bg-[#16050b] border border-yellow-900/40 text-sm text-white"
            >
              <option value="all">All Languages</option>
              <option value="en">English</option>
              <option value="hi">Hindi</option>
            </select>
          </div>

          {error && (
            <div role="alert" className="p-4 rounded-xl bg-red-950/60 border border-red-700/40 text-red-200 text-sm">
              {error}
            </div>
          )}

          {loading ? (
            <div className="p-10 text-center text-sm text-yellow-300">Loading articles…</div>
          ) : blogs.length === 0 ? (
            <div className="rounded-2xl bg-[#16050b] border border-yellow-900/30 p-10 text-center space-y-3">
              <p className="text-white font-semibold">No articles found in this view.</p>
              <Link
                to="/admin/blogs/new"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-yellow-500 text-black text-xs font-bold"
              >
                <FilePlus2 className="w-4 h-4" />
                <span>Create First Article</span>
              </Link>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#16050b] border border-yellow-900/30 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[820px]">
                <thead>
                  <tr className="border-b border-yellow-900/30 text-[11px] uppercase tracking-wider text-amber-200/70">
                    <th className="p-3.5">Article</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Lang</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Date</th>
                    <th className="p-3.5 text-center">Featured</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-yellow-900/20 text-sm">
                  {blogs.map((b) => (
                    <tr key={b._id} className="hover:bg-white/[0.02]">
                      <td className="p-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={b.coverImage || '/blog/hero-wedding.webp'}
                            alt={b.imageAlt || b.title}
                            className="w-14 h-9 rounded-lg object-cover border border-yellow-900/35 flex-shrink-0"
                          />
                          <div className="min-w-0 max-w-xs">
                            <p className="font-semibold text-white truncate">{b.title}</p>
                            <p className="text-xs text-gray-400 truncate">/{b.slug} · {b.author?.name || 'AGUAA'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5 text-xs text-amber-100/85">
                        {getCategoryLabel(b.category, 'en')}
                      </td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded bg-white/10 text-xs text-white uppercase">
                          {b.language}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                            b.status === 'published'
                              ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-700/40'
                              : b.status === 'scheduled'
                                ? 'bg-sky-950/80 text-sky-300 border border-sky-700/40'
                                : b.status === 'archived'
                                  ? 'bg-gray-800 text-gray-300 border border-gray-600/40'
                                  : 'bg-amber-950/80 text-amber-300 border border-amber-700/40'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-xs text-gray-300">
                        {formatBlogDate(b.publishedAt || b.scheduledAt || b.createdAt, 'en')}
                      </td>
                      <td className="p-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleFeature(b._id)}
                          aria-label={b.isFeatured ? 'Unfeature article' : 'Feature article'}
                          className="p-1.5 rounded-lg hover:bg-white/10"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              b.isFeatured ? 'fill-yellow-400 text-yellow-400' : 'text-gray-500'
                            }`}
                          />
                        </button>
                      </td>
                      <td className="p-3.5">
                        <div className="flex items-center justify-end gap-1">
                          {b.status === 'published' && (
                            <Link
                              to={`/blog/${b.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="View Live"
                              className="p-1.5 rounded-lg text-amber-200 hover:bg-white/10"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                          )}
                          <Link
                            to={`/admin/blogs/${b._id}/edit`}
                            title="Edit"
                            className="p-1.5 rounded-lg text-yellow-300 hover:bg-white/10"
                          >
                            <Edit3 className="w-4 h-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handlePublishToggle(b)}
                            title={b.status === 'published' ? 'Unpublish to Draft' : 'Publish Now'}
                            className="p-1.5 rounded-lg text-emerald-300 hover:bg-white/10"
                          >
                            {b.status === 'published' ? <CheckCircle2 className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(b._id)}
                            title="Duplicate as Draft"
                            className="p-1.5 rounded-lg text-sky-300 hover:bg-white/10"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleArchive(b._id)}
                            title="Archive"
                            className="p-1.5 rounded-lg text-amber-300 hover:bg-white/10"
                          >
                            <Archive className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(b)}
                            title="Delete"
                            className="p-1.5 rounded-lg text-red-400 hover:bg-red-950/60"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {pagination.totalPages > 1 && (
            <div className="flex justify-center gap-2">
              {Array.from({ length: pagination.totalPages }).map((_, idx) => {
                const pg = idx + 1;
                return (
                  <button
                    key={pg}
                    type="button"
                    onClick={() => loadBlogs(pg)}
                    className={`w-9 h-9 rounded-xl text-xs font-bold ${
                      pg === pagination.currentPage
                        ? 'bg-yellow-500 text-black'
                        : 'bg-[#16050b] border border-yellow-900/40 text-amber-100'
                    }`}
                  >
                    {pg}
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Confirm Delete Modal */}
      {confirmDelete && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="max-w-sm w-full rounded-2xl bg-[#16050b] border border-red-700/40 p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Delete Article?</h3>
            <p className="text-sm text-gray-300">
              Permanently delete <strong className="text-white">{confirmDelete.title}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-xl text-xs text-gray-300 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-500"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
