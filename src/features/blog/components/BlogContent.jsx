import React from 'react';
import { ChevronDown, HelpCircle, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function BlogContent({ html = '', language = 'en', faqItems = [], tags = [] }) {
  const isHindi = language === 'hi';

  return (
    <div>
      {/* Sanitized Semantic Article Content */}
      <div
        lang={language}
        className="aguaa-prose"
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {/* Article-specific FAQs */}
      {faqItems?.length > 0 && (
        <section
          aria-label={isHindi ? 'अक्सर पूछे जाने वाले प्रश्न' : 'Frequently Asked Questions'}
          className="mt-10 pt-8 border-t border-[#D4A34A]/35"
        >
          <div className="flex items-center gap-2 mb-4">
            <HelpCircle className="w-5 h-5 text-[#781D3D]" aria-hidden="true" />
            <h2
              className="text-2xl sm:text-3xl font-bold text-[#35101D]"
              style={{
                fontFamily: isHindi
                  ? "'Noto Sans Devanagari', 'Playfair Display', Georgia, serif"
                  : "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
              }}
            >
              {isHindi ? 'अक्सर पूछे जाने वाले प्रश्न (FAQ)' : 'Frequently Asked Questions'}
            </h2>
          </div>

          <div className="space-y-3">
            {faqItems.map((item, idx) => (
              <details
                key={idx}
                className="group rounded-2xl bg-[#FFF8ED] border border-[#D4A34A]/40 overflow-hidden"
              >
                <summary className="flex items-center justify-between gap-3 px-5 py-4 cursor-pointer font-semibold text-[#35101D] text-base list-none min-h-[52px]">
                  <span lang={language}>{item.question}</span>
                  <ChevronDown
                    className="w-4 h-4 text-[#781D3D] transition-transform duration-200 group-open:rotate-180 flex-shrink-0"
                    aria-hidden="true"
                  />
                </summary>
                <div
                  lang={language}
                  className="px-5 pb-4 pt-1 text-[15px] sm:text-base text-[#4a2b36] leading-relaxed border-t border-[#D4A34A]/20"
                >
                  {item.answer}
                </div>
              </details>
            ))}
          </div>
        </section>
      )}

      {/* Tags strip */}
      {tags?.length > 0 && (
        <div className="mt-8 pt-6 border-t border-[#F8EEDF] flex flex-wrap items-center gap-2 no-print">
          <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#6b4855] mr-1">
            <Tag className="w-3.5 h-3.5 text-[#781D3D]" aria-hidden="true" />
            <span>{isHindi ? 'विषय:' : 'Topics:'}</span>
          </span>
          {tags.map((tag) => (
            <Link
              key={tag}
              to={`/blog?search=${encodeURIComponent(tag)}`}
              className="px-3 py-1 rounded-full bg-[#F8EEDF] hover:bg-[#5E142D] text-[#5E142D] hover:text-[#FFF8ED] border border-[#D4A34A]/35 text-xs font-medium transition-colors"
            >
              {tag}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
