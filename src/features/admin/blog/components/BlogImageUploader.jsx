import React, { useRef, useState } from 'react';
import { UploadCloud, Image as ImageIcon, Trash2 } from 'lucide-react';
import { adminUploadBlogImage } from '@/services/blogService';

export default function BlogImageUploader({
  coverImage = '',
  imageAlt = '',
  onChangeImage,
  onChangeAlt,
}) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const handleFile = async (file) => {
    if (!file) return;
    setError('');
    setUploading(true);
    setProgress(0);
    try {
      const res = await adminUploadBlogImage(file, setProgress);
      onChangeImage(res.url, res.publicId || '');
    } catch (err) {
      setError(err.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="rounded-2xl bg-[#16050b] border border-yellow-900/30 p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-yellow-300 font-semibold text-sm">
          <ImageIcon className="w-4 h-4" aria-hidden="true" />
          <span>Featured Cover Image</span>
        </div>
        {coverImage && (
          <button
            type="button"
            onClick={() => onChangeImage('', '')}
            className="text-xs text-red-300 hover:text-red-200 inline-flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Remove</span>
          </button>
        )}
      </div>

      {coverImage ? (
        <div className="relative rounded-xl overflow-hidden border border-yellow-900/40 aspect-[16/9] bg-black">
          <img
            src={coverImage}
            alt={imageAlt || 'Article cover preview'}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="w-full aspect-[16/9] rounded-xl border-2 border-dashed border-yellow-800/50 hover:border-yellow-500/70 bg-[#100307] flex flex-col items-center justify-center p-4 text-center transition-colors"
        >
          <UploadCloud className="w-7 h-7 text-yellow-500 mb-2" aria-hidden="true" />
          <span className="text-xs sm:text-sm font-medium text-white">
            {uploading ? `Uploading… ${progress}%` : 'Upload Cover Photo (JPG / PNG / WebP, max 5 MB)'}
          </span>
        </button>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
        className="hidden"
      />

      {error && <p className="text-xs text-red-300">{error}</p>}

      <div>
        <label className="block text-xs text-amber-200/80 mb-1">Or Direct Image Path / Cloudinary URL</label>
        <input
          type="text"
          value={coverImage}
          onChange={(e) => onChangeImage(e.target.value, '')}
          placeholder="/blog/cover-boys-biodata.webp or https://..."
          className="w-full px-3 py-2 rounded-xl bg-[#100307] border border-yellow-900/40 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500/70"
        />
      </div>

      <div>
        <label className="block text-xs text-amber-200/80 mb-1">Image Alt Text (Accessibility &amp; SEO)</label>
        <input
          type="text"
          value={imageAlt}
          onChange={(e) => onChangeAlt(e.target.value)}
          placeholder="Descriptive alt text for screen readers and Google Images"
          className="w-full px-3 py-2 rounded-xl bg-[#100307] border border-yellow-900/40 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500/70"
        />
      </div>
    </div>
  );
}
