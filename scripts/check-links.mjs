/**
 * check-links.mjs — Automated internal link & route regression check.
 * Verifies that all static internal paths referenced via <Link to="/...">,
 * navigate('/...'), or href="/..." match a valid registered React Router route.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FRONTEND_ROOT = path.resolve(__dirname, '..');
const APP_FILE = path.join(FRONTEND_ROOT, 'src', 'app', 'router', 'AppRouter.jsx');

const appSrc = fs.readFileSync(APP_FILE, 'utf8');
const declaredRoutes = new Set(['/']);
for (const m of appSrc.matchAll(/path=["']([^"']+)["']/g)) {
  const r = m[1];
  if (!r || r === '*') continue;
  declaredRoutes.add(r.startsWith('/') ? r : `/admin/${r}`);
}

const routeMatchers = [...declaredRoutes].map((route) => {
  if (route === '/') return /^\/$/;
  const pattern = route
    .split('/')
    .map((seg) => (seg.startsWith(':') ? '[^/]+' : seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
    .join('/');
  return new RegExp(`^${pattern}$`);
});

function isKnownRoute(rawUrl) {
  if (!rawUrl || !rawUrl.startsWith('/') || rawUrl.startsWith('//')) return true;
  if (/\.(webp|png|jpg|jpeg|svg|mp4|xml|txt|json|ico|css|js)$/i.test(rawUrl)) return true;
  const pathname = rawUrl.split('#')[0].split('?')[0] || '/';
  return routeMatchers.some((re) => re.test(pathname));
}

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (/\.(js|jsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const files = [
  ...walk(path.join(FRONTEND_ROOT, 'src')),
  path.join(FRONTEND_ROOT, 'index.html'),
];

const failures = [];
let checked = 0;

const patterns = [
  /\b(?:to|href)=["'](\/[^"']*)["']/g,
  /\bnavigate\(\s*["'](\/[^"']*)["']/g,
];

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split(/\r?\n/);
  lines.forEach((line, idx) => {
    for (const re of patterns) {
      re.lastIndex = 0;
      let match;
      while ((match = re.exec(line)) !== null) {
        const target = match[1];
        if (target.startsWith('/api')) continue;
        checked += 1;
        if (!isKnownRoute(target)) {
          failures.push({
            file: path.relative(FRONTEND_ROOT, file),
            line: idx + 1,
            target,
          });
        }
      }
    }
  });
}

if (failures.length > 0) {
  console.error(`Internal link regression check FAILED (${failures.length} invalid targets out of ${checked}):`);
  failures.forEach((f) => console.error(`  - ${f.file}:${f.line} -> ${f.target}`));
  process.exit(1);
}

console.log(`Internal link regression check PASSED: ${checked} internal route references validated against ${declaredRoutes.size} routes.`);
