# AGUAA Routing & URL Reference

All routes are declared centrally in `frontend/src/constants/routes.js`, rendered by `frontend/src/app/router/AppRouter.jsx`, and constructed safely via `frontend/src/utils/routeBuilders.js`.

## Public Routes

| Route | Component | Notes |
| --- | --- | --- |
| `/` | `HomePage` | AGUAA homepage (`Pricing` intentionally omitted from navbar) |
| `/explore` | `ExplorePage` | Public biodata directory with URL-synced filters (`?page=`, `?search=`, `?caste=`, `?location=`) |
| `/templates` | `TemplatesPage` | Free & previewable wedding biodata templates |
| `/about` | `AboutPage` | About AGUAA |
| `/blog` | `BlogPage` | Marriage biodata guides and tips |
| `/gallery` | `GalleryPage` | Matrimonial portrait inspiration & gallery |
| `/contact` | `ContactPage` | Support & OTP-verified contact form |
| `/privacy` | `PrivacyPage` | Privacy Policy |
| `/terms` | `TermsPage` | Terms of Service |
| `/refund` | `RefundPage` | Refund Policy |
| `/pricing` | `PricingPage` | Direct URL pricing info (not linked in main navbar) |

## SEO Landing Routes (Pre-rendered to static HTML in `dist/`)

| Route | Target Audience / Topic |
| --- | --- |
| `/hindi-biodata-maker` | Hindi Shaadi biodata creation guide & entry CTA |
| `/biodata-format-for-marriage` | Marriage biodata format for boy & girl |
| `/biodata-pdf-download` | Free print-ready A4 biodata PDF guide |
| `/muslim-marriage-biodata` | Nikah / Muslim marriage biodata format |
| `/bihar-up-shaadi-biodata` | Bihar, UP & Jharkhand wedding biodata guide |

## Authentication Routes

| Route | Component | Behavior |
| --- | --- | --- |
| `/login` | `LoginPage` | Preserves `?redirect=...` across login and "Create one" signup switch |
| `/signup` | `SignupPage` | Redirects to verified internal `afterSignup(redirect)` (defaults to `/dashboard`, preserves `/create?template=...`) |
| `/forgot-password` | `ForgotPasswordPage` | Password reset request flow with resend cooldown |
| `/reset-password` | `ResetPasswordPage` | Token-based password update |
| `/verify-email` | `VerifyEmailPage` | Token verification + resend option |

## Protected & Dynamic User Routes

| Route | Guard | Behavior |
| --- | --- | --- |
| `/dashboard` | `ProtectedRoute` | Current user's biodatas (`My Biodatas`) and received access requests |
| `/create` | `ProtectedRoute` | Preserves `?template=<templateId>` through Login/Signup via `creationRoute` / `safeRedirectPath` |
| `/edit/:id` | `ProtectedRoute` | Loads owner's existing biodata into the shared 3-step `BiodataForm` |
| `/preview/:biodataId` / `/preview/:biodataId/:templateId` | `ProtectedRoute` | Owner-only A4 template preview switcher and high-res PDF download |
| `/profile/:idOrSlug` | Public (server-enforced privacy) | Public profiles render publicly; private profiles return `403` to non-owners while allowing owners and approved requestors |
| `/admin/*` | `AdminRoute` | Overview (`/admin`), Users, Biodatas, Gallery, Messages, Templates, Settings |
| `*` / `/500` | Public | Dedicated 404 NotFoundPage (does NOT silently redirect unknown paths to `/`) and 500 error boundary page |

## URL Builders (`frontend/src/utils/routeBuilders.js`)

- `selectedDesign(id)`: validates free active template IDs from `OFFICIAL_TEMPLATES`
- `buildCreatePath(templateId)`: returns `/create?template=<id>` when valid, else `/create`
- `creationRoute(user, templateId)`: returns `/create...` for signed-in users or `/signup?redirect=...` for guests
- `buildProfilePath(idOrSlug, themeId)`: returns `/profile/<idOrSlug>` with optional `?theme=`
- `buildEditPath(id)`: returns `/edit/<id>`
- `buildPreviewPath(biodataId, templateId)`: returns `/preview/<biodataId>/<templateId>`
- `safeRedirectPath(value, fallback)`: blocks external protocol-relative `//` URLs and auth-loop redirects while preserving internal paths and `?template=` queries

## Automated Verification

Run `npm run test:links` inside `frontend/` (`node scripts/check-links.mjs`) to verify static internal routes across `src/` against `src/app/router/AppRouter.jsx`.
