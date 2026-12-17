/**
 * validation.js — Shared react-hook-form validation rule objects.
 *
 * Usage:
 *   import { emailRules, passwordRules, nameRules, mobileRules, optionalEmailRules } from '../utils/validation';
 *   <input {...register('email', emailRules)} />
 */

export const nameRules = {
  required: 'Full name is required',
  minLength: { value: 2, message: 'Name must be at least 2 characters' },
  maxLength: { value: 60, message: 'Name must be under 60 characters' },
  pattern: {
    value: /^[\p{L}\p{M}\s'-]+$/u,
    message: 'Name can only contain letters, spaces, hyphens and apostrophes',
  },
};

export const mobileRules = {
  required: 'Mobile number is required',
  validate: (value) => {
    if (!value || !value.trim()) return 'Mobile number is required';
    const cleaned = value.replace(/[\s-]/g, '');
    const valid = /^(?:\+91|0)?[6-9]\d{9}$/.test(cleaned);
    return valid || 'Please enter a valid 10-digit Indian mobile number';
  },
};

export const dobRules = {
  required: 'Date of birth is required',
  validate: (value) => {
    if (!value || !String(value).trim()) return 'Date of birth is required';
    const d = new Date(value);
    if (isNaN(d.getTime())) return 'Please enter a valid date of birth';
    const today = new Date();
    if (d > today) return 'Date of birth cannot be in the future';
    let age = today.getFullYear() - d.getFullYear();
    const m = today.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < d.getDate())) age -= 1;
    if (age < 18) return 'Applicant must be at least 18 years old';
    if (age > 90) return 'Please enter a valid date of birth';
    return true;
  },
};

export const emailRules = {
  required: 'Email address is required',
  pattern: {
    value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
    message: 'Please enter a valid email address',
  },
  maxLength: { value: 254, message: 'Email address is too long' },
};

export const optionalEmailRules = {
  validate: (value) => {
    if (!value || !value.trim()) return true;
    return (
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) ||
      'Please enter a valid email address'
    );
  },
  maxLength: { value: 254, message: 'Email address is too long' },
};

export const passwordRules = {
  required: 'Password is required',
  minLength: { value: 8, message: 'Password must be at least 8 characters' },
  maxLength: { value: 128, message: 'Password must be under 128 characters' },
};

export const newPasswordRules = {
  ...passwordRules,
  validate: {
    hasUppercase: (v) => /[A-Z]/.test(v) || 'Must contain at least one uppercase letter',
    hasLowercase: (v) => /[a-z]/.test(v) || 'Must contain at least one lowercase letter',
    hasNumber:    (v) => /\d/.test(v)    || 'Must contain at least one number',
  },
};

/** Confirm-password rule — needs access to getValues from useForm */
export const confirmPasswordRules = (getValues) => ({
  required: 'Please confirm your password',
  validate: (value) => value === getValues('password') || 'Passwords do not match',
});

/**
 * Returns a password strength score 0-4 and label.
 * 0 = empty, 1 = weak, 2 = fair, 3 = good, 4 = strong
 */
export const getPasswordStrength = (password = '') => {
  if (!password) return { score: 0, label: '', color: '' };
  let score = 0;
  if (password.length >= 8)  score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score++;

  const map = [
    { label: '',       color: '' },
    { label: 'Weak',   color: '#ef4444' },
    { label: 'Fair',   color: '#f97316' },
    { label: 'Good',   color: '#eab308' },
    { label: 'Strong', color: '#22c55e' },
  ];
  return { score, ...map[score] };
};
