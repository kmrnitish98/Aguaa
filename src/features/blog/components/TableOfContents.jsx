import React, { useEffect, useRef, useState } from 'react';
import { List, ChevronDown } from 'lucide-react';

const NAVBAR_OFFSET = 96;

export default function TableOfContents({ headings = [], language = 'en', variant = 'desktop' }) {
  const [activeId, setActiveId] = useState(() => headings[0]?.id || '');
  const [prevHeadings, setPrevHeadings] = useState(headings);
  const containerRef = useRef(null);

  if (prevHeadings !== headings) {
    setPrevHeadings(headings);
    setActiveId(headings[0]?.id || '');
  }

  useEffect(() => {
    if (!headings.length || typeof window === 'undefined') return undefined;

    let rafId = 0;

    const updateActiveHeading = () => {
      rafId = 0;
      const elements = headings
        .map((h) => ({ id: h.id, el: document.getElementById(h.id) }))
        .filter((item) => Boolean(item.el));

      if (!elements.length) return;

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;

      if (atBottom) {
        setActiveId(elements[elements.length - 1].id);
        return;
      }

      const probeLine = NAVBAR_OFFSET + 32;
      let current = elements[0].id;
      for (const item of elements) {
        if (item.el.getBoundingClientRect().top <= probeLine) {
          current = item.id;
        } else {
          break;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateActiveHeading);
      }
    };

    updateActiveHeading();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [headings]);

  // Keep active desktop TOC link visible inside its own scrollable box without moving page scroll
  useEffect(() => {
    if (variant !== 'desktop' || !activeId || !containerRef.current) return;
    const container = containerRef.current;
    const link = container.querySelector(`a[href="#${CSS.escape(activeId)}"]`);
    if (!link) return;

    const cRect = container.getBoundingClientRect();
    const lRect = link.getBoundingClientRect();
    if (lRect.top < cRect.top + 48) {
      container.scrollTop -= cRect.top + 48 - lRect.top;
    } else if (lRect.bottom > cRect.bottom - 12) {
      container.scrollTop += lRect.bottom - (cRect.bottom - 12);
    }
  }, [activeId, variant]);

  if (!headings.length) return null;

  const title = language === 'hi' ? 'लेख की विषय-सूची' : 'In This Article';

  const scrollToHeading = (e, id) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;
    const targetTop = target.getBoundingClientRect().top + window.scrollY - NAVBAR_OFFSET;
    window.scrollTo({
      top: Math.max(0, targetTop),
      behavior: 'smooth',
    });
    setActiveId(id);
  };

  if (variant === 'mobile') {
    return (
      <details className="lg:hidden mb-7 rounded-2xl bg-[#F8EEDF] border border-[#D4A34A]/45 overflow-hidden no-print">
        <summary className="flex items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none font-semibold text-sm text-[#35101D] list-none min-h-[48px]">
          <span className="inline-flex items-center gap-2">
            <List className="w-4 h-4 text-[#781D3D]" aria-hidden="true" />
            <span>{title}</span>
          </span>
          <ChevronDown className="w-4 h-4 text-[#781D3D]" aria-hidden="true" />
        </summary>
        <nav aria-label={title} className="px-4 pb-4 pt-1 border-t border-[#D4A34A]/25">
          <ol className="space-y-1.5 text-sm">
            {headings.map((h) => {
              const isActive = activeId === h.id;
              return (
                <li key={h.id} className={h.level === 3 ? 'pl-4' : ''}>
                  <a
                    href={`#${h.id}`}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(e) => scrollToHeading(e, h.id)}
                    className={`block py-1 hover:underline ${
                      isActive ? 'text-[#35101D] font-bold' : 'text-[#5E142D]'
                    }`}
                  >
                    {h.text}
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>
      </details>
    );
  }

  return (
    <div
      ref={containerRef}
      className="blog-table-of-contents rounded-2xl bg-white border border-[#D4A34A]/40 px-4 pb-4 pt-0 shadow-sm no-print"
    >
      <div className="sticky top-0 z-10 flex items-center gap-2 pt-4 pb-2.5 mb-2.5 bg-white border-b border-[#F8EEDF]">
        <List className="w-4 h-4 text-[#781D3D] flex-shrink-0" aria-hidden="true" />
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#35101D]">{title}</h2>
      </div>
      <nav aria-label={title}>
        <ol className="space-y-1.5 text-[13.5px]">
          {headings.map((h) => {
            const isActive = activeId === h.id;
            return (
              <li key={h.id} className={h.level === 3 ? 'pl-3.5' : ''}>
                <a
                  href={`#${h.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={(e) => scrollToHeading(e, h.id)}
                  className={`block py-1.5 px-2.5 rounded-r-lg border-l-2 transition-colors leading-snug ${
                    isActive
                      ? 'border-[#781D3D] bg-[#F8EEDF]/80 text-[#35101D] font-semibold'
                      : 'border-transparent text-[#6b4855] hover:text-[#35101D] hover:bg-[#FFF8ED]'
                  }`}
                >
                  {h.text}
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
