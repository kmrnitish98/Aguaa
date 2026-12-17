import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Check } from 'lucide-react';
import { TOTAL_STEPS } from '../../constants/biodataConstants';

export default function FormProgress({
  step,
  titles,
  lang = 'en',
  t,
  draftSaved = false,
  onSelectStep,
  allowStepJump = false,
}) {
  const isHindi = lang === 'hi';
  const progressPct = Math.round(((step - 1) / (TOTAL_STEPS - 1)) * 100);

  return (
    <div className="mb-6">
      {/* Step indicator strip */}
      <ol
        className="grid grid-cols-3 gap-2 mb-5"
        aria-label={isHindi ? 'फॉर्म के चरण' : 'Form steps'}
      >
        {titles.map((title, idx) => {
          const stepNum = idx + 1;
          const isCompleted = stepNum < step;
          const isCurrent = stepNum === step;
          const clickable = allowStepJump && stepNum <= step;

          return (
            <li key={stepNum}>
              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onSelectStep?.(stepNum)}
                className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-xl border text-left transition-all min-h-[44px] ${
                  isCurrent
                    ? 'bg-gradient-to-r from-[#d4a017]/20 to-red-950/60 border-[#d4a017]/70 text-white shadow-sm'
                    : isCompleted
                      ? 'bg-[#2a0e1b]/80 border-emerald-700/40 text-emerald-200 hover:border-yellow-600/50'
                      : 'bg-[#1a0710]/50 border-[#8f5e6c]/30 text-gray-400 cursor-default'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 ${
                    isCurrent
                      ? 'bg-[#d4a017] text-[#1a0409]'
                      : isCompleted
                        ? 'bg-emerald-600/80 text-white'
                        : 'bg-red-950/80 border border-red-800/40 text-gray-300'
                  }`}
                >
                  {isCompleted ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : stepNum}
                </span>
                <span
                  className="text-[11px] sm:text-xs font-medium truncate"
                  style={isHindi ? { fontFamily: "'Noto Sans Devanagari', 'Mukta', sans-serif" } : undefined}
                >
                  {title}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="flex items-center justify-between gap-2 mb-1">
        <h2
          className="text-lg sm:text-xl font-semibold text-white"
          style={
            isHindi
              ? { fontFamily: "'Noto Sans Devanagari', 'Playfair Display', serif" }
              : { fontFamily: 'Playfair Display, serif' }
          }
        >
          {t('stepOf')} {step} / {TOTAL_STEPS}: {titles[step - 1]}
        </h2>

        <AnimatePresence>
          {draftSaved && (
            <motion.div
              key="draft"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex items-center gap-1 text-emerald-300 text-xs font-medium tracking-wide auto-save-badge"
            >
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('draftSaved')}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-2 mb-1 h-1.5 bg-red-950/70 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-yellow-700 via-yellow-500 to-yellow-400 rounded-full"
          animate={{ width: `${Math.max(8, progressPct)}%` }}
          transition={{ duration: 0.35 }}
        />
      </div>
      <p className="text-[11px] text-[#e7d4da]/70 text-right">
        {progressPct}
        {t('complete')}
      </p>
    </div>
  );
}
