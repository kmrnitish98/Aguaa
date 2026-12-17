import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RotateCcw, Palette } from 'lucide-react';
import LanguageToggle from '@/components/ui/LanguageToggle';

export default function FormHeader({
  mode = 'create',
  lang = 'en',
  t,
  design,
  hasSavedDraft = false,
  onClearDraft,
}) {
  const isHindi = lang === 'hi';
  const fontStyle = isHindi ? { fontFamily: "'Noto Sans Devanagari', 'Mukta', sans-serif" } : undefined;

  return (
    <motion.div
      initial={{ opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center mb-6 sm:mb-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          {design && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4a017]/40 bg-[#d4a017]/15 px-3 py-1 text-xs font-medium text-[#ffdb90]">
              <Palette className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isHindi ? design.nameHi || design.name : design.name}</span>
              <Link
                to="/templates"
                className="ml-1 underline text-yellow-300 hover:text-white transition-colors"
              >
                {isHindi ? 'बदलें' : 'Change'}
              </Link>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {mode === 'create' && hasSavedDraft && onClearDraft && (
            <button
              type="button"
              onClick={onClearDraft}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-800/50 bg-red-950/40 text-xs font-medium text-red-200 hover:bg-red-900/50 hover:text-white transition-colors min-h-[36px]"
              style={fontStyle}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isHindi ? 'ड्राफ्ट साफ़ करें' : 'Clear draft'}</span>
            </button>
          )}
          <LanguageToggle />
        </div>
      </div>

      <h1
        className="text-3xl md:text-4xl font-light text-white mb-2"
        style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif" }}
      >
        {mode === 'edit' ? (
          <>
            {isHindi ? 'अपना ' : 'Edit Your '}
            <span className="text-yellow-400">{isHindi ? 'बायोडाटा सुधारें' : 'Biodata'}</span>
          </>
        ) : (
          <>
            {isHindi ? 'अपना ' : 'Create Your '}
            <span className="text-yellow-400">{isHindi ? 'बायोडाटा बनाएं' : 'Biodata'}</span>
          </>
        )}
      </h1>

      <p className="text-[#e7d4da]/80 text-sm sm:text-base max-w-lg mx-auto" style={fontStyle}>
        {mode === 'edit' ? t('editBiodataSubtitle') : t('createBiodataSubtitle')}
      </p>
    </motion.div>
  );
}
