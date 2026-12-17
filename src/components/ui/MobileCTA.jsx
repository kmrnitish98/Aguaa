import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X, Sparkles } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const DISMISS_KEY = 'aguaa_mobile_cta_dismissed';

/**
 * MobileCTA — lightweight sticky bottom CTA bar on mobile.
 * - On Homepage: appears only after scrolling past the hero (and doesn't overlap Help button).
 * - On other public pages: appears after a brief delay for logged-out users unless dismissed.
 * - Hidden on desktop (md+) and on auth/create/edit/admin/preview pages.
 */
const MobileCTA = () => {
  const { pathname } = useLocation();
  const { currentUser, loading } = useAuth();
  const [readyForPath, setReadyForPath] = useState(null);
  const [dismissed, setDismissed] = useState(() =>
    Boolean(typeof window !== 'undefined' && localStorage.getItem(DISMISS_KEY))
  );
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  const isHome = pathname === '/';
  const hiddenRoutes = ['/signup', '/login', '/forgot-password', '/reset-password', '/verify-email', '/templates', '/create', '/dashboard'];
  const isHiddenRoute =
    hiddenRoutes.includes(pathname) ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/edit') ||
    pathname.startsWith('/preview');

  useEffect(() => {
    if (!isHome) return;
    const onScroll = () => setScrolledPastHero(window.scrollY > 560);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHome]);

  useEffect(() => {
    if (dismissed || loading || currentUser || isHiddenRoute || isHome) return;
    const t = setTimeout(() => setReadyForPath(pathname), 1200);
    return () => clearTimeout(t);
  }, [dismissed, loading, currentUser, isHiddenRoute, isHome, pathname]);

  const visible = isHome || readyForPath === pathname;
  const isShown = !dismissed && !loading && !currentUser && !isHiddenRoute && visible && (!isHome || scrolledPastHero);

  useEffect(() => {
    document.body.classList.toggle('aguaa-sticky-cta-active', isShown);
    return () => document.body.classList.remove('aguaa-sticky-cta-active');
  }, [isShown]);

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, '1');
    setDismissed(true);
  };

  if (!isShown) return null;

  return (
    <div
      data-mobile-cta="true"
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden transition-transform duration-300"
      style={{
        background: 'rgba(26, 6, 13, 0.96)',
        borderTop: '1px solid rgba(212,160,23,0.35)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        boxShadow: '0 -8px 28px rgba(0,0,0,0.45)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      <div className="flex items-center gap-2.5 px-3.5 py-2.5">
        <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-yellow-900/30 border border-yellow-700/40 flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-yellow-400" aria-hidden="true" />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-white text-sm font-semibold leading-tight truncate">
            Create your free biodata
          </p>
          <p className="text-amber-200/90 text-xs truncate">
            Free PDF · Private by default
          </p>
        </div>

        <Link
          to={currentUser ? '/create' : '/signup?redirect=%2Fcreate'}
          onClick={() => {
            if (!isHome) dismiss();
          }}
          className="flex-shrink-0 inline-flex items-center justify-center min-h-10 px-3.5 py-2 rounded-xl text-xs font-bold
                     bg-gradient-to-r from-[#d69c18] to-[#ffcf39] text-[#280b14]
                     hover:brightness-105 transition-all shadow-[0_0_16px_rgba(212,160,23,0.35)]
                     focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
        >
          Create Biodata
        </Link>

        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss bottom bar"
          className="flex-shrink-0 w-10 h-10 -mr-1.5 rounded-full flex items-center justify-center text-gray-300 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
        >
          <span className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center">
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </button>
      </div>
    </div>
  );
};

export default MobileCTA;
