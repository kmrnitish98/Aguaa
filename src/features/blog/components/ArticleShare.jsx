import React, { useState } from 'react';
import { Check, Copy, MessageCircle, Share2 } from 'lucide-react';

export default function ArticleShare({ title, url, language = 'en' }) {
  const [copied, setCopied] = useState(false);

  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : 'https://myaguaa.in/blog');
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${title}\n${shareUrl}`)}`;
  const supportsWebShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      /* fallback ignored */
    }
  };

  const handleNativeShare = async () => {
    if (!supportsWebShare) return;
    try {
      await navigator.share({ title, url: shareUrl });
    } catch {
      /* user cancelled share dialog */
    }
  };

  return (
    <div className="no-print flex flex-wrap items-center justify-between gap-3 py-5 px-5 rounded-2xl bg-[#F8EEDF] border border-[#D4A34A]/40">
      <span className="text-sm font-semibold text-[#35101D]">
        {language === 'hi' ? 'परिवार और मित्रों के साथ साझा करें:' : 'Share with family & friends:'}
      </span>

      <div className="flex flex-wrap items-center gap-2.5">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#166534] hover:bg-[#14532d] text-white text-xs sm:text-sm font-semibold transition-colors min-h-[40px]"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-[#FFF8ED] border border-[#D4A34A]/50 text-[#35101D] text-xs sm:text-sm font-semibold transition-colors min-h-[40px]"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              <span>{language === 'hi' ? 'लिंक कॉपी हुआ' : 'Link Copied'}</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-[#781D3D]" aria-hidden="true" />
              <span>{language === 'hi' ? 'लिंक कॉपी करें' : 'Copy Link'}</span>
            </>
          )}
        </button>

        {supportsWebShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5E142D] hover:bg-[#781D3D] text-[#FFF8ED] text-xs sm:text-sm font-semibold transition-colors min-h-[40px]"
          >
            <Share2 className="w-4 h-4" aria-hidden="true" />
            <span>{language === 'hi' ? 'शेयर' : 'Share'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
