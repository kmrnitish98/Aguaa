# AGUAA Project Architecture

AGUAA (`https://myaguaa.in`) is a full-stack MERN matrimonial biodata web application structured around feature domains on the frontend and clean layered modules on the backend.

## Directory Structure

```text
Aguaa_Biodata/
├── backend/
│   ├── scripts/                  # Admin & one-off maintenance scripts
│   ├── src/
│   │   ├── config/               # Database connection & logger/env helpers
│   │   ├── middleware/           # Auth, role checks, error handler, rate limits
│   │   ├── models/               # Mongoose schemas (User, Biodata, Contact, Review)
│   │   ├── routes/               # Express routers mounted under /api/*
│   │   ├── utils/                # Email service & security helpers
│   │   └── app.js                # Express app assembly (security, CORS, routes)
│   ├── tests/                    # Isolated integration tests using local mongod
│   ├── server.js                 # Process entrypoint connecting DB + app.listen()
│   └── package.json
│
├── frontend/
│   ├── api/                      # Vercel serverless functions (og.js, sitemap.xml.js)
│   ├── public/                   # Static assets preserved at root (/logo.webp, /hero-poster.webp, etc.)
│   ├── scripts/                  # Build-time SEO prerender & link-checking scripts
│   ├── src/
│   │   ├── app/
│   │   │   ├── providers/        # AppProviders (Router, React Query, Auth, Language, Toast)
│   │   │   └── router/           # AppRouter, ProtectedRoute, AdminRoute
│   │   ├── components/
│   │   │   ├── common/           # Reusable shared widgets (ErrorBoundary, HelpWidget, FloatingElements)
│   │   │   ├── layout/           # AppLayout, Navbar, Footer
│   │   │   ├── seo/              # SchemaMarkup, Breadcrumb
│   │   │   └── ui/               # Design primitives (Button, RadioCard, ChipSelector, TrustBar, MobileCTA, etc.)
│   │   ├── config/               # Runtime API URL & site metadata config
│   │   ├── constants/            # Route paths (routes.js), limits, query keys, template registry, sample profiles
│   │   ├── context/              # Context providers (AuthContext, LanguageContext, ToastContext) & contexts.js
│   │   ├── features/             # Domain-isolated features
│   │   │   ├── admin/            # AdminLayout + Admin* management pages
│   │   │   ├── auth/             # Login, Signup, Forgot/Reset Password, Verify Email
│   │   │   ├── biodata/          # Create/Edit/Preview biodata, form hooks, step components, validation, formatters
│   │   │   ├── blog/             # Blog & Gallery pages
│   │   │   ├── dashboard/        # User Dashboard (My Biodatas + access requests)
│   │   │   ├── explore/          # Public profile search/filter directory & BiodataCard
│   │   │   ├── home/             # HomePage landing page
│   │   │   ├── profiles/         # ProfilePage + Personal/Education/Family cards
│   │   │   ├── reviews/          # HomeTrust customer reviews widget & submission modal
│   │   │   ├── support/          # About & Contact (OTP verified) pages
│   │   │   └── templates/        # Templates gallery, HomeDesigns preview, BiodataPDFTemplate, 10 A4 template renderers
│   │   ├── hooks/                # Shared hooks (useAuth, useLang, useToast, useBiodata, useSEO, useUpload, useDebounce)
│   │   ├── pages/
│   │   │   ├── errors/           # NotFoundPage (404), ServerErrorPage (500)
│   │   │   ├── landing/          # 5 SEO landing pages (/hindi-biodata-maker, etc.)
│   │   │   └── legal/            # Privacy, Terms, Refund, Pricing
│   │   ├── services/             # HTTP client & domain API services (http.js, authService, biodataService, adminService)
│   │   ├── styles/               # Global CSS & print styles
│   │   ├── utils/                # Pure utilities (routeBuilders, safeData, slug, validation, image, apiError, quotes)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── tests/                    # Fast Node unit & regression tests
│   ├── jsconfig.json             # Path alias mapping (`@/*` -> `src/*`)
│   ├── vite.config.js            # Vite build, manual chunks & `@` alias
│   └── package.json
│
└── docs/
    ├── ARCHITECTURE.md
    ├── ROUTES.md
    └── TESTING.md
```

## Placement Guidelines

| Artifact Type | Target Location | Notes |
| --- | --- | --- |
| New domain page / feature UI | `frontend/src/features/<domain>/pages/` or `components/` | Keep feature-specific hooks, validation, and constants inside the same feature folder. |
| Shared UI primitive | `frontend/src/components/ui/` | Reusable across multiple features (e.g., `Button`, `RadioCard`, `TrustBar`). |
| Shared business helper / formatter | `frontend/src/utils/` or `src/features/<domain>/utils/` | Keep helpers pure and null-safe (`safeData.js`, `biodataFormatter.js`). |
| Backend API wrappers | `frontend/src/services/` | Import `http` from `./http`; use `@/services/*` aliases across pages and hooks. |
| Context providers vs. hooks | `context/*Context.jsx` + `hooks/use*.js` + `context/contexts.js` | Keeps React Fast Refresh clean (providers export components only). |
| Public root assets | `frontend/public/` | Preserved at stable public URLs (`/hero-poster.webp`, `/logo.webp`, etc.). |
| Frontend & backend tests | `frontend/tests/` and `backend/tests/` | Automated Node tests (`node --test`). |

## Path Aliases

Both Vite (`frontend/vite.config.js`) and IDE tooling (`frontend/jsconfig.json`) map `@` -> `frontend/src`.
Case sensitivity is enforced for Linux production builds (Vercel / Render): match exact filename casing in every import.
