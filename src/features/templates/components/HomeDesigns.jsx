import { Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ZoomIn, X } from 'lucide-react';
import { selectedDesign, creationRoute } from '@/utils/creationRoute';
import { TEMPLATE_COMPONENTS } from '@/constants/templates';
import { getSampleBiodataForTemplate } from '@/constants/sampleBiodatas';

const choices = ['default', 'floral-wedding', 'royal-gold', 'elegant-minimal']
  .map(selectedDesign)
  .filter(Boolean);

const serif = { fontFamily: '"Cormorant Garamond", Georgia, serif' };

function ScaledTemplateThumbnail({ templateId, active }) {
  const frameRef = useRef(null);
  const [scale, setScale] = useState(0.28);
  const TemplateComponent = TEMPLATE_COMPONENTS[templateId] || TEMPLATE_COMPONENTS.default;
  const sampleData = getSampleBiodataForTemplate(templateId);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return undefined;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / 794);
    };
    update();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={frameRef}
      aria-hidden="true"
      className="relative w-full aspect-[794/1123] overflow-hidden rounded bg-[#140508] shadow-md text-left"
    >
      {active ? (
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center bg-[#230c14] text-xs font-medium text-[#efcd92]">
              Loading preview…
            </div>
          }
        >
          <div
            style={{
              width: '794px',
              height: '1123px',
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
              overflow: 'hidden',
              pointerEvents: 'none',
              userSelect: 'none',
            }}
          >
            <TemplateComponent biodata={sampleData} />
          </div>
        </Suspense>
      ) : (
        <div className="flex h-full w-full flex-col justify-between bg-[#2a0e19] p-4 text-[#f5ead0]">
          <div className="h-3 w-20 rounded bg-[#d4a017]/30" />
          <div className="mx-auto h-16 w-14 rounded border border-[#d4a017]/40 bg-[#431526]" />
          <div className="space-y-1.5">
            <div className="h-2.5 w-3/4 rounded bg-[#d4a017]/25" />
            <div className="h-2 w-1/2 rounded bg-white/15" />
          </div>
        </div>
      )}
    </div>
  );
}

function ScaledTemplateModalBody({ templateId }) {
  const viewportRef = useRef(null);
  const contentRef = useRef(null);
  const [modalScale, setModalScale] = useState(0.9);
  const [contentHeight, setContentHeight] = useState(1123);

  const TemplateComponent = TEMPLATE_COMPONENTS[templateId] || TEMPLATE_COMPONENTS.default;
  const sampleData = getSampleBiodataForTemplate(templateId);

  useEffect(() => {
    const measure = () => {
      if (viewportRef.current) {
        const w = Math.max(240, viewportRef.current.clientWidth - 24);
        setModalScale(Math.min(1, w / 794));
      }
      if (contentRef.current) {
        setContentHeight(Math.max(1123, contentRef.current.scrollHeight || 1123));
      }
    };
    measure();
    const t = setTimeout(measure, 250);
    window.addEventListener('resize', measure);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', measure);
    };
  }, [templateId]);

  return (
    <div ref={viewportRef} className="flex w-full justify-center bg-[#12070a] p-3 sm:p-5 overflow-x-hidden">
      <div
        style={{
          width: `${Math.round(794 * modalScale)}px`,
          height: `${Math.round(contentHeight * modalScale)}px`,
          position: 'relative',
        }}
      >
        <div
          ref={contentRef}
          className="rounded-sm shadow-2xl overflow-hidden"
          style={{
            width: '794px',
            transform: `scale(${modalScale})`,
            transformOrigin: 'top left',
          }}
        >
          <Suspense
            fallback={
              <div className="flex h-[680px] w-[794px] items-center justify-center bg-[#1a080d] text-sm text-[#f0c040]">
                Rendering template…
              </div>
            }
          >
            <TemplateComponent biodata={sampleData} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

export default function HomeDesigns({ user }) {
  const sectionRef = useRef(null);
  const dialogRef = useRef(null);
  const lastTriggerRef = useRef(null);
  const [design, setDesign] = useState(null);
  const [shouldRenderThumbnails, setShouldRenderThumbnails] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldRenderThumbnails(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldRenderThumbnails(true);
          io.disconnect();
        }
      },
      { rootMargin: '450px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const openPreview = (item, buttonEl) => {
    lastTriggerRef.current = buttonEl || null;
    setShouldRenderThumbnails(true);
    setDesign(item);
    if (dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }
  };

  const closePreview = () => {
    if (dialogRef.current?.open) dialogRef.current.close();
    setDesign(null);
    lastTriggerRef.current?.focus();
  };

  return (
    <section
      ref={sectionRef}
      id="designs"
      aria-labelledby="design-title"
      className="scroll-mt-20 bg-[#fff8ed] text-[#451329] py-10 lg:py-16 selection:bg-[#efcd92] selection:text-black"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs uppercase font-semibold tracking-[0.18em] text-[#8e5321]">Sample biodatas</p>
            <h2 id="design-title" style={serif} className="mt-1.5 text-3xl sm:text-4xl lg:text-5xl font-semibold">
              Choose your design
            </h2>
            <p lang="hi" className="mt-1.5 text-sm sm:text-base text-[#67414a]">
              बड़ा करके देखें और अपनी पसंद का डिज़ाइन चुनें।
            </p>
          </div>
          <Link to="/templates" className="inline-flex items-center gap-2 min-h-11 font-semibold text-[#791a37] hover:underline">
            All templates <ArrowRight size={17} />
          </Link>
        </div>

        <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {choices.map((item) => {
            const sample = getSampleBiodataForTemplate(item.id);
            return (
              <li
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-[#e7d5bc] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#c99b52] hover:shadow-md"
              >
                <button
                  type="button"
                  aria-label={`Preview ${item.name} template (${sample.personalInfo.fullName})`}
                  onClick={(e) => openPreview(item, e.currentTarget)}
                  className="relative bg-[#f0e3d2] p-2 sm:p-3.5 focus-visible:outline-offset-[-4px] text-left cursor-pointer"
                >
                  <ScaledTemplateThumbnail templateId={item.id} active={shouldRenderThumbnails} />
                  <span className="absolute bottom-3 right-3 sm:bottom-5 sm:right-5 rounded-full bg-[#381421]/95 p-2 text-white shadow-md transition-transform group-hover:scale-105">
                    <ZoomIn size={16} />
                  </span>
                </button>
                <div className="flex grow flex-col justify-between gap-2 p-2.5 sm:p-4 text-center">
                  <div>
                    <h3 className="font-semibold text-sm sm:text-base text-[#451329]">{item.name}</h3>
                    <p className="text-[11px] sm:text-xs text-[#67414a] truncate">
                      {sample.personalInfo.fullName}
                    </p>
                  </div>
                  <Link
                    to={creationRoute(user, item.id)}
                    aria-label={`Use ${item.name}`}
                    className="flex min-h-11 items-center justify-center rounded-lg bg-[#651730] px-2 text-white text-xs sm:text-sm font-semibold hover:bg-[#451024] transition-colors"
                  >
                    Use template
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <dialog
        ref={dialogRef}
        aria-label={design ? `${design.name} sample biodata preview` : 'Sample biodata preview'}
        className="m-auto w-[95vw] max-w-[840px] max-h-[90dvh] overflow-auto overscroll-contain rounded-xl bg-[#12070a] p-0 text-white backdrop:bg-black/80"
        onClose={() => {
          setDesign(null);
          lastTriggerRef.current?.focus();
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) closePreview();
        }}
      >
        {design && (
          <div key={design.id}>
            <div className="sticky top-0 z-20 flex items-center justify-between gap-2 bg-[#3b1120] px-3 py-2 text-sm text-white border-b border-[#d4a017]/30">
              <span className="font-medium truncate pl-1">
                {design.name} · {getSampleBiodataForTemplate(design.id).personalInfo.fullName}
              </span>
              <Link
                className="ml-auto whitespace-nowrap rounded-lg bg-[#ffda87] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#391121] hover:bg-[#f0c040]"
                to={creationRoute(user, design.id)}
              >
                Use template
              </Link>
              <button
                type="button"
                aria-label="Close preview"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg hover:bg-white/10"
                onClick={closePreview}
              >
                <X size={20} />
              </button>
            </div>
            <ScaledTemplateModalBody templateId={design.id} />
          </div>
        )}
      </dialog>
    </section>
  );
}
