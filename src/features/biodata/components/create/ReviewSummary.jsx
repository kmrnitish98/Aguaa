import React from 'react';
import { Pencil } from 'lucide-react';
import { calculateAgeFromDob } from '@/utils/slug';

export default function ReviewSummary({
  watch,
  onEditStep,
  imagesCount = 0,
  design,
  lang = 'en',
}) {
  const isHindi = lang === 'hi';
  const fontStyle = isHindi ? { fontFamily: "'Noto Sans Devanagari', sans-serif" } : undefined;
  const v = watch?.() || {};
  const age = calculateAgeFromDob(v.personalInfo?.dob);

  const editLabel = isHindi ? 'बदलें' : 'Edit';

  return (
    <div
      className="glass-premium border border-[#8f5e6c]/60 rounded-2xl p-4 sm:p-5 space-y-4"
      style={fontStyle}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <p className="text-sm font-semibold text-[#ffebce]">
          {isHindi ? 'अपनी जानकारी जांच लें' : 'Review Your Information'}
        </p>
        {design && (
          <span className="text-xs text-yellow-300 bg-yellow-950/50 border border-yellow-700/40 px-2.5 py-0.5 rounded-full">
            {isHindi ? 'डिज़ाइन:' : 'Template:'} {isHindi ? design.nameHi || design.name : design.name}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
        {/* Step 1 Summary Card */}
        <div className="rounded-xl bg-[#1a0710]/70 border border-white/10 p-3.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-yellow-400">
              {isHindi ? 'व्यक्तिगत विवरण' : 'Personal Info'}
            </span>
            {onEditStep && (
              <button
                type="button"
                onClick={() => onEditStep(1)}
                aria-label="Edit personal information"
                className="inline-flex items-center gap-1 text-xs font-medium text-yellow-300 hover:text-white transition-colors px-2 py-1 rounded-lg bg-yellow-900/20 hover:bg-yellow-900/40"
              >
                <Pencil className="w-3 h-3" aria-hidden="true" />
                <span>{editLabel}</span>
              </button>
            )}
          </div>
          <p className="text-white font-medium truncate">{v.personalInfo?.fullName || '—'}</p>
          <p className="text-[#e7d4da]/85 truncate">
            {v.personalInfo?.dob ? `${v.personalInfo.dob}${age ? ` (${age} yrs)` : ''}` : '—'}
          </p>
          <p className="text-[#e7d4da]/85 truncate">
            {[v.personalInfo?.caste, v.personalInfo?.city].filter(Boolean).join(' • ') || '—'}
          </p>
        </div>

        {/* Step 2 Summary Card */}
        <div className="rounded-xl bg-[#1a0710]/70 border border-white/10 p-3.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-yellow-400">
              {isHindi ? 'पढ़ाई और संपर्क' : 'Education & Contact'}
            </span>
            {onEditStep && (
              <button
                type="button"
                onClick={() => onEditStep(2)}
                aria-label="Edit education and contact information"
                className="inline-flex items-center gap-1 text-xs font-medium text-yellow-300 hover:text-white transition-colors px-2 py-1 rounded-lg bg-yellow-900/20 hover:bg-yellow-900/40"
              >
                <Pencil className="w-3 h-3" aria-hidden="true" />
                <span>{editLabel}</span>
              </button>
            )}
          </div>
          <p className="text-white font-medium truncate">
            {v.educationInfo?.highestQualification || '—'}
          </p>
          <p className="text-[#e7d4da]/85 truncate">
            {[v.preferences?.contactName, v.preferences?.contactPhone].filter(Boolean).join(' • ') || '—'}
          </p>
          <p className="text-[#e7d4da]/75 text-xs">
            {isHindi ? `चुनी गई फ़ोटो: ${imagesCount}` : `Selected photos: ${imagesCount}`}
          </p>
        </div>
      </div>
    </div>
  );
}
