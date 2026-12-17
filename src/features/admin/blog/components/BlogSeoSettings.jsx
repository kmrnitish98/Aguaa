import React from 'react';
import { Globe, Search } from 'lucide-react';

export default function BlogSeoSettings({
  title = '',
  slug = '',
  excerpt = '',
  metaTitle = '',
  metaDescription = '',
  canonicalUrl = '',
  ogImage = '',
  onChangeField,
}) {
  const displayTitle = (metaTitle || title || 'Article Title').slice(0, 65);
  const displaySlug = slug || 'your-article-slug';
  const displayDesc = (metaDescription || excerpt || 'Article summary description appears here...').slice(0, 160);

  return (
    <div className="rounded-2xl bg-[#16050b] border border-yellow-900/30 p-4 sm:p-5 space-y-4">
      <div className="flex items-center gap-2 text-yellow-300 font-semibold text-sm">
        <Search className="w-4 h-4" aria-hidden="true" />
        <span>SEO Metadata &amp; Search Snippet Preview</span>
      </div>

      {/* Search Engine Snippet Preview */}
      <div
        aria-label="Illustrative search result snippet preview"
        className="rounded-xl bg-white p-4 border border-amber-200/60 text-left space-y-1"
      >
        <p className="text-[11px] text-gray-500 flex items-center gap-1.5">
          <Globe className="w-3 h-3 text-gray-400" aria-hidden="true" />
          <span>https://myaguaa.in/blog/{displaySlug}</span>
        </p>
        <p className="text-base font-medium text-[#1a0dab] leading-snug">{displayTitle}</p>
        <p className="text-xs text-[#4d5156] leading-relaxed">{displayDesc}</p>
        <p className="text-[10px] text-gray-400 pt-1 italic">
          Illustrative snippet preview — actual search engine display may vary.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-amber-200/80 mb-1">
            Meta Title <span className="text-gray-400">({(metaTitle || title).length}/60 recommended)</span>
          </label>
          <input
            type="text"
            value={metaTitle}
            onChange={(e) => onChangeField('metaTitle', e.target.value)}
            placeholder="Custom SEO title (defaults to article title)"
            className="w-full px-3 py-2 rounded-xl bg-[#100307] border border-yellow-900/40 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500/70"
          />
        </div>

        <div>
          <label className="block text-xs text-amber-200/80 mb-1">Canonical URL</label>
          <input
            type="text"
            value={canonicalUrl}
            onChange={(e) => onChangeField('canonicalUrl', e.target.value)}
            placeholder={`https://myaguaa.in/blog/${displaySlug}`}
            className="w-full px-3 py-2 rounded-xl bg-[#100307] border border-yellow-900/40 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500/70"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs text-amber-200/80 mb-1">
          Meta Description <span className="text-gray-400">({(metaDescription || excerpt).length}/160 recommended)</span>
        </label>
        <textarea
          rows={2}
          value={metaDescription}
          onChange={(e) => onChangeField('metaDescription', e.target.value)}
          placeholder="Compelling 140-160 character summary for search engines"
          className="w-full px-3 py-2 rounded-xl bg-[#100307] border border-yellow-900/40 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500/70"
        />
      </div>

      <div>
        <label className="block text-xs text-amber-200/80 mb-1">Open Graph Share Image Override</label>
        <input
          type="text"
          value={ogImage}
          onChange={(e) => onChangeField('ogImage', e.target.value)}
          placeholder="Defaults to Featured Cover Image"
          className="w-full px-3 py-2 rounded-xl bg-[#100307] border border-yellow-900/40 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500/70"
        />
      </div>
    </div>
  );
}
