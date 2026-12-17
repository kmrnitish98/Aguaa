/**
 * Pure formatting and state helpers for the Biodata form.
 */

export const EMPTY_FORM_DEFAULTS = {
  personalInfo: {},
  educationInfo: {},
  familyInfo: {},
  preferences: {},
};

/**
 * Count how many named nested values have non-empty strings/arrays.
 * Used to display live "filled" pills on optional accordions.
 *
 * @param {string[]} paths — e.g. ['personalInfo.weight', 'personalInfo.gotra']
 * @param {(path: string) => unknown} watchFn
 * @param {Array<unknown>} [extraValues]
 * @returns {number}
 */
export const countOptionalFilled = (paths, watchFn, extraValues = []) => {
  let count = 0;
  for (const path of paths) {
    const val = watchFn(path);
    if (Array.isArray(val)) {
      if (val.length > 0) count++;
    } else if (val !== undefined && val !== null && String(val).trim() !== '') {
      count++;
    }
  }
  for (const extra of extraValues) {
    if (Array.isArray(extra)) {
      if (extra.length > 0) count++;
    } else if (typeof extra === 'number') {
      if (extra > 0) count++;
    } else if (extra !== undefined && extra !== null && String(extra).trim() !== '') {
      count++;
    }
  }
  return count;
};

/**
 * Check whether an entire snapshot has at least one meaningful user input
 * so we never pollute localStorage with empty drafts on mount.
 *
 * @param {object} snapshot
 * @returns {boolean}
 */
export const hasMeaningfulDraftData = (snapshot) => {
  if (!snapshot || typeof snapshot !== 'object') return false;

  const hasNonEmptyInGroup = (group) => {
    if (!group || typeof group !== 'object') return false;
    return Object.values(group).some((v) => {
      if (Array.isArray(v)) return v.length > 0;
      return v !== undefined && v !== null && String(v).trim() !== '';
    });
  };

  const fv = snapshot.formValues || {};
  if (
    hasNonEmptyInGroup(fv.personalInfo) ||
    hasNonEmptyInGroup(fv.educationInfo) ||
    hasNonEmptyInGroup(fv.familyInfo) ||
    hasNonEmptyInGroup(fv.preferences)
  ) {
    return true;
  }

  const textFields = [
    snapshot.aboutMe,
    snapshot.partnerExpectations,
    snapshot.careerDescription,
    snapshot.familyDescription,
  ];
  if (textFields.some((t) => typeof t === 'string' && t.trim().length > 0)) {
    return true;
  }

  const listFields = [
    snapshot.languagesKnown,
    snapshot.familyValues,
    snapshot.hobbies,
    snapshot.preferredEducation,
    snapshot.preferredProfession,
    snapshot.preferredCity,
    snapshot.siblings,
  ];
  if (listFields.some((arr) => Array.isArray(arr) && arr.length > 0)) {
    return true;
  }

  if (
    Number(snapshot.brothersCount) > 0 ||
    Number(snapshot.sistersCount) > 0 ||
    Number(snapshot.marriedSiblings) > 0
  ) {
    return true;
  }

  return false;
};

/**
 * Run an async promise with a labeled timeout guard.
 * @template T
 * @param {number} ms
 * @param {Promise<T>} promise
 * @param {string} label
 * @returns {Promise<T>}
 */
export const withTimeout = (ms, promise, label) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`TIMEOUT:${label}`)), ms);
    promise.then(resolve).catch(reject).finally(() => clearTimeout(timer));
  });
