import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ToastContainer } from './components/ui/Toast';
import MobileCTA from './components/ui/MobileCTA';
import ErrorBoundary from './components/ui/ErrorBoundary';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ProtectedRoute from './components/layout/ProtectedRoute';
import { GOOGLE_CLIENT_ID } from './config/env';
import { CACHE } from './constants/limits';

// ── Lazy page imports ──────────────────────────────────────────────────────────
const HomePage            = lazy(() => import('./pages/HomePage'));
const LoginPage           = lazy(() => import('./pages/LoginPage'));
const SignupPage          = lazy(() => import('./pages/SignupPage'));
const ForgotPasswordPage  = lazy(() => import('./pages/ForgotPasswordPage'));
const ResetPasswordPage   = lazy(() => import('./pages/ResetPasswordPage'));
const VerifyEmailPage     = lazy(() => import('./pages/VerifyEmailPage'));
const CreateBiodataPage   = lazy(() => import('./pages/CreateBiodataPage'));
const EditBiodataPage     = lazy(() => import('./pages/EditBiodataPage'));
const ProfilePage         = lazy(() => import('./pages/ProfilePage'));
const TemplatePreviewPage = lazy(() => import('./pages/TemplatePreviewPage'));
const DashboardPage       = lazy(() => import('./pages/DashboardPage'));
const TemplatesPage       = lazy(() => import('./pages/TemplatesPage'));
const GalleryPage         = lazy(() => import('./pages/GalleryPage'));
const AboutPage           = lazy(() => import('./pages/AboutPage'));
const PricingPage         = lazy(() => import('./pages/PricingPage'));
const PrivacyPage         = lazy(() => import('./pages/PrivacyPage'));
const TermsPage           = lazy(() => import('./pages/TermsPage'));
const RefundPage          = lazy(() => import('./pages/RefundPage'));
const ContactPage         = lazy(() => import('./pages/ContactPage'));
const ExplorePage         = lazy(() => import('./pages/ExplorePage'));
const NotFoundPage        = lazy(() => import('./pages/NotFoundPage'));
const ServerErrorPage     = lazy(() => import('./pages/ServerErrorPage'));

// ── Landing pages (SEO Target Keywords) ─────────────────────────────────────────
const HindiBiodataPage       = lazy(() => import('./pages/landing/HindiBiodataPage'));
const MuslimBiodataPage      = lazy(() => import('./pages/landing/MuslimBiodataPage'));
const BiodataFormatPage      = lazy(() => import('./pages/landing/BiodataFormatPage'));
const BiodataPdfDownloadPage = lazy(() => import('./pages/landing/BiodataPdfDownloadPage'));
const RegionalBiodataPage    = lazy(() => import('./pages/landing/RegionalBiodataPage'));

// ── Admin pages ────────────────────────────────────────────────────────────────
const AdminLayout          = lazy(() => import('./pages/admin/AdminLayout'));
const AdminDashboardPage   = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminUsersPage       = lazy(() => import('./pages/admin/AdminUsersPage'));
const AdminBiodatasPage    = lazy(() => import('./pages/admin/AdminBiodatasPage'));
const AdminGalleryPage     = lazy(() => import('./pages/admin/AdminGalleryPage'));
const AdminMessagesPage    = lazy(() => import('./pages/admin/AdminMessagesPage'));
const AdminTemplatesPage   = lazy(() => import('./pages/admin/AdminTemplatesPage'));
const AdminSettingsPage    = lazy(() => import('./pages/admin/AdminSettingsPage'));
const AdminRoute           = lazy(() => import('./pages/admin/AdminRoute'));

// ── Page transition loader ────────────────────────────────────────────────────
const PageLoader = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-[#0d0000]">
    <div className="w-12 h-12 border-4 border-[#d4a017] border-t-transparent rounded-full animate-spin" />
    <p className="mt-4 text-[#d4a017] font-medium tracking-widest text-sm uppercase">Loading…</p>
  </div>
);

// ── Conditional Navbar & Footer ───────────────────────────────────────────────
const NavbarConditional = () => {
  const location = useLocation();
  // Hide main navbar on all /admin paths
  if (location.pathname.startsWith('/admin')) return null;
  return <Navbar />;
};

const FooterConditional = () => {
  const location = useLocation();
  // Hide footer on admin, creation/edit flows, and print preview
  if (
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/preview') ||
    location.pathname.startsWith('/edit') ||
    location.pathname === '/create'
  ) {
    return null;
  }
  return <Footer />;
};


// ── QueryClient ───────────────────────────────────────────────────────────────
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: CACHE.PUBLIC_BIODATAS_STALE_MS,
      gcTime:    CACHE.GC_TIME_MS,
      retry: 1,
    },
  },
});

// ── App ───────────────────────────────────────────────────────────────────────
function App() {
  const googleClientId = GOOGLE_CLIENT_ID;

  return (
    <ErrorBoundary level="app">
      <QueryClientProvider client={queryClient}>
        <GoogleOAuthProvider clientId={googleClientId}>
          <AuthProvider>
            <ToastProvider>
              <LanguageProvider>
              <BrowserRouter>
                <NavbarConditional />
                {/* Toast container — always visible, portal-like fixed position */}
                <ToastContainer />
                {/* Mobile sticky CTA — logged-out users only, md breakpoint hides it */}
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
                      <Route path="/about"             element={<AboutPage />} />
                      <Route path="/pricing"           element={<PricingPage />} />
                      <Route path="/privacy"           element={<PrivacyPage />} />
                      <Route path="/terms"             element={<TermsPage />} />
                      <Route path="/refund"            element={<RefundPage />} />
                      <Route path="/contact"           element={<ContactPage />} />
                      <Route path="/explore"           element={<ExplorePage />} />
                      <Route path="/profile/:id"       element={<ProfilePage />} />

                      {/* ── Auth ── */}
                      <Route path="/login"             element={<LoginPage />} />
                      <Route path="/signup"            element={<SignupPage />} />
                      <Route path="/forgot-password"   element={<ForgotPasswordPage />} />
                      <Route path="/reset-password"    element={<ResetPasswordPage />} />
                      <Route path="/verify-email"      element={<VerifyEmailPage />} />

                      {/* ── Protected ── */}
                      <Route path="/create"   element={<ProtectedRoute><CreateBiodataPage /></ProtectedRoute>} />
                      <Route path="/edit/:id" element={<ProtectedRoute><EditBiodataPage /></ProtectedRoute>} />
                      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                      <Route path="/preview/:biodataId/:templateId" element={<ProtectedRoute><TemplatePreviewPage /></ProtectedRoute>} />
                      <Route path="/preview/:biodataId" element={<ProtectedRoute><TemplatePreviewPage /></ProtectedRoute>} />

                      {/* ── Error pages ── */}
                      <Route path="/500" element={<ServerErrorPage />} />

                      {/* ── Admin — own layout, own sidebar, no main Navbar ── */}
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
                        <Route path="templates" element={<AdminTemplatesPage />} />
                        <Route path="settings"  element={<AdminSettingsPage />} />
                      </Route>

                      {/* ── Catch-all 404 ── */}
                      <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                  </ErrorBoundary>
                </Suspense>
                {/* Global SEO-rich Footer across all public pages */}
                <FooterConditional />
              </BrowserRouter>
              </LanguageProvider>
            </ToastProvider>
          </AuthProvider>
        </GoogleOAuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
