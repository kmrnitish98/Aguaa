import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  RotateCcw,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import {
  adminApproveReview,
  adminDeleteReview,
  adminGetReviews,
  adminRejectReview,
  adminRestoreReview,
  adminToggleReviewFeature,
  adminToggleReviewVisibility,
} from '@/services/reviewService';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { useDebounce } from '@/hooks/useDebounce';

const STATUS_TABS = [
  { key: 'all', label: 'All Reviews' },
  { key: 'pending', label: 'Pending Reviews' },
  { key: 'approved', label: 'Approved Reviews' },
  { key: 'rejected', label: 'Rejected Reviews' },
  { key: 'featured', label: 'Featured Reviews' },
  { key: 'hidden', label: 'Hidden' },
];

const BADGE_CLASSES = {
  pending: 'bg-amber-950/80 text-amber-300 border border-amber-700/45',
  approved: 'bg-emerald-950/80 text-emerald-300 border border-emerald-700/45',
  rejected: 'bg-red-950/80 text-red-300 border border-red-700/45',
};

function getInitials(name = '') {
  return (
    String(name || '')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => Array.from(w)[0])
      .join('')
      .toUpperCase() || 'U'
  );
}

function formatShortDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function AdminReviewsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const activeStatus = searchParams.get('status') || 'all';
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 280);
  const [ratingFilter, setRatingFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');
  const [page, setPage] = useState(1);

  const [reviews, setReviews] = useState([]);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalReviews: 0, limit: 10 });
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    featured: 0,
    hidden: 0,
    averageRating: null,
    ratedCount: 0,
    samplesRetired: false,
  });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [legacyBackend, setLegacyBackend] = useState(false);

  const [viewReview, setViewReview] = useState(null);
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [deleteModal, setDeleteModal] = useState(null);

  const notifyLiveSync = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.reviews.all });
    window.dispatchEvent(new Event('aguaa:reviews-changed'));
  }, [queryClient]);

  const loadReviews = useCallback(
    async (pg = page) => {
      setLoading(true);
      setError('');
      try {
        const res = await adminGetReviews({
          page: pg,
          limit: 10,
          status: activeStatus,
          rating: ratingFilter,
          search: debouncedSearch,
          sort: sortOrder,
        });
        const list = Array.isArray(res?.reviews) ? res.reviews : [];
        if (res?.stats) {
          setLegacyBackend(false);
          setReviews(list);
          setPagination(
            res?.pagination || {
              currentPage: pg,
              totalPages: 1,
              totalReviews: list.length,
              limit: 10,
            }
          );
          setStats(res.stats);
        } else {
          // Legacy backend compatibility: derive stats & apply client filtering when backend omits stats/pagination
          setLegacyBackend(true);
          const rated = list.filter((r) => typeof r.rating === 'number' && r.rating >= 1 && r.rating <= 5);
          const approvedCount = list.filter((r) => r.status === 'approved').length;
          setStats({
            total: list.length,
            pending: list.filter((r) => (r.status || 'pending') === 'pending').length,
            approved: approvedCount,
            rejected: list.filter((r) => r.status === 'rejected').length,
            featured: list.filter((r) => Boolean(r.isFeatured)).length,
            hidden: list.filter((r) => Boolean(r.isHidden)).length,
            averageRating: rated.length
              ? Number((rated.reduce((sum, r) => sum + r.rating, 0) / rated.length).toFixed(1))
              : null,
            ratedCount: rated.length,
            samplesRetired: approvedCount >= 3,
          });
          const q = debouncedSearch.trim().toLowerCase();
          const filtered = list.filter((r) => {
            const st = r.status || 'pending';
            if (activeStatus === 'featured' && !r.isFeatured) return false;
            else if (activeStatus === 'hidden' && !r.isHidden) return false;
            else if (!['all', 'featured', 'hidden'].includes(activeStatus) && st !== activeStatus) {
              return false;
            }
            if (ratingFilter !== 'all' && String(r.rating || '') !== ratingFilter) return false;
            if (q) {
              const hay = `${r.displayName || ''} ${r.name || ''} ${r.email || ''} ${r.message || ''}`.toLowerCase();
              if (!hay.includes(q)) return false;
            }
            return true;
          });
          setReviews(filtered);
          setPagination({
            currentPage: 1,
            totalPages: 1,
            totalReviews: filtered.length,
            limit: filtered.length || 10,
          });
        }
      } catch (err) {
        setError(err?.message || 'Failed to load reviews.');
      } finally {
        setLoading(false);
      }
    },
    [page, activeStatus, ratingFilter, debouncedSearch, sortOrder]
  );

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) loadReviews(page);
    });
    return () => {
      active = false;
    };
  }, [loadReviews, page]);

  const setStatusTab = (key) => {
    setPage(1);
    setSearchParams(key === 'all' ? {} : { status: key });
  };

  const runAction = async (id, fn, successText) => {
    setBusyId(id);
    setError('');
    setNotice('');
    try {
      const res = await fn();
      if (res?.stats) setStats(res.stats);
      setNotice(successText);
      notifyLiveSync();
      await loadReviews(page);
    } catch (err) {
      setError(err?.message || 'Action failed.');
    } finally {
      setBusyId('');
    }
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectModal) return;
    const targetId = rejectModal._id;
    setRejectModal(null);
    await runAction(
      targetId,
      () => adminRejectReview(targetId, rejectReason),
      'Review marked as rejected.'
    );
    setRejectReason('');
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal) return;
    const targetId = deleteModal._id;
    setDeleteModal(null);
    await runAction(targetId, () => adminDeleteReview(targetId), 'Review permanently deleted.');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto text-white space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-yellow-400/75">
            Trust &amp; Moderation
          </p>
          <h1
            className="text-2xl sm:text-3xl font-bold text-[#f0c040] mt-1"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            Review Management
          </h1>
          <p className="text-xs text-amber-100/70 mt-1">
            Approve, reject, feature, or hide customer testimonials before public homepage display.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#16050b] border border-yellow-900/40 text-xs text-amber-100/80 self-start">
          <span>Sample Reviews:</span>
          <strong className={stats.samplesRetired ? 'text-emerald-300' : 'text-yellow-300'}>
            {stats.samplesRetired ? 'Permanently Retired' : 'Active (< 3 approved)'}
          </strong>
        </div>
      </div>

      {/* Live DB Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total Reviews', val: stats.total, color: 'text-white' },
          { label: 'Pending', val: stats.pending, color: 'text-amber-300' },
          { label: 'Approved', val: stats.approved, color: 'text-emerald-300' },
          { label: 'Rejected', val: stats.rejected, color: 'text-red-300' },
          { label: 'Featured', val: stats.featured, color: 'text-yellow-300' },
          {
            label: 'Avg Rating',
            val: stats.averageRating !== null ? `${stats.averageRating} ★` : '—',
            sub: stats.ratedCount ? `${stats.ratedCount} rated` : 'No ratings',
            color: 'text-yellow-200',
          },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl bg-[#16050b] border border-yellow-900/35 p-4"
          >
            <p className="text-xs text-amber-200/65">{card.label}</p>
            <p className={`text-2xl font-bold mt-1 ${card.color}`}>{card.val}</p>
            {card.sub && <p className="text-[11px] text-amber-100/50 mt-0.5">{card.sub}</p>}
          </div>
        ))}
      </div>

      {legacyBackend && (
        <div
          role="status"
          className="px-4 py-3 rounded-xl bg-amber-950/60 border border-amber-700/45 text-amber-200 text-xs flex items-center justify-between gap-3"
        >
          <span>
            Connected backend is running an older API process (started before the review update). Basic Approve/Reject/Restore works via compatibility fallback; restart your backend server to view full email details and enable Feature/Hide controls.
          </span>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="px-4 py-3 rounded-xl bg-emerald-950/70 border border-emerald-700/50 text-emerald-200 text-sm flex items-center justify-between"
        >
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice('')} aria-label="Dismiss notification">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="px-4 py-3 rounded-xl bg-red-950/70 border border-red-700/50 text-red-200 text-sm flex items-center justify-between"
        >
          <span>{error}</span>
          <button type="button" onClick={() => setError('')} aria-label="Dismiss error">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((t) => {
          const isActive = activeStatus === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setStatusTab(t.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors border ${
                isActive
                  ? 'bg-[#781D3D] border-[#D4A34A] text-white'
                  : 'bg-[#16050b] border-yellow-900/35 text-amber-200/75 hover:border-yellow-700/60'
              }`}
            >
              {t.label}
              {t.key === 'pending' && stats.pending > 0 && (
                <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-amber-400 text-[#220710] text-[10px] font-bold">
                  {stats.pending}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-yellow-400/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search by display name, email, or review text..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#16050b] border border-yellow-900/40 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500/70"
          />
        </div>

        <select
          aria-label="Filter by rating"
          value={ratingFilter}
          onChange={(e) => {
            setPage(1);
            setRatingFilter(e.target.value);
          }}
          className="px-3 py-2.5 rounded-xl bg-[#16050b] border border-yellow-900/40 text-sm text-amber-100"
        >
          <option value="all">All Ratings</option>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={String(n)}>
              {n} Star{n > 1 ? 's' : ''}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort by submission date"
          value={sortOrder}
          onChange={(e) => {
            setPage(1);
            setSortOrder(e.target.value);
          }}
          className="px-3 py-2.5 rounded-xl bg-[#16050b] border border-yellow-900/40 text-sm text-amber-100"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      {/* Table / Empty / Loading */}
      <div className="rounded-2xl bg-[#16050b] border border-yellow-900/35 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-amber-200/70 animate-pulse">
            Loading reviews from MongoDB…
          </div>
        ) : reviews.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-base font-semibold text-amber-100">No matching reviews found</p>
            <p className="text-xs text-gray-400">
              Submitted reviews appear here once users verify their email OTP.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-yellow-900/30 text-[11px] uppercase tracking-wider text-yellow-400/75 bg-black/25">
                  <th className="p-3.5">Reviewer</th>
                  <th className="p-3.5">Email &amp; Trust</th>
                  <th className="p-3.5 min-w-[260px]">Review Content</th>
                  <th className="p-3.5">Rating</th>
                  <th className="p-3.5">Submitted</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-center">Featured</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-yellow-900/20">
                {reviews.map((rev) => {
                  const busy = busyId === rev._id;
                  return (
                    <tr key={rev._id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="p-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-full bg-[#5E142D] border border-[#D4A34A]/60 text-[#ffdb92] text-xs font-bold flex items-center justify-center flex-shrink-0">
                            {getInitials(rev.displayName)}
                          </span>
                          <span className="font-semibold text-white">{rev.displayName}</span>
                        </div>
                      </td>

                      <td className="p-3.5">
                        <div className="text-xs text-gray-300 break-all">{rev.email || '—'}</div>
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] mt-0.5 ${
                            rev.emailVerified ? 'text-emerald-300' : 'text-amber-300'
                          }`}
                        >
                          <ShieldCheck className="w-3 h-3" />
                          {rev.emailVerified ? 'Email verified' : 'Unverified'}
                        </span>
                      </td>

                      <td className="p-3.5">
                        <p className="text-xs text-amber-50/90 line-clamp-2 leading-relaxed">
                          {rev.message}
                        </p>
                        {rev.rejectionReason && (
                          <p className="text-[11px] text-red-300/80 mt-1">
                            Reason: {rev.rejectionReason}
                          </p>
                        )}
                      </td>

                      <td className="p-3.5 text-xs text-yellow-300 whitespace-nowrap">
                        {typeof rev.rating === 'number' ? `${rev.rating} / 5 ★` : '—'}
                      </td>

                      <td className="p-3.5 text-xs text-gray-300 whitespace-nowrap">
                        {formatShortDate(rev.createdAt)}
                      </td>

                      <td className="p-3.5">
                        <div className="flex flex-col items-start gap-1">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                              BADGE_CLASSES[rev.status] || BADGE_CLASSES.pending
                            }`}
                          >
                            {rev.status === 'pending' && <Clock className="w-3 h-3" />}
                            {rev.status === 'approved' && <CheckCircle2 className="w-3 h-3" />}
                            {rev.status === 'rejected' && <XCircle className="w-3 h-3" />}
                            {rev.status}
                          </span>
                          {rev.isHidden && (
                            <span className="text-[10px] px-2 py-0.5 rounded bg-gray-800 text-gray-300">
                              Hidden from public
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="p-3.5 text-center">
                        <button
                          type="button"
                          disabled={busy || rev.status !== 'approved'}
                          onClick={() =>
                            runAction(
                              rev._id,
                              () => adminToggleReviewFeature(rev._id),
                              rev.isFeatured ? 'Removed from featured.' : 'Marked as featured review.'
                            )
                          }
                          title={
                            rev.status !== 'approved'
                              ? 'Approve review first to feature'
                              : rev.isFeatured
                                ? 'Unfeature review'
                                : 'Feature review'
                          }
                          className="p-1.5 rounded-lg hover:bg-white/10 disabled:opacity-35"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              rev.isFeatured ? 'fill-yellow-400 text-yellow-400' : 'text-gray-500'
                            }`}
                          />
                        </button>
                      </td>

                      <td className="p-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewReview(rev)}
                            title="View full review"
                            className="p-1.5 rounded-lg text-amber-200 hover:bg-white/10"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {rev.status !== 'approved' && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                runAction(
                                  rev._id,
                                  () => adminApproveReview(rev._id),
                                  `Approved review by ${rev.displayName}.`
                                )
                              }
                              title="Approve review"
                              className="p-1.5 rounded-lg text-emerald-300 hover:bg-emerald-950/60"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}

                          {rev.status !== 'rejected' && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => {
                                setRejectModal(rev);
                                setRejectReason(rev.rejectionReason || '');
                              }}
                              title="Reject review"
                              className="p-1.5 rounded-lg text-orange-300 hover:bg-orange-950/50"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}

                          {rev.status === 'rejected' && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                runAction(
                                  rev._id,
                                  () => adminRestoreReview(rev._id),
                                  'Restored review to pending.'
                                )
                              }
                              title="Restore to pending"
                              className="p-1.5 rounded-lg text-sky-300 hover:bg-white/10"
                            >
                              <RotateCcw className="w-4 h-4" />
                            </button>
                          )}

                          {rev.status === 'approved' && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                runAction(
                                  rev._id,
                                  () => adminToggleReviewVisibility(rev._id),
                                  rev.isHidden
                                    ? 'Review shown on homepage.'
                                    : 'Review hidden from public.'
                                )
                              }
                              title={rev.isHidden ? 'Show on homepage' : 'Hide from homepage'}
                              className="p-1.5 rounded-lg text-amber-300 hover:bg-white/10"
                            >
                              {rev.isHidden ? (
                                <Eye className="w-4 h-4" />
                              ) : (
                                <EyeOff className="w-4 h-4" />
                              )}
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setDeleteModal(rev)}
                            title="Delete review"
                            className="p-1.5 rounded-lg text-red-400 hover:bg-red-950/50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination (10 per page) */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-amber-200/80">
          <span>
            Showing page {pagination.currentPage} of {pagination.totalPages} ({pagination.totalReviews}{' '}
            total)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={pagination.currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg bg-[#16050b] border border-yellow-900/40 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={pagination.currentPage >= pagination.totalPages}
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg bg-[#16050b] border border-yellow-900/40 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Full Review Inspection Modal */}
      {viewReview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Review details"
          className="fixed inset-0 z-[120] bg-black/80 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg rounded-2xl bg-[#1a060d] border border-yellow-700/50 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#f0c040]">Review Details</h2>
              <button
                type="button"
                aria-label="Close details"
                onClick={() => setViewReview(null)}
                className="p-1 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 text-sm">
              <p>
                <strong className="text-amber-200">Display Name:</strong> {viewReview.displayName}
              </p>
              <p>
                <strong className="text-amber-200">Private Email:</strong> {viewReview.email || '—'}
              </p>
              <p>
                <strong className="text-amber-200">Status:</strong> {viewReview.status}
                {viewReview.isHidden ? ' (hidden)' : ''}
              </p>
              <p>
                <strong className="text-amber-200">Rating:</strong>{' '}
                {typeof viewReview.rating === 'number' ? `${viewReview.rating} / 5 ★` : 'Not rated'}
              </p>
              <div className="p-3.5 rounded-xl bg-black/40 border border-yellow-900/40 text-amber-50 leading-relaxed whitespace-pre-wrap">
                {viewReview.message}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Reject review"
          className="fixed inset-0 z-[120] bg-black/80 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleConfirmReject}
            className="w-full max-w-md rounded-2xl bg-[#1a060d] border border-yellow-700/50 p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-orange-300">Reject Review</h2>
            <p className="text-xs text-amber-100/80">
              Optionally note an internal reason why <strong>{rejectModal.displayName}</strong>&apos;s
              review is being rejected. Never exposed publicly.
            </p>
            <textarea
              rows={3}
              maxLength={300}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Optional moderation note (e.g. spam link or personal phone included)"
              className="w-full px-3 py-2 rounded-xl bg-[#100307] border border-yellow-900/50 text-sm text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectModal(null)}
                className="px-4 py-2 rounded-xl text-xs text-gray-300 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold"
              >
                Confirm Reject
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm review deletion"
          className="fixed inset-0 z-[120] bg-black/80 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#1a060d] border border-red-700/50 p-6 space-y-4">
            <h2 className="text-lg font-bold text-red-300">Delete Review?</h2>
            <p className="text-sm text-gray-300">
              Permanently remove the review by <strong>{deleteModal.displayName}</strong>? This action
              cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteModal(null)}
                className="px-4 py-2 rounded-xl text-xs text-gray-300 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold"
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
