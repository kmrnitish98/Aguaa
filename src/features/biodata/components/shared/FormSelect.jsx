import React from 'react';

/**
 * Standard wedding-themed select field registered with React Hook Form.
 */
export default function FormSelect({
  label,
  name,
  register,
  errors,
  options = [],
  required = false,
  lang = 'en',
  rules,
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
  };

  return (
    <div className={className}>
      <label htmlFor={name} className="block text-sm font-medium text-[#ffebce] mb-2" style={fontStyle}>
        {label} {required && <span className="text-red-400" aria-hidden="true">*</span>}
      </label>
      <select
        id={name}
        aria-required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        {...register(name, regOptions)}
        className={`w-full px-4 py-3 rounded-xl bg-[#210b15] border ${
          error ? 'border-red-400/80' : 'border-[#996472]'
        } text-white focus:outline-none focus:border-yellow-500/80 focus:ring-1 focus:ring-yellow-500/30 transition-colors text-base min-w-0`}
        style={fontStyle}
      >
        <option value="" className="bg-[#1a0000]">
          {isHindi ? 'चुनें...' : 'Select…'}
        </option>
        {options.map((opt) => {
          const val = typeof opt === 'string' ? opt : opt.value;
          const lbl = typeof opt === 'string' ? opt : opt.label;
          return (
            <option key={val} value={val} className="bg-[#1a0000]" style={fontStyle}>
              {lbl}
            </option>
          );
        })}
      </select>
      {error && (
        <p id={`${name}-error`} role="alert" className="text-red-200 text-sm mt-1" style={fontStyle}>
          {error.message}
        </p>
      )}
    </div>
  );
}
