import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDebounce } from '@/hooks/useDebounce';
import {
  getPublicBlogs,
  getFeaturedBlog,
  getBlogCategories,
} from '@/services/blogService';

/**
 * Coordinates URL-synced Blog listing filters (category, Hindi language toggle, search, page),
 * featured editorial highlight, and cancellation of stale search/navigation requests.
 */
export function useBlogs({ pageSize = 9 } = {}) {
  const [searchParams, setSearchParams] = useSearchParams();

  const category = searchParams.get('category') || 'all';
  const urlSearch = searchParams.get('search') || '';
  const page = Math.max(1, parseInt(searchParams.get('page'), 10) || 1);

  const [search, setSearch] = useState(urlSearch);
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
  if (prevUrlSearch !== urlSearch) {
    setPrevUrlSearch(urlSearch);
    setSearch(urlSearch);
  }

  const debouncedSearch = useDebounce(search, 320);
  const isTypingRef = useRef(false);

  const [featuredBlog, setFeaturedBlog] = useState(null);
  const [categories, setCategories] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: page,
    totalPages: 1,
    totalArticles: 0,
    limit: pageSize,
  });
  const [loading, setLoading] = useState(true);
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const [error, setError] = useState('');

  // Push debounced typed search to URL cleanly without clobbering Back/Forward history
  useEffect(() => {
    if (!isTypingRef.current) return;
    isTypingRef.current = false;
    const trimmed = debouncedSearch.trim();
    if (trimmed === urlSearch.trim()) return;

    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (trimmed) next.set('search', trimmed);
        else next.delete('search');
        next.delete('page');
        return next;
      },
      { replace: true }
    );
  }, [debouncedSearch, urlSearch, setSearchParams]);

  // Load featured article & category list on mount
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      getFeaturedBlog(controller.signal).catch(() => ({ blog: null })),
      getBlogCategories(controller.signal).catch(() => ({ categories: [] })),
    ])
      .then(([featRes, catRes]) => {
        if (controller.signal.aborted) return;
        setFeaturedBlog(featRes?.blog || null);
        setCategories(Array.isArray(catRes?.categories) ? catRes.categories : []);
      })
      .finally(() => {
        if (!controller.signal.aborted) setFeaturedLoading(false);
      });

    return () => controller.abort();
  }, []);

  const showFeaturedSection =
    Boolean(featuredBlog) &&
    category === 'all' &&
    !urlSearch.trim() &&
    page === 1;

  const featuredSlug = featuredBlog?.slug || '';

  // Fetch paginated public articles cleanly
  const loadBlogs = useCallback(async (signal) => {
    await Promise.resolve();
    if (signal?.aborted) return;
    setLoading(true);
    setError('');

    try {
      const excludeSlug =
        category === 'all' && !urlSearch.trim() && featuredSlug
          ? featuredSlug
          : '';

      const res = await getPublicBlogs({
        page,
        limit: pageSize,
        category,
        language: category === 'hindi' ? 'hi' : '',
        search: urlSearch,
        excludeSlug,
        signal,
      });

      if (signal?.aborted) return;
      const list = Array.isArray(res?.blogs) ? res.blogs : [];
      const pag = res?.pagination || {
        currentPage: page,
        totalPages: 1,
        totalArticles: list.length,
        limit: pageSize,
      };

      setBlogs(list);
      setPagination(pag);

      if (pag.totalPages > 0 && page > pag.totalPages) {
        setSearchParams(
          (prev) => {
            const next = new URLSearchParams(prev);
            if (pag.totalPages > 1) next.set('page', String(pag.totalPages));
            else next.delete('page');
            return next;
          },
          { replace: true }
        );
      }
    } catch (err) {
      if (err?.name === 'AbortError' || signal?.aborted) return;
      setError('Unable to load articles right now. Please try again.');
      setBlogs([]);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [page, pageSize, category, urlSearch, featuredSlug, setSearchParams]);

  useEffect(() => {
    if (featuredLoading) return undefined;
    const controller = new AbortController();
    queueMicrotask(() => {
      if (!controller.signal.aborted) {
        loadBlogs(controller.signal);
      }
    });
    return () => controller.abort();
  }, [featuredLoading, loadBlogs]);

  const setPage = useCallback(
    (nextPage) => {
      const target = Math.max(1, Number(nextPage) || 1);
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (target > 1) next.set('page', String(target));
        else next.delete('page');
        return next;
      });
    },
    [setSearchParams]
  );

  const handleSelectCategory = useCallback(
    (nextCat) => {
      const targetCat = nextCat || 'all';
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (targetCat !== 'all') next.set('category', targetCat);
        else next.delete('category');
        next.delete('page');
        return next;
      });
    },
    [setSearchParams]
  );

  const handleSearchChange = useCallback(
    (val) => {
      const nextVal = String(val || '');
      isTypingRef.current = Boolean(nextVal.trim());
      setSearch(nextVal);
      if (!nextVal.trim()) {
        setSearchParams(
          (prev) => {
            const next = new URLSearchParams(prev);
            next.delete('search');
            next.delete('page');
            return next;
          },
          { replace: true }
        );
      }
    },
    [setSearchParams]
  );

  const handleClearFilters = useCallback(() => {
    isTypingRef.current = false;
    setSearch('');
    setSearchParams({});
  }, [setSearchParams]);

  return {
    category,
    search,
    debouncedSearch: urlSearch,
    page,
    setPage,
    featuredBlog,
    featuredLoading,
    showFeaturedSection,
    categories,
    blogs,
    pagination,
    loading: loading || featuredLoading,
    error,
    reload: () => loadBlogs(),
    handleSelectCategory,
    handleSearchChange,
    handleClearFilters,
  };
}
