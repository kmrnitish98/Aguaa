import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { adminGetBlog } from '@/services/blogService';
import BlogArticleForm from '../components/BlogArticleForm';

export default function EditBlogPage() {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    adminGetBlog(id, controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) {
          setBlog(res?.blog || null);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted && err?.name !== 'AbortError') {
          setError(err?.message || 'Article not found');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return <div className="p-10 text-center text-sm text-yellow-300">Loading article…</div>;
  }

  if (error || !blog) {
    return (
      <div className="p-10 text-center space-y-4">
        <p className="text-red-300 text-sm">{error || 'Article not found'}</p>
        <Link to="/admin/blogs" className="text-xs text-yellow-400 underline">
          Back to Blog Management
        </Link>
      </div>
    );
  }

  return <BlogArticleForm mode="edit" initialBlog={blog} />;
}
