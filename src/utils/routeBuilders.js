import { ROUTES } from '@/constants/routes';
import { OFFICIAL_TEMPLATES } from '@/constants/templates';

export function selectedDesign(id) {
  if (!id || typeof id !== 'string') return undefined;
  return OFFICIAL_TEMPLATES.find((item) => item.id === id.trim() && !item.isPaid);
}

export function buildCreatePath(templateId) {
  const design = selectedDesign(templateId);
  return design ? `${ROUTES.CREATE}?template=${encodeURIComponent(design.id)}` : ROUTES.CREATE;
}

export function buildProfilePath(idOrSlug, themeId) {
  const base = ROUTES.PROFILE(idOrSlug);
  return themeId ? `${base}?theme=${encodeURIComponent(themeId)}` : base;
}

export function buildEditPath(id) {
  return ROUTES.EDIT(id);
}

export function buildPreviewPath(biodataId, templateId) {
  return ROUTES.PREVIEW(biodataId, templateId);
}

export function buildLoginRedirect(target) {
  return target ? `${ROUTES.LOGIN}?redirect=${encodeURIComponent(target)}` : ROUTES.LOGIN;
}

export function buildSignupRedirect(target) {
  return target ? `${ROUTES.SIGNUP}?redirect=${encodeURIComponent(target)}` : ROUTES.SIGNUP;
}

export function creationRoute(user, templateId) {
  const path = buildCreatePath(templateId);
  return user ? path : buildSignupRedirect(path);
}

const AUTH_ONLY_PREFIXES = [
  ROUTES.LOGIN,
  ROUTES.SIGNUP,
  ROUTES.FORGOT_PASSWORD,
  ROUTES.RESET_PASSWORD,
  ROUTES.VERIFY_EMAIL,
];

/**
 * Validates an internal redirect target, preserving valid paths and query strings
 * (e.g. /create?template=royal-gold, /profile/..., /preview/..., /edit/..., /dashboard).
 */
export function safeRedirectPath(value, fallback = ROUTES.DASHBOARD) {
  if (!value || typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return fallback;
  const pathname = trimmed.split('?')[0].split('#')[0];
  if (AUTH_ONLY_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    return fallback;
  }
  if (trimmed.startsWith(`${ROUTES.CREATE}?template=`)) {
    return buildCreatePath(trimmed.slice(17));
  }
  return trimmed;
}

export function afterSignup(value) {
  return safeRedirectPath(value, ROUTES.DASHBOARD);
}
