import React, { useState } from 'react';
import { Calendar, Eye, Plus, Save, Send, Star, Trash2, X } from 'lucide-react';

export default function BlogPublishPanel({
  mode = 'create',
  status = 'draft',
  scheduledAt = '',
  isFeatured = false,
  category = 'biodata-guides',
  language = 'en',
  tags = [],
  authorName = 'AGUAA Editorial Team',
  authorRole = 'Matrimonial & Family Guides',
  faqItems = [],
  relatedPosts = [],
  availableBlogs = [],
  categories = [],
  saving = false,
  onChangeField,
  onSaveDraft,
  onPublish,
  onPreview,
}) {
  const [tagInput, setTagInput] = useState('');

  const addTag = () => {
    const clean = tagInput.trim();
    if (!clean || tags.includes(clean)) return;
    onChangeField('tags', [...tags, clean]);
    setTagInput('');
  };

  const removeTag = (t) => onChangeField('tags', tags.filter((item) => item !== t));

  const addFaq = () => onChangeField('faqItems', [...faqItems, { question: '', answer: '' }]);
  const updateFaq = (idx, field, val) =>
    onChangeField(
      'faqItems',
      faqItems.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
    );
  const removeFaq = (idx) => onChangeField('faqItems', faqItems.filter((_, i) => i !== idx));

  const toggleRelated = (id) => {
    if (relatedPosts.includes(id)) {
      onChangeField('relatedPosts', relatedPosts.filter((r) => r !== id));
    } else if (relatedPosts.length < 3) {
      onChangeField('relatedPosts', [...relatedPosts, id]);
    }
  };

  return (
    <div className="space-y-4">
      {/* Publish Actions Card */}
      <div className="rounded-2xl bg-[#16050b] border border-yellow-900/35 p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-yellow-300">Publishing &amp; Status</span>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-yellow-900/35 text-yellow-300 border border-yellow-700/40">
            {status}
          </span>
        </div>

        <div>
          <label className="block text-xs text-amber-200/80 mb-1">Status</label>
          <select
            value={status}
            onChange={(e) => onChangeField('status', e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#100307] border border-yellow-900/40 text-sm text-white"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="scheduled">Scheduled</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        {status === 'scheduled' && (
          <div>
            <label className="block text-xs text-amber-200/80 mb-1 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-yellow-400" />
              <span>Schedule Publish Date &amp; Time</span>
            </label>
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => onChangeField('scheduledAt', e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#100307] border border-yellow-900/40 text-sm text-white"
              required
            />
          </div>
        )}

        <label className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#100307] border border-yellow-900/35 cursor-pointer">
          <span className="flex items-center gap-2 text-xs sm:text-sm text-white">
            <Star className={`w-4 h-4 ${isFeatured ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'}`} />
            <span>Set as Featured Hero Article</span>
          </span>
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => onChangeField('isFeatured', e.target.checked)}
            className="w-4 h-4 accent-yellow-500"
          />
        </label>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onPreview}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>

          <button
            type="button"
            onClick={onSaveDraft}
            disabled={saving}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-yellow-700/50 text-yellow-200 hover:bg-yellow-900/30 text-xs font-semibold disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Draft</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onPublish}
          disabled={saving}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-[#D4A34A] to-[#F2D69B] text-[#35101D] font-bold text-sm hover:brightness-105 disabled:opacity-50 shadow"
        >
          <Send className="w-4 h-4" />
          <span>
            {saving
              ? 'Saving…'
              : mode === 'edit'
                ? 'Update Article'
                : status === 'scheduled'
                  ? 'Schedule Article'
                  : 'Publish Article'}
          </span>
        </button>
      </div>

      {/* Category, Language & Author */}
      <div className="rounded-2xl bg-[#16050b] border border-yellow-900/30 p-4 sm:p-5 space-y-3.5">
        <span className="block text-sm font-semibold text-yellow-300">Classification &amp; Author</span>

        <div>
          <label className="block text-xs text-amber-200/80 mb-1">Category</label>
          <select
            value={category}
            onChange={(e) => onChangeField('category', e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#100307] border border-yellow-900/40 text-sm text-white"
          >
            {categories.length > 0 ? (
              categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))
            ) : (
              <>
                <option value="biodata-guides">Biodata Guides</option>
                <option value="matrimonial">Matrimonial</option>
                <option value="wedding-planning">Wedding Planning</option>
                <option value="relationships">Relationships</option>
              </>
            )}
          </select>
        </div>

        <div>
          <label className="block text-xs text-amber-200/80 mb-1">Article Language</label>
          <select
            value={language}
            onChange={(e) => onChangeField('language', e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#100307] border border-yellow-900/40 text-sm text-white"
          >
            <option value="en">English (en)</option>
            <option value="hi">Hindi / हिंदी (hi)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs text-amber-200/80 mb-1">Author Name</label>
          <input
            type="text"
            value={authorName}
            onChange={(e) => onChangeField('authorName', e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#100307] border border-yellow-900/40 text-sm text-white"
          />
        </div>

        <div>
          <label className="block text-xs text-amber-200/80 mb-1">Author Role / Desk</label>
          <input
            type="text"
            value={authorRole}
            onChange={(e) => onChangeField('authorRole', e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#100307] border border-yellow-900/40 text-sm text-white"
          />
        </div>

        {/* Tags */}
        <div>
          <label className="block text-xs text-amber-200/80 mb-1">Tags</label>
          <div className="flex gap-1.5 mb-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTag();
                }
              }}
              placeholder="Add tag & press Enter"
              className="flex-1 px-3 py-1.5 rounded-xl bg-[#100307] border border-yellow-900/40 text-xs text-white"
            />
            <button
              type="button"
              onClick={addTag}
              className="px-3 py-1.5 rounded-xl bg-yellow-600/25 border border-yellow-600/40 text-yellow-300 text-xs"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-yellow-900/30 border border-yellow-700/40 text-[11px] text-amber-100"
              >
                <span>{t}</span>
                <button type="button" onClick={() => removeTag(t)} aria-label={`Remove ${t}`}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* FAQs Builder */}
      <div className="rounded-2xl bg-[#16050b] border border-yellow-900/30 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-yellow-300">Article FAQs</span>
          <button
            type="button"
            onClick={addFaq}
            className="inline-flex items-center gap-1 text-xs text-yellow-300 hover:text-white"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add FAQ</span>
          </button>
        </div>
        {faqItems.map((faq, idx) => (
          <div key={idx} className="p-3 rounded-xl bg-[#100307] border border-yellow-900/30 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-amber-200/70 font-semibold">FAQ #{idx + 1}</span>
              <button type="button" onClick={() => removeFaq(idx)} className="text-red-400 hover:text-red-300">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <input
              type="text"
              value={faq.question}
              onChange={(e) => updateFaq(idx, 'question', e.target.value)}
              placeholder="Question"
              className="w-full px-2.5 py-1.5 rounded-lg bg-[#16050b] border border-yellow-900/40 text-xs text-white"
            />
            <textarea
              rows={2}
              value={faq.answer}
              onChange={(e) => updateFaq(idx, 'answer', e.target.value)}
              placeholder="Clear factual answer"
              className="w-full px-2.5 py-1.5 rounded-lg bg-[#16050b] border border-yellow-900/40 text-xs text-white"
            />
          </div>
        ))}
      </div>

      {/* Related Articles Picker */}
      {availableBlogs.length > 0 && (
        <div className="rounded-2xl bg-[#16050b] border border-yellow-900/30 p-4 sm:p-5 space-y-2.5">
          <span className="block text-sm font-semibold text-yellow-300">
            Pin Related Articles ({relatedPosts.length}/3)
          </span>
          <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
            {availableBlogs.map((item) => (
              <label
                key={item._id}
                className="flex items-start gap-2 text-xs text-amber-100/90 cursor-pointer hover:text-white"
              >
                <input
                  type="checkbox"
                  checked={relatedPosts.includes(item._id)}
                  onChange={() => toggleRelated(item._id)}
                  className="mt-0.5 accent-yellow-500"
                />
                <span className="line-clamp-2">{item.title}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
