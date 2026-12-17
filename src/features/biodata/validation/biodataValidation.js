import { dobRules, mobileRules, optionalEmailRules } from '@/utils/validation';

export { dobRules, mobileRules, optionalEmailRules };

/**
 * Expand any collapsed parent `<details>` elements around an invalid DOM node,
 * scroll it smoothly into the viewport center, and focus it for keyboard users.
 *
 * @param {string} fieldName — full react-hook-form path (e.g. 'preferences.contactEmail')
 */
export const focusInvalidFieldInDom = (fieldName) => {
  if (typeof document === 'undefined' || !fieldName) return;

  const escName = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(fieldName) : fieldName;
  const el =
    document.querySelector(`[name="${escName}"]`) ||
    document.getElementById(fieldName);

  if (!el) return;

  let parent = el.parentElement;
  while (parent) {
    if (parent.tagName === 'DETAILS' && !parent.open) {
      parent.open = true;
    }
    parent = parent.parentElement;
  }

  requestAnimationFrame(() => {
    try {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.focus({ preventScroll: true });
    } catch {
      /* ignore focus errors on detached elements */
    }
  });
};

/**
 * Locate the first failing field from an ordered field list against react-hook-form's `getFieldState`.
 * Falls back gracefully for nested fields inside accordions.
 *
 * @param {string[]} orderedFields
 * @param {(name: string) => { invalid: boolean, error?: object }} getFieldState
 * @returns {string | null}
 */
export const findFirstInvalidField = (orderedFields, getFieldState) => {
  for (const name of orderedFields) {
    const state = getFieldState(name);
    if (state?.invalid || state?.error) {
      return name;
    }
  }
  return null;
};

/**
 * Build preferred-max-age validation rule ensuring maxAge >= minAge when both are provided.
 * @param {() => object} getValues
 * @param {string} lang
 */
export const buildPreferredMaxAgeRules = (getValues, lang) => ({
  validate: (val) => {
    if (val === undefined || val === null || String(val).trim() === '') return true;
    const maxNum = Number(val);
    if (Number.isNaN(maxNum) || maxNum < 18 || maxNum > 80) {
      return lang === 'hi' ? 'अधिकतम आयु 18 से 80 के बीच होनी चाहिए' : 'Max age must be between 18 and 80';
    }
    const minRaw = getValues('preferences.preferredAgeMin');
    const minNum = minRaw ? Number(minRaw) : null;
    if (minNum && maxNum < minNum) {
      return lang === 'hi' ? 'अधिकतम आयु न्यूनतम आयु से कम नहीं हो सकती' : 'Max age cannot be less than Min age';
    }
    return true;
  },
});

/**
 * Build preferred-min-age validation rule when entered.
 * @param {string} lang
 */
export const buildPreferredMinAgeRules = (lang) => ({
  validate: (val) => {
    if (val === undefined || val === null || String(val).trim() === '') return true;
    const num = Number(val);
    if (Number.isNaN(num) || num < 18 || num > 80) {
      return lang === 'hi' ? 'न्यूनतम आयु 18 से 80 के बीच होनी चाहिए' : 'Min age must be between 18 and 80';
    }
    return true;
  },
});
