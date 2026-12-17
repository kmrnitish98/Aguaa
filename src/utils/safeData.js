/**
 * safeData.js — Null-safe, type-safe data normalization utilities for
 * profiles, templates, and older/incomplete database records.
 */

export const safeStr = (value, fallback = '') => {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return fallback;
};

export const safeTrim = (value, fallback = '') => safeStr(value, fallback).trim();

export const safeArray = (value) => (Array.isArray(value) ? value : []);

export const safeListItems = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => safeTrim(item)).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

export const safeListText = (value) => safeListItems(value).join(', ');

export const safeFirstName = (fullName, fallback = 'The individual') => {
  const cleaned = safeTrim(fullName);
  if (!cleaned) return fallback;
  return cleaned.split(/\s+/)[0] || fallback;
};

export const safeInitials = (name, fallback = '✦') => {
  const cleaned = safeTrim(name);
  if (!cleaned) return fallback;
  const chars = cleaned
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => Array.from(part)[0])
    .filter(Boolean)
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return chars || fallback;
};

export const safeSiblings = (siblings) => {
  if (Array.isArray(siblings)) {
    return siblings
      .filter((s) => s && (typeof s === 'string' || typeof s === 'object'))
      .map((s) =>
        typeof s === 'string'
          ? { name: s.trim(), role: '', married: false }
          : {
              name: safeTrim(s.name),
              role: safeTrim(s.role),
              married: Boolean(s.married),
            }
      )
      .filter((s) => s.name || s.role);
  }
  if (typeof siblings === 'string' && siblings.trim()) {
    return [{ name: siblings.trim(), role: '', married: false }];
  }
  return [];
};

export const safePhotos = (photos, fallbackPhoto = null) => {
  const list = Array.isArray(photos)
    ? photos
        .map((p) => (typeof p === 'string' ? p.trim() : safeTrim(p?.url)))
        .filter(Boolean)
    : [];
  const main = safeTrim(fallbackPhoto);
  if (list.length > 0) return list;
  return main ? [main] : [];
};

export const formatDisplayDate = (dob) => {
  const raw = safeTrim(dob);
  if (!raw) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [y, m, d] = raw.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    if (!isNaN(dt.getTime())) {
      return dt.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    }
  }
  return raw;
};

export const safeSection = (value) =>
  value && typeof value === 'object' && !Array.isArray(value) ? value : {};

export const safeTemplateSections = (biodata) => {
  const root = safeSection(biodata);
  const personalInfo = safeSection(root.personalInfo);
  const educationInfo = safeSection(root.educationInfo);
  const familyInfo = safeSection(root.familyInfo);
  const preferences = safeSection(root.preferences);

  const dob = formatDisplayDate(personalInfo.dob) || safeStr(personalInfo.dob);
  const mainPhotoURL = safeTrim(root.photoURL || personalInfo.photoURL) || null;
  const extraPhotos = Array.isArray(root.photos)
    ? root.photos.map((p) => (typeof p === 'string' ? p.trim() : safeTrim(p?.url))).filter(Boolean)
    : [];
  const rawBio = safeTrim(preferences.bio) || safeTrim(preferences.aboutMe);
  const siblingList = safeSiblings(familyInfo.siblings);
  const hobbiesText = safeListText(preferences.hobbies);

  return {
    root,
    personalInfo,
    educationInfo,
    familyInfo,
    preferences,
    dob,
    mainPhotoURL,
    extraPhotos,
    rawBio,
    siblingList,
    hobbiesText,
  };
};
