import { API_URL } from '@/config/env';
import { UPLOAD, TIMEOUTS } from '@/constants/limits';
import { http } from './http';

// ── Public Blog Endpoints ─────────────────────────────────────────────────────

export const getPublicBlogs = ({
  page = 1,
  limit = 9,
  category = '',
  language = '',
  search = '',
  excludeSlug = '',
  signal,
} = {}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (category && category !== 'all' && category !== 'hindi') {
    params.set('category', category);
  }
  if (language) {
    params.set('language', language);
  } else if (category === 'hindi') {
    params.set('language', 'hi');
  }
  if (search && search.trim()) params.set('search', search.trim());
  if (excludeSlug) params.set('excludeSlug', excludeSlug);

  return http(`/blogs?${params.toString()}`, { signal });
};

export const getFeaturedBlog = (signal) => http('/blogs/featured', { signal });

export const getBlogCategories = (signal) => http('/blogs/categories', { signal });

export const getBlogBySlug = (slug, signal) =>
  http(`/blogs/${encodeURIComponent(slug)}`, { signal });

export const getRelatedBlogs = (slug, signal) =>
  http(`/blogs/${encodeURIComponent(slug)}/related`, { signal });

// ── Admin Blog Endpoints ──────────────────────────────────────────────────────

export const adminGetBlogs = ({
  page = 1,
  limit = 20,
  status = 'all',
  category = 'all',
  language = 'all',
  search = '',
  signal,
} = {}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    status,
    category,
    language,
  });
  if (search && search.trim()) params.set('search', search.trim());
  return http(`/admin/blogs?${params.toString()}`, { signal });
};

export const adminGetBlog = (id, signal) =>
  http(`/admin/blogs/${encodeURIComponent(id)}`, { signal });

export const adminCreateBlog = (payload) =>
  http('/admin/blogs', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const adminUpdateBlog = (id, payload) =>
  http(`/admin/blogs/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });

export const adminPublishBlog = (id, status = 'published') =>
  http(`/admin/blogs/${encodeURIComponent(id)}/publish`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });

export const adminArchiveBlog = (id) =>
  http(`/admin/blogs/${encodeURIComponent(id)}/archive`, {
    method: 'PATCH',
  });

export const adminFeatureBlog = (id) =>
  http(`/admin/blogs/${encodeURIComponent(id)}/feature`, {
    method: 'PATCH',
  });

export const adminDuplicateBlog = (id) =>
  http(`/admin/blogs/${encodeURIComponent(id)}/duplicate`, {
    method: 'POST',
  });

export const adminDeleteBlog = (id) =>
  http(`/admin/blogs/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });

export const adminGetBlogCategories = () => http('/admin/blogs/categories');

export const adminCreateBlogCategory = (payload) =>
  http('/admin/blogs/categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const adminUpdateBlogCategory = (id, payload) =>
  http(`/admin/blogs/categories/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });

export const adminDeleteBlogCategory = (id) =>
  http(`/admin/blogs/categories/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });

export const adminUploadBlogImage = (file, onProgress) => {
  if (!file) return Promise.reject(new Error('No file selected'));
  if (file.size > UPLOAD.MAX_PHOTO_BYTES) {
    return Promise.reject(
      new Error(`Image must be under ${UPLOAD.MAX_PHOTO_BYTES / 1024 / 1024} MB`)
    );
  }
  if (!UPLOAD.ACCEPTED_PHOTO_TYPES.includes(file.type)) {
    return Promise.reject(new Error('Only JPG, PNG, and WebP images are supported'));
  }

  const formData = new FormData();
  formData.append('image', file);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_URL}/admin/blogs/upload-image`);
    xhr.withCredentials = true;
    xhr.timeout = TIMEOUTS.UPLOAD_MS;

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(data);
        } else {
          const err = new Error(data.message || 'Image upload failed');
          err.status = xhr.status;
          reject(err);
        }
      } catch {
        reject(new Error('Image upload failed — invalid server response'));
      }
    };

    xhr.ontimeout = () => reject(new Error('Image upload timed out.'));
    xhr.onerror = () => reject(new Error('Network error during upload.'));

    xhr.send(formData);
  });
};
