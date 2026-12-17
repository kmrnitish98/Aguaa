import React from 'react';
import AITextarea from '@/components/ui/AITextarea';

/**
 * Wrapper around AGUAA's AI-assisted wedding textarea with bilingual typography support.
 */
export default function FormTextarea({
  label,
  value,
  onChange,
  placeholder,
  field,
  rows = 3,
  lang = 'en',
  className = '',
}) {
  return (
    <div
      className={className}
      style={lang === 'hi' ? { fontFamily: "'Noto Sans Devanagari', 'Mukta', sans-serif" } : undefined}
    >
      <AITextarea
        label={label}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        field={field}
        rows={rows}
      />
    </div>
  );
}
