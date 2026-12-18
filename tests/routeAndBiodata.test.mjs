import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ROUTES, STATIC_SEO_ROUTES } from '../src/constants/routes.js';
import {
  countOptionalFilled,
  hasMeaningfulDraftData,
} from '../src/features/biodata/utils/biodataFormatter.js';
import {
  mapBiodataToFormState,
  buildBiodataPayload,
} from '../src/features/biodata/utils/biodataPayload.js';
import {
  safeTrim,
  safeStr,
  safeListText,
  formatDisplayDate,
  safeInitials,
} from '../src/utils/safeData.js';
import {
  slugifyBlogTitle,
  getCategoryLabel,
  buildArticleToc,
  optimizeCoverUrl,
} from '../src/features/blog/utils/blogFormatter.js';
import { analyzeReadingStats } from '../src/features/blog/utils/readingTime.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_ROOT = path.resolve(__dirname, '..');

test('route constants preserve core and SEO public paths', () => {
  assert.equal(ROUTES.HOME, '/');
  assert.equal(ROUTES.CREATE, '/create');
  assert.equal(ROUTES.LOGIN, '/login');
  assert.equal(ROUTES.SIGNUP, '/signup');
  assert.ok(STATIC_SEO_ROUTES.includes('/hindi-biodata-maker'));
  assert.ok(STATIC_SEO_ROUTES.includes('/biodata-format-for-marriage'));
  assert.ok(STATIC_SEO_ROUTES.includes('/biodata-pdf-download'));
  assert.ok(STATIC_SEO_ROUTES.includes('/muslim-marriage-biodata'));
  assert.ok(STATIC_SEO_ROUTES.includes('/bihar-up-shaadi-biodata'));
  assert.equal(ROUTES.PROFILE('abc123'), '/profile/abc123');
  assert.equal(ROUTES.EDIT('abc123'), '/edit/abc123');
  assert.equal(ROUTES.PREVIEW('abc123', 'royal-gold'), '/preview/abc123/royal-gold');
  assert.equal(ROUTES.PREVIEW('abc123'), '/preview/abc123');
});

test('hasMeaningfulDraftData ignores empty snapshots and detects real user input', () => {
  assert.equal(hasMeaningfulDraftData(null), false);
  assert.equal(
    hasMeaningfulDraftData({
      formValues: { personalInfo: {}, educationInfo: {}, familyInfo: {}, preferences: {} },
      aboutMe: '   ',
      languagesKnown: [],
      brothersCount: 0,
      sistersCount: 0,
      marriedSiblings: 0,
      siblings: [],
    }),
    false
  );

  assert.equal(
    hasMeaningfulDraftData({
      formValues: { personalInfo: { fullName: 'Aarav Sharma' } },
    }),
    true
  );

  assert.equal(
    hasMeaningfulDraftData({
      formValues: {},
      brothersCount: 1,
    }),
    true
  );
});

test('countOptionalFilled counts strings, arrays, and numbers accurately', () => {
  const values = {
    personalInfo: { weight: '68 kg', gotra: '  ', bloodGroup: 'O+' },
  };
  const watch = (pathKey) => {
    const [sec, field] = pathKey.split('.');
    return values[sec]?.[field];
  };
  assert.equal(
    countOptionalFilled(
      ['personalInfo.weight', 'personalInfo.gotra', 'personalInfo.bloodGroup'],
      watch,
      [['Hindi', 'English'], 0]
    ),
    3
  );
});

test('mapBiodataToFormState and buildBiodataPayload preserve private default & clean whitespace', () => {
  const hydrated = mapBiodataToFormState({
    personalInfo: { fullName: 'Neha Singh', dob: '1998-08-14', caste: 'Rajput' },
    educationInfo: { highestQualification: 'MBA' },
    preferences: { hobbies: ['Reading'] },
    photoURL: 'https://example.com/p.jpg',
    photoPublicId: 'pid1',
    templateId: 'royal-gold',
  });

  assert.equal(hydrated.isPublic, false);
  assert.equal(hydrated.images.length, 1);
  assert.equal(hydrated.coverId, 'pid1');

  const payload = buildBiodataPayload({
    formData: {
      personalInfo: { fullName: '  Neha Singh  ', dob: '1998-08-14', caste: ' Rajput ' },
      educationInfo: { highestQualification: ' MBA ' },
      familyInfo: {},
      preferences: { contactName: ' Rajesh Singh ', contactPhone: '9876543210' },
    },
    extra: {
      languagesKnown: ['Hindi'],
      careerDescription: ' Product manager ',
      siblings: [],
      brothersCount: 1,
      sistersCount: 0,
      marriedSiblings: 0,
      familyValues: [],
      familyDescription: '',
      aboutMe: ' Warm family background ',
      partnerExpectations: '',
      hobbies: ['Music'],
      preferredEducation: [],
      preferredProfession: [],
      preferredCity: [],
    },
    finalPhotos: [{ url: 'https://example.com/p.jpg', publicId: 'pid1', id: 'pid1' }],
    coverId: 'pid1',
    isPublic: false,
    templateId: 'royal-gold',
  });

  assert.equal(payload.personalInfo.fullName, 'Neha Singh');
  assert.equal(payload.isPublic, false);
  assert.equal(payload.templateId, 'royal-gold');
  assert.equal(payload.photoURL, 'https://example.com/p.jpg');
  assert.equal(payload.preferences.aboutMe, 'Warm family background');
});

test('safeData helpers never crash on undefined, null, arrays, or dates', () => {
  assert.equal(safeTrim(undefined), '');
  assert.equal(safeTrim(null), '');
  assert.equal(safeTrim('  Ram  '), 'Ram');
  assert.equal(safeStr('  Ram  '), '  Ram  ');
  assert.equal(safeListText([]), '');
  assert.equal(safeListText(['Yoga', 'Travel']), 'Yoga, Travel');
  assert.equal(safeInitials(undefined), '✦');
  assert.equal(formatDisplayDate(null), '');
});

test('internal link regression checker passes with zero dead routes', () => {
  const out = execFileSync('node', ['scripts/check-links.mjs'], {
    cwd: FRONTEND_ROOT,
    encoding: 'utf8',
  });
  assert.match(out, /PASSED/);
});

test('blog routes, TOC extraction, slugifier, and bilingual reading stats work safely', () => {
  assert.equal(ROUTES.BLOG, '/blog');
  assert.equal(ROUTES.BLOG_DETAIL('marriage-biodata-format-for-boys'), '/blog/marriage-biodata-format-for-boys');
  assert.equal(ROUTES.ADMIN_BLOGS, '/admin/blogs');
  assert.equal(ROUTES.ADMIN_BLOG_EDIT('id99'), '/admin/blogs/id99/edit');
  assert.equal(ROUTES.ADMIN_REVIEWS, '/admin/reviews');

  assert.equal(
    slugifyBlogTitle('Marriage Biodata Format for Boys: Examples!'),
    'marriage-biodata-format-for-boys-examples'
  );
  assert.equal(getCategoryLabel('biodata-guides', 'en'), 'Biodata Guides');
  assert.equal(getCategoryLabel('biodata-guides', 'hi'), 'बायोडाटा गाइड');

  const toc = buildArticleToc(
    '<h2>Overview</h2><p>Body</p><h2>Overview</h2><h3>Checklist</h3><h2>परिचय</h2>'
  );
  assert.equal(toc.headings.length, 4);
  assert.equal(toc.headings[0].id, 'overview');
  assert.equal(toc.headings[1].id, 'overview-2');
  assert.equal(toc.headings[2].level, 3);
  assert.match(toc.headings[3].id, /^section-/);

  assert.equal(optimizeCoverUrl(''), '/blog/hero-wedding.webp');
  assert.equal(
    optimizeCoverUrl('https://res.cloudinary.com/demo/image/upload/v1/sample.jpg', 800),
    'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_800,c_fill/v1/sample.jpg'
  );

  const enStats = analyzeReadingStats('<p>' + Array(250).fill('family').join(' ') + '</p>');
  assert.equal(enStats.wordCount, 250);
  assert.equal(enStats.readingTime, 2);

  const hiStats = analyzeReadingStats('<p>शादी के बायोडाटा में सही जानकारी लिखना जरूरी है।</p>');
  assert.ok(hiStats.wordCount >= 8);
  assert.equal(hiStats.readingTime, 1);
});
