import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ToastContainer } from '@/components/ui/Toast';
import MobileCTA from '@/components/ui/MobileCTA';
import ErrorBoundary from '@/components/ui/ErrorBoundary';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProtectedRoute from '@/app/router/ProtectedRoute';

// ── Scroll Restoration ────────────────────────────────────────────────────────
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = hash.slice(1);
      const tryScroll = () => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return true;
        }
        return false;
      };
      if (!tryScroll()) {
        const timer = setTimeout(tryScroll, 250);
        return () => clearTimeout(timer);
      }
      return undefined;
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    return undefined;
  }, [pathname, hash]);
  return null;
};

// ── Lazy page imports ─────────────────────────────────────────────────────────
const HomePage               = lazy(() => import('@/features/home/pages/HomePage'));
const ExplorePage            = lazy(() => import('@/features/explore/pages/ExplorePage'));
const TemplatesPage          = lazy(() => import('@/features/templates/pages/TemplatesPage'));
const ProfilePage            = lazy(() => import('@/features/profiles/pages/ProfilePage'));
const DashboardPage          = lazy(() => import('@/features/dashboard/pages/DashboardPage'));
const CreateBiodataPage      = lazy(() => import('@/features/biodata/pages/CreateBiodataPage'));
const EditBiodataPage        = lazy(() => import('@/features/biodata/pages/EditBiodataPage'));
const TemplatePreviewPage    = lazy(() => import('@/features/biodata/pages/TemplatePreviewPage'));

const LoginPage              = lazy(() => import('@/features/auth/pages/LoginPage'));
const SignupPage             = lazy(() => import('@/features/auth/pages/SignupPage'));
const ForgotPasswordPage     = lazy(() => import('@/features/auth/pages/ForgotPasswordPage'));
const ResetPasswordPage      = lazy(() => import('@/features/auth/pages/ResetPasswordPage'));
const VerifyEmailPage        = lazy(() => import('@/features/auth/pages/VerifyEmailPage'));

const AboutPage              = lazy(() => import('@/features/support/pages/AboutPage'));
const ContactPage            = lazy(() => import('@/features/support/pages/ContactPage'));
const BlogPage               = lazy(() => import('@/features/blog/pages/BlogPage'));
const BlogDetailPage         = lazy(() => import('@/features/blog/pages/BlogDetailPage'));
const GalleryPage            = lazy(() => import('@/features/blog/pages/GalleryPage'));

const PricingPage            = lazy(() => import('@/pages/legal/PricingPage'));
const PrivacyPage            = lazy(() => import('@/pages/legal/PrivacyPage'));
const TermsPage              = lazy(() => import('@/pages/legal/TermsPage'));
const RefundPage             = lazy(() => import('@/pages/legal/RefundPage'));
const NotFoundPage           = lazy(() => import('@/pages/errors/NotFoundPage'));
const ServerErrorPage        = lazy(() => import('@/pages/errors/ServerErrorPage'));

// ── Landing pages (SEO Target Keywords) ───────────────────────────────────────
const HindiBiodataPage       = lazy(() => import('@/pages/landing/HindiBiodataPage'));
const MuslimBiodataPage      = lazy(() => import('@/pages/landing/MuslimBiodataPage'));
const BiodataFormatPage      = lazy(() => import('@/pages/landing/BiodataFormatPage'));
const BiodataPdfDownloadPage = lazy(() => import('@/pages/landing/BiodataPdfDownloadPage'));
const RegionalBiodataPage    = lazy(() => import('@/pages/landing/RegionalBiodataPage'));

// ── Admin pages ───────────────────────────────────────────────────────────────
const AdminRoute             = lazy(() => import('@/app/router/AdminRoute'));
const AdminLayout            = lazy(() => import('@/features/admin/layout/AdminLayout'));
const AdminDashboardPage     = lazy(() => import('@/features/admin/pages/AdminDashboardPage'));
const AdminUsersPage         = lazy(() => import('@/features/admin/pages/AdminUsersPage'));
const AdminBiodatasPage      = lazy(() => import('@/features/admin/pages/AdminBiodatasPage'));
const AdminGalleryPage       = lazy(() => import('@/features/admin/pages/AdminGalleryPage'));
const AdminMessagesPage      = lazy(() => import('@/features/admin/pages/AdminMessagesPage'));
const AdminTemplatesPage     = lazy(() => import('@/features/admin/pages/AdminTemplatesPage'));
const AdminSettingsPage      = lazy(() => import('@/features/admin/pages/AdminSettingsPage'));
const AdminBlogsPage         = lazy(() => import('@/features/admin/blog/pages/AdminBlogsPage'));
const CreateBlogPage         = lazy(() => import('@/features/admin/blog/pages/CreateBlogPage'));
const EditBlogPage           = lazy(() => import('@/features/admin/blog/pages/EditBlogPage'));
const AdminReviewsPage       = lazy(() => import('@/features/admin/reviews/pages/AdminReviewsPage'));

const PageLoader = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-[#0d0000]">
    <div className="w-12 h-12 border-4 border-[#d4a017] border-t-transparent rounded-full animate-spin" />
    <p className="mt-4 text-[#d4a017] font-medium tracking-widest text-sm uppercase">Loading…</p>
  </div>
);

const NavbarConditional = () => {
  const { pathname } = useLocation();
  if (pathname.startsWith('/admin')) return null;
  return <Navbar />;
};

const FooterConditional = () => {
  const { pathname } = useLocation();
  if (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/preview') ||
    pathname.startsWith('/edit') ||
    pathname === '/create'
  ) {
    return null;
  }
  return <Footer />;
};

export default function AppRouter() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <NavbarConditional />
      <ToastContainer />
      <MobileCTA />

      <Suspense fallback={<PageLoader />}>
        <ErrorBoundary level="route">
          <Routes>
            {/* ── Public ── */}
            <Route path="/"                            element={<HomePage />} />
            <Route path="/hindi-biodata-maker"         element={<HindiBiodataPage />} />
            <Route path="/muslim-marriage-biodata"     element={<MuslimBiodataPage />} />
            <Route path="/biodata-format-for-marriage" element={<BiodataFormatPage />} />
            <Route path="/biodata-pdf-download"        element={<BiodataPdfDownloadPage />} />
            <Route path="/bihar-up-shaadi-biodata"     element={<RegionalBiodataPage />} />
            <Route path="/templates"                   element={<TemplatesPage />} />
            <Route path="/gallery"                     element={<GalleryPage />} />
            <Route path="/blog"                        element={<BlogPage />} />
            <Route path="/blog/:slug"                  element={<BlogDetailPage />} />
            <Route path="/about"                       element={<AboutPage />} />
            <Route path="/pricing"                     element={<PricingPage />} />
            <Route path="/privacy"                     element={<PrivacyPage />} />
            <Route path="/terms"                       element={<TermsPage />} />
            <Route path="/refund"                      element={<RefundPage />} />
            <Route path="/contact"                     element={<ContactPage />} />
            <Route path="/explore"                     element={<ExplorePage />} />
            <Route path="/profile/:id"                 element={<ProfilePage />} />

            {/* ── Auth ── */}
            <Route path="/login"                       element={<LoginPage />} />
            <Route path="/signup"                      element={<SignupPage />} />
            <Route path="/forgot-password"             element={<ForgotPasswordPage />} />
            <Route path="/reset-password"              element={<ResetPasswordPage />} />
            <Route path="/verify-email"                element={<VerifyEmailPage />} />

            {/* ── Protected ── */}
            <Route path="/create" element={<ProtectedRoute><CreateBiodataPage /></ProtectedRoute>} />
            <Route path="/edit/:id" element={<ProtectedRoute><EditBiodataPage /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/preview/:biodataId/:templateId" element={<ProtectedRoute><TemplatePreviewPage /></ProtectedRoute>} />
            <Route path="/preview/:biodataId" element={<ProtectedRoute><TemplatePreviewPage /></ProtectedRoute>} />

            {/* ── Error pages ── */}
            <Route path="/500" element={<ServerErrorPage />} />

            {/* ── Admin ── */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              }
            >
              <Route index            element={<AdminDashboardPage />} />
              <Route path="users"     element={<AdminUsersPage />} />
              <Route path="biodatas"  element={<AdminBiodatasPage />} />
              <Route path="gallery"   element={<AdminGalleryPage />} />
              <Route path="messages"  element={<AdminMessagesPage />} />
              <Route path="templates"        element={<AdminTemplatesPage />} />
              <Route path="settings"         element={<AdminSettingsPage />} />
              <Route path="blogs"            element={<AdminBlogsPage />} />
              <Route path="blogs/new"        element={<CreateBlogPage />} />
              <Route path="blogs/categories" element={<AdminBlogsPage initialTab="categories" />} />
              <Route path="blogs/:id/edit"   element={<EditBlogPage />} />
              <Route path="reviews"          element={<AdminReviewsPage />} />
            </Route>

            {/* ── 404 Catch-all ── */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </ErrorBoundary>
      </Suspense>

      <FooterConditional />
    </BrowserRouter>
  );
}
