import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getBlogBySlug, getRelatedBlogs } from '@/services/blogService';
import { buildArticleToc } from '../utils/blogFormatter';

/**
 * Loads an individual published blog post by slug, handles permanent slug redirects,
 * fetches up to 3 related articles, and generates TOC anchor headings.
 */
export function useBlogDetail(slug) {
  const navigate = useNavigate();

  const [blog, setBlog] = useState(null);
  const [navigation, setNavigation] = useState({ previous: null, next: null });
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slug) return undefined;
    const controller = new AbortController();

    queueMicrotask(() => {
      if (controller.signal.aborted) return;
      setLoading(true);
      setNotFound(false);
      setError('');
    });

    getBlogBySlug(slug, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        if (res?.redirectTo) {
          navigate(`/blog/${res.redirectTo}`, { replace: true });
          return;
        }
        setBlog(res?.blog || null);
        setNavigation(res?.navigation || { previous: null, next: null });

        // Fetch related articles once detail confirms valid article
        getRelatedBlogs(slug, controller.signal)
          .then((relRes) => {
            if (!controller.signal.aborted) {
              setRelated(Array.isArray(relRes?.blogs) ? relRes.blogs : []);
            }
          })
          .catch(() => {
            if (!controller.signal.aborted) setRelated([]);
          });
      })
      .catch((err) => {
        if (err?.name === 'AbortError' || controller.signal.aborted) return;
        if (err?.status === 301 && err?.data?.redirectTo) {
          navigate(`/blog/${err.data.redirectTo}`, { replace: true });
          return;
        }
        if (err?.status === 404) {
          setNotFound(true);
        } else {
          setError('Could not load this article. Please try again.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [slug, navigate]);

  const { html: contentHtml, headings } = useMemo(
    () => buildArticleToc(blog?.content || ''),
    [blog?.content]
  );

  return {
    blog,
    contentHtml,
    headings,
    navigation,
    related,
    loading,
    notFound,
    error,
  };
}
