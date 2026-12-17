# AGUAA Development, Build & Testing Guide

## Local Development

### Backend (`d:\All Project\Aguaa_Biodata\backend`)
```powershell
npm install
npm run dev       # runs nodemon server.js (uses backend/.env)
npm start         # production start: node server.js
```

### Frontend (`d:\All Project\Aguaa_Biodata\frontend`)
```powershell
npm install
npm run dev       # Vite dev server on http://localhost:5173
```

## Automated Test & Quality Commands

### 1. Backend API & Privacy Integration Suite
Runs against an isolated ephemeral local `mongod` instance (`127.0.0.1:27020`, database `aguaa_backend_unit_test`) without touching development or production data:
```powershell
cd backend
npm test          # runs node tests/api.test.mjs
```

### 2. Frontend Unit & Route Regression Tests
Covers route constants, draft empty-save guard, optional field counters, biodata payload formatting, private-by-default defaults, null-safe data formatting (`safeData.js`), and `check-links.mjs`:
```powershell
cd frontend
npm test          # runs node --test tests/*.test.mjs
npm run test:links
```

### 3. Frontend Linting
Zero-error, zero-warning ESLint enforcement (`eslint.config.js` includes React Hooks, React Refresh, and Node environment overrides for `api/`, `scripts/`, `tests/`):
```powershell
cd frontend
npm run lint
```

### 4. Production Build & Static SEO Pre-rendering
On Windows environments with high core counts, constrain Go runtime threads during `esbuild` transforms with `GOMAXPROCS=2`:
```powershell
cd frontend
$env:GOMAXPROCS = '2'
npm run build     # runs vite build && node scripts/prerender.mjs
```

### 5. End-to-End Browser & Responsive Verification (Playwright)
Uses an isolated local MongoDB test database (`mongodb://127.0.0.1:27019/aguaa_qa_test`), local test backend (`:5009`), local QA build preview (`:4174`), `EMAIL_TEST_SINK_FILE` (for OTP capture without live SMTP secrets), and headless Microsoft Edge across desktop (`1440x900`) and mobile (`320px` to `1920px`):
- Home hero vitals (LCP/CLS), live 4-template preview modal, explore card dedup
- Navbar, Footer, SEO landing pages, 404 handling, redirect query preservation
- Signup -> 3-step Create Biodata -> validation focus/scroll/accordion auto-expand -> draft persistence & Clear draft -> ReviewSummary Edit buttons -> Private by default -> Selected template Preview -> real A4 PDF output
- Legacy/incomplete record safety across all 10 templates
- Edit flow -> public listing -> private 403 authorization enforcement
- Contact & Help OTP flows, review submission & admin moderation replacement
- Zero horizontal overflow across 12 viewports (`320px`–`1920px`) + mobile sticky CTA non-overlap
