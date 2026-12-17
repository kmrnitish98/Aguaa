import React from 'react';
import { Globe, Lock } from 'lucide-react';

/**
 * Privacy toggle card defaulting new biodatas to private.
 * Public listing requires explicit consent from the user.
 */
export default function PrivacyToggle({ isPublic, onChange, lang = 'en', t }) {
  const isHindi = lang === 'hi';
  const fontStyle = isHindi ? { fontFamily: "'Noto Sans Devanagari', sans-serif" } : undefined;

  return (
    <div
      className="glass-premium border border-yellow-900/30 rounded-2xl p-5 sm:p-6 shadow-luxury"
      style={fontStyle}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {isPublic ? (
              <Globe className="w-4 h-4 text-yellow-400 flex-shrink-0" aria-hidden="true" />
            ) : (
              <Lock className="w-4 h-4 text-emerald-400 flex-shrink-0" aria-hidden="true" />
            )}
            <span className="font-semibold text-white text-sm sm:text-base">
              {isPublic
                ? isHindi
                  ? 'सार्वजनिक प्रोफ़ाइल (सबको दिखेगी)'
                  : t('publicProfile') || 'Public Profile'
                : isHindi
                  ? 'निजी प्रोफ़ाइल (डिफ़ॉल्ट — केवल आपके लिए)'
                  : 'Private by default'}
            </span>
          </div>

          <p className="text-[#e7d4da]/85 text-xs sm:text-sm leading-relaxed">
            {isPublic
              ? isHindi
                ? 'आपका बायोडाटा Explore पेज पर दिखेगा। आपकी सहमति से अन्य परिवार इसे देख सकेंगे।'
                : 'Your biodata will be listed on the Explore page so families can discover your profile.'
              : isHindi
                ? 'केवल आप इस बायोडाटा को देख सकते हैं और PDF डाउनलोड कर सकते हैं। आप डैशबोर्ड से कभी भी इसे पब्लिक कर सकते हैं।'
                : 'Only you can view and download PDF. Public listing stays off unless you explicitly switch it on here or later from your Dashboard.'}
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={isPublic}
          aria-label={isHindi ? 'प्रोफ़ाइल को पब्लिक करें' : 'Make this biodata public'}
          onClick={() => onChange(!isPublic)}
          className={`relative w-12 h-7 rounded-full transition-colors duration-300 flex-shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 ${
            isPublic ? 'bg-yellow-600' : 'bg-red-950/80 border border-red-800/60'
          }`}
        >
          <span
            className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow transition-transform duration-300 ${
              isPublic ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    </div>
  );
}
