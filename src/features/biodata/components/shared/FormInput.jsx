import React from 'react';

/**
 * Standard wedding-themed form input registered with React Hook Form.
 * Uses minimum 16px text on mobile (`text-base`) to avoid iOS input auto-zoom.
 */
export default function FormInput({
  label,
  name,
  register,
  errors,
  type = 'text',
  placeholder,
  required = false,
  lang = 'en',
  rules,
  badge,
  className = '',
}) {
  const fieldName = name.includes('.') ? name.split('.').pop() : name;
  const error = errors?.[fieldName];
  const isHindi = lang === 'hi';
  const fontStyle = isHindi ? { fontFamily: "'Noto Sans Devanagari', 'Mukta', sans-serif" } : undefined;

  const regOptions = {
    validate: (value) => {
      if (required && !String(value ?? '').trim()) {
        return isHindi ? 'यह जानकारी ज़रूरी है' : 'Please fill in this field';
      }
      if (rules?.validate) {
        return rules.validate(String(value ?? ''));
      }
      return true;
    },
    ...(rules?.maxLength ? { maxLength: rules.maxLength } : {}),
  };

  return (
    <div className={className}>
      <div className="flex items-center justify-between gap-2 mb-2">
        <label htmlFor={name} className="block text-sm font-medium text-[#ffebce]" style={fontStyle}>
          {label} {required && <span className="text-red-400" aria-hidden="true">*</span>}
        </label>
        {badge && (
          <span className="inline-flex items-center rounded-full border border-[#d4a017]/40 bg-[#d4a017]/15 px-2.5 py-0.5 text-xs font-semibold text-[#ffdb90]">
            {badge}
          </span>
        )}
      </div>
      <input
        id={name}
        type={type}
        placeholder={placeholder}
        aria-required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        {...register(name, regOptions)}
        className={`w-full px-4 py-3 rounded-xl bg-[#210b15] border ${
          error ? 'border-red-400/80' : 'border-[#996472]'
        } text-white placeholder-[#ba9fa6] focus:outline-none focus:border-yellow-500/80 focus:ring-1 focus:ring-yellow-500/30 transition-colors text-base min-w-0`}
        style={fontStyle}
      />
      {error && (
        <p id={`${name}-error`} role="alert" className="text-red-200 text-sm mt-1" style={fontStyle}>
          {error.message}
        </p>
      )}
    </div>
  );
}
