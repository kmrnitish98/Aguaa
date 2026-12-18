import http from './http';

// ── Public Trust & Reviews ────────────────────────────────────────────────────
export const getPublicReviews = (signal) =>
  http('/trust/reviews', { signal, cache: 'no-store' });

export const requestTrustCode = ({ email, mode }) =>
  http('/trust/code', {
    method: 'POST',
    body: JSON.stringify({ email, mode }),
  });

export const submitTrustEntry = (payload) =>
  http('/trust/submit', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

// ── Admin Review Management ───────────────────────────────────────────────────
export const adminGetReviewStats = (signal) =>
  http('/admin/reviews/stats', { signal });

export const adminGetReviews = ({
  page = 1,
  limit = 10,
  status = 'all',
  rating = 'all',
  search = '',
  sort = 'newest',
  signal,
} = {}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    status,
    rating,
    sort,
  });
  if (search && search.trim()) params.set('search', search.trim());
  return http(`/admin/reviews?${params.toString()}`, { signal });
};

const withLegacyStatusFallback = async (primaryFn, id, legacyStatus, extra = {}) => {
  try {
    return await primaryFn();
  } catch (err) {
    if (err?.status === 404) {
      return http(`/admin/reviews/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: legacyStatus, ...extra }),
      });
    }
    throw err;
  }
};

export const adminApproveReview = (id) =>
  withLegacyStatusFallback(
    () => http(`/admin/reviews/${id}/approve`, { method: 'PATCH' }),
    id,
    'approved'
  );

export const adminRejectReview = (id, reason = '') =>
  withLegacyStatusFallback(
    () =>
      http(`/admin/reviews/${id}/reject`, {
        method: 'PATCH',
        body: JSON.stringify({ reason }),
      }),
    id,
    'rejected',
    { reason }
  );

export const adminRestoreReview = (id) =>
  withLegacyStatusFallback(
    () => http(`/admin/reviews/${id}/restore`, { method: 'PATCH' }),
    id,
    'pending'
  );

export const adminToggleReviewFeature = async (id) => {
  try {
    return await http(`/admin/reviews/${id}/feature`, { method: 'PATCH' });
  } catch (err) {
    if (err?.status === 404) {
      throw new Error(
        'Feature toggle requires the updated backend server. Please restart your backend server.'
      );
    }
    throw err;
  }
};

export const adminToggleReviewVisibility = async (id) => {
  try {
    return await http(`/admin/reviews/${id}/visibility`, { method: 'PATCH' });
  } catch (err) {
    if (err?.status === 404) {
      throw new Error(
        'Hide/show visibility toggle requires the updated backend server. Please restart your backend server.'
      );
    }
    throw err;
  }
};

export const adminDeleteReview = (id) =>
  http(`/admin/reviews/${id}`, { method: 'DELETE' });
