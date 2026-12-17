import React, { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  Pilcrow,
  List,
  ListOrdered,
  Quote,
  Table,
  Link2,
  ExternalLink,
  ImagePlus,
  Undo2,
  Redo2,
  RemoveFormatting,
  Code2,
  Eye,
  X,
} from 'lucide-react';
import { adminUploadBlogImage } from '@/services/blogService';
import { analyzeReadingStats } from '@/features/blog/utils/readingTime';

const INTERNAL_LINKS = [
  { label: 'Create Free Biodata', url: '/create' },
  { label: 'Browse Templates', url: '/templates' },
  { label: 'Hindi Biodata Maker', url: '/hindi-biodata-maker' },
  { label: 'Biodata Format Guide', url: '/biodata-format-for-marriage' },
  { label: 'Biodata PDF Download', url: '/biodata-pdf-download' },
  { label: 'Muslim Nikah Biodata', url: '/muslim-marriage-biodata' },
  { label: 'Bihar & UP Shaadi Biodata', url: '/bihar-up-shaadi-biodata' },
  { label: 'Explore Public Profiles', url: '/explore' },
];

/**
 * Lightweight, accessible WYSIWYG + HTML editorial editor supporting bold, italic,
 * H2/H3, lists, blockquotes, tables, internal/external links, inline captioned images,
 * undo/redo, clear formatting, and Hindi Devanagari typing.
 */
export default function BlogEditor({ value = '', onChange, language = 'en' }) {
  const editorRef = useRef(null);
  const fileInputRef = useRef(null);
  const [sourceMode, setSourceMode] = useState(false);
  const [linkDialog, setLinkDialog] = useState(null); // 'internal' | 'external' | null
  const [linkText, setLinkText] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [inlineImgDialog, setInlineImgDialog] = useState(false);
  const [inlineImgUrl, setInlineImgUrl] = useState('');
  const [inlineImgAlt, setInlineImgAlt] = useState('');
  const [inlineImgCaption, setInlineImgCaption] = useState('');
  const [uploadingInline, setUploadingInline] = useState(false);
  const [uploadErr, setUploadErr] = useState('');

  // Synchronize external value updates (draft restore / Edit load) without clobbering active typing
  useEffect(() => {
    if (!sourceMode && editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '<p></p>';
    }
  }, [value, sourceMode]);

  const { wordCount, readingTime } = analyzeReadingStats(value);

  const emitEditorHtml = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const exec = (cmd, arg = null) => {
    if (sourceMode || !editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(cmd, false, arg);
    emitEditorHtml();
  };

  const insertHtmlAtCursor = (htmlSnippet) => {
    if (sourceMode) {
      onChange(`${value || ''}\n${htmlSnippet}`);
      return;
    }
    if (!editorRef.current) return;
    editorRef.current.focus();
    const ok = document.execCommand('insertHTML', false, htmlSnippet);
    if (!ok) {
      editorRef.current.innerHTML += htmlSnippet;
    }
    emitEditorHtml();
  };

  const insertTable = () => {
    insertHtmlAtCursor(
      '<table><thead><tr><th>Section</th><th>Details</th></tr></thead><tbody><tr><td>Full Name</td><td>Example Entry</td></tr><tr><td>Education</td><td>Example Degree</td></tr></tbody></table><p></p>'
    );
  };

  const openLinkModal = (type) => {
    const selText = typeof window !== 'undefined' ? window.getSelection()?.toString() || '' : '';
    setLinkText(selText);
    setLinkUrl(type === 'internal' ? INTERNAL_LINKS[0].url : 'https://');
    setLinkDialog(type);
  };

  const confirmLink = (e) => {
    e.preventDefault();
    if (!linkUrl.trim()) return;
    const text = linkText.trim() || linkUrl.trim();
    const targetAttr = linkDialog === 'external' ? ' target="_blank" rel="noopener noreferrer"' : '';
    insertHtmlAtCursor(`<a href="${linkUrl.trim()}"${targetAttr}>${text}</a>`);
    setLinkDialog(null);
  };

  const handleInlineFileUpload = async (file) => {
    if (!file) return;
    setUploadErr('');
    setUploadingInline(true);
    try {
      const res = await adminUploadBlogImage(file);
      setInlineImgUrl(res.url);
    } catch (err) {
      setUploadErr(err.message || 'Inline image upload failed');
    } finally {
      setUploadingInline(false);
    }
  };

  const confirmInlineImage = (e) => {
    e.preventDefault();
    if (!inlineImgUrl.trim()) return;
    const safeUrl = inlineImgUrl.trim();
    const safeAlt = inlineImgAlt.trim() || 'AGUAA wedding guide illustration';
    const captionHtml = inlineImgCaption.trim()
      ? `<figcaption>${inlineImgCaption.trim()}</figcaption>`
      : '';
    insertHtmlAtCursor(
      `<figure><img src="${safeUrl}" alt="${safeAlt}">${captionHtml}</figure><p></p>`
    );
    setInlineImgDialog(false);
    setInlineImgUrl('');
    setInlineImgAlt('');
    setInlineImgCaption('');
  };

  const toolbarBtn =
    'p-2 rounded-lg text-amber-100/85 hover:text-yellow-300 hover:bg-yellow-900/25 transition-colors flex items-center justify-center min-w-[34px] min-h-[34px]';

  return (
    <div className="rounded-2xl border border-yellow-900/35 bg-[#120408] overflow-hidden shadow-inner">
      {/* Editorial Toolbar */}
      <div
        role="toolbar"
        aria-label="Article formatting controls"
        className="flex flex-wrap items-center gap-1 p-2.5 bg-[#1d070e] border-b border-yellow-900/30"
      >
        <button type="button" onClick={() => exec('bold')} title="Bold" className={toolbarBtn}>
          <Bold className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => exec('italic')} title="Italic" className={toolbarBtn}>
          <Italic className="w-4 h-4" />
        </button>
        <div className="w-px h-5 bg-yellow-900/40 mx-1" />
        <button type="button" onClick={() => exec('formatBlock', 'h2')} title="Heading 2" className={toolbarBtn}>
          <Heading2 className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => exec('formatBlock', 'h3')} title="Heading 3" className={toolbarBtn}>
          <Heading3 className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => exec('formatBlock', 'p')} title="Paragraph" className={toolbarBtn}>
          <Pilcrow className="w-4 h-4" />
        </button>
        <div className="w-px h-5 bg-yellow-900/40 mx-1" />
        <button type="button" onClick={() => exec('insertUnorderedList')} title="Bullet List" className={toolbarBtn}>
          <List className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => exec('insertOrderedList')} title="Numbered List" className={toolbarBtn}>
          <ListOrdered className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => exec('formatBlock', 'blockquote')} title="Blockquote" className={toolbarBtn}>
          <Quote className="w-4 h-4" />
        </button>
        <button type="button" onClick={insertTable} title="Insert Table" className={toolbarBtn}>
          <Table className="w-4 h-4" />
        </button>
        <div className="w-px h-5 bg-yellow-900/40 mx-1" />
        <button type="button" onClick={() => openLinkModal('internal')} title="Insert Internal AGUAA Link" className={toolbarBtn}>
          <Link2 className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => openLinkModal('external')} title="Insert External Link" className={toolbarBtn}>
          <ExternalLink className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => setInlineImgDialog(true)} title="Insert Inline Image & Caption" className={toolbarBtn}>
          <ImagePlus className="w-4 h-4" />
        </button>
        <div className="w-px h-5 bg-yellow-900/40 mx-1" />
        <button type="button" onClick={() => exec('undo')} title="Undo" className={toolbarBtn}>
          <Undo2 className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => exec('redo')} title="Redo" className={toolbarBtn}>
          <Redo2 className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => exec('removeFormat')} title="Remove Formatting" className={toolbarBtn}>
          <RemoveFormatting className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setSourceMode((m) => !m)}
          className={`ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            sourceMode
              ? 'bg-yellow-500 text-black'
              : 'bg-yellow-950/60 border border-yellow-700/40 text-yellow-300 hover:bg-yellow-900/40'
          }`}
        >
          {sourceMode ? <Eye className="w-3.5 h-3.5" /> : <Code2 className="w-3.5 h-3.5" />}
          <span>{sourceMode ? 'Visual Mode' : 'HTML Source'}</span>
        </button>
      </div>

      {/* Editor Canvas (High-Contrast Warm Ivory Editorial Paper for Comfortable Authoring) */}
      {sourceMode ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={18}
          spellCheck={false}
          aria-label="Article HTML source editor"
          className="w-full p-5 bg-[#0e0306] text-amber-100 font-mono text-sm focus:outline-none min-h-[420px] resize-y"
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          lang={language}
          onInput={emitEditorHtml}
          onBlur={emitEditorHtml}
          aria-label="Rich text article content editor"
          className="aguaa-prose p-5 sm:p-7 bg-[#FFF8ED] min-h-[420px] max-h-[680px] overflow-y-auto focus:outline-none"
          style={
            language === 'hi'
              ? { fontFamily: "'Noto Sans Devanagari', 'Mukta', sans-serif" }
              : undefined
          }
        />
      )}

      {/* Footer Word Count & Reading Time Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#1d070e] border-t border-yellow-900/30 text-xs text-amber-200/80">
        <span>Supports English &amp; Hindi (Devanagari) editorial writing</span>
        <span className="font-semibold text-yellow-300 tabular-nums">
          {wordCount.toLocaleString()} words · ~{readingTime} min read
        </span>
      </div>

      {/* Link Insertion Modal */}
      {linkDialog && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-4">
          <form
            onSubmit={confirmLink}
            className="w-full max-w-md rounded-2xl bg-[#1a060d] border border-yellow-700/40 p-5 space-y-4 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-yellow-300">
                {linkDialog === 'internal' ? 'Insert Internal AGUAA Link' : 'Insert External Link'}
              </h3>
              <button type="button" onClick={() => setLinkDialog(null)} className="text-gray-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            {linkDialog === 'internal' && (
              <div>
                <label className="block text-xs text-amber-200/80 mb-1">Quick AGUAA Pages</label>
                <select
                  value={linkUrl}
                  onChange={(e) => {
                    const found = INTERNAL_LINKS.find((l) => l.url === e.target.value);
                    setLinkUrl(e.target.value);
                    if (found && !linkText.trim()) setLinkText(found.label);
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-[#100307] border border-yellow-900/50 text-sm text-white"
                >
                  {INTERNAL_LINKS.map((l) => (
                    <option key={l.url} value={l.url}>
                      {l.label} ({l.url})
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="block text-xs text-amber-200/80 mb-1">Link Text</label>
              <input
                type="text"
                value={linkText}
                onChange={(e) => setLinkText(e.target.value)}
                placeholder="e.g. Create your free biodata"
                className="w-full px-3 py-2 rounded-xl bg-[#100307] border border-yellow-900/50 text-sm text-white"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-amber-200/80 mb-1">Target URL</label>
              <input
                type="text"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder={linkDialog === 'internal' ? '/create' : 'https://example.com'}
                className="w-full px-3 py-2 rounded-xl bg-[#100307] border border-yellow-900/50 text-sm text-white"
                required
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setLinkDialog(null)} className="px-4 py-2 rounded-xl text-xs text-gray-300 hover:bg-white/5">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-yellow-500 text-black text-xs font-bold hover:bg-yellow-400">
                Insert Link
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Inline Image & Caption Modal */}
      {inlineImgDialog && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-4">
          <form
            onSubmit={confirmInlineImage}
            className="w-full max-w-md rounded-2xl bg-[#1a060d] border border-yellow-700/40 p-5 space-y-4 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-yellow-300">Insert Inline Image</h3>
              <button type="button" onClick={() => setInlineImgDialog(false)} className="text-gray-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleInlineFileUpload(e.target.files?.[0])}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingInline}
                className="w-full py-2.5 px-4 rounded-xl border border-dashed border-yellow-600/50 text-xs font-medium text-yellow-300 hover:bg-yellow-900/20"
              >
                {uploadingInline ? 'Uploading to Cloudinary…' : 'Upload Image File (JPG/PNG/WebP)'}
              </button>
              {uploadErr && <p className="text-xs text-red-300 mt-1">{uploadErr}</p>}
            </div>
            <div>
              <label className="block text-xs text-amber-200/80 mb-1">Or Image URL</label>
              <input
                type="text"
                value={inlineImgUrl}
                onChange={(e) => setInlineImgUrl(e.target.value)}
                placeholder="https://... or /blog/..."
                className="w-full px-3 py-2 rounded-xl bg-[#100307] border border-yellow-900/50 text-sm text-white"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-amber-200/80 mb-1">Alt Text (Required for SEO)</label>
              <input
                type="text"
                value={inlineImgAlt}
                onChange={(e) => setInlineImgAlt(e.target.value)}
                placeholder="Describe what the photo shows"
                className="w-full px-3 py-2 rounded-xl bg-[#100307] border border-yellow-900/50 text-sm text-white"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-amber-200/80 mb-1">Caption (Optional)</label>
              <input
                type="text"
                value={inlineImgCaption}
                onChange={(e) => setInlineImgCaption(e.target.value)}
                placeholder="Optional editorial caption"
                className="w-full px-3 py-2 rounded-xl bg-[#100307] border border-yellow-900/50 text-sm text-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setInlineImgDialog(false)} className="px-4 py-2 rounded-xl text-xs text-gray-300 hover:bg-white/5">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-yellow-500 text-black text-xs font-bold hover:bg-yellow-400">
                Insert Image
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
