import React from 'react';
import { ChevronLeft, ChevronRight, Save } from 'lucide-react';
import Button from '@/components/ui/Button';
import { TOTAL_STEPS } from '../../constants/biodataConstants';

export default function FormNavigation({
  step,
  onPrev,
  busy = false,
  lang = 'en',
  t,
  mode = 'create',
}) {
  const isHindi = lang === 'hi';
  const finalLabel =
    mode === 'edit'
      ? isHindi
        ? 'बदलाव सहेजें'
        : 'Save Changes'
      : isHindi
        ? 'बायोडाटा सहेजें'
        : 'Save Biodata';

  return (
    <>
      {/* Desktop navigation */}
      <div className="hidden sm:flex justify-between items-center mt-10 pt-6 border-t border-red-900/25">
        <Button type="button" variant="ghost" size="md" onClick={onPrev} disabled={step === 1 || busy}>
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t('back')}</span>
        </Button>

        {step < TOTAL_STEPS ? (
          <Button type="submit" variant="primary" size="md" disabled={busy}>
            <span>{t('next')}</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        ) : (
          <Button type="submit" variant="gold" size="md" loading={busy}>
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>{finalLabel}</span>
          </Button>
        )}
      </div>

      {/* Mobile sticky navigation with safe-area bottom inset */}
      <div
        className="sm:hidden mobile-sticky-nav"
        style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      >
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onPrev}
            disabled={step === 1 || busy}
            className="flex-1 min-h-[44px]"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t('back')}</span>
          </Button>

          <div className="flex-shrink-0 text-center">
            <p className="text-[11px] text-[#e7d4da]/80 tabular-nums">
              {step}/{TOTAL_STEPS}
            </p>
            <div className="flex gap-1 mt-0.5">
              {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 w-4 rounded-full transition-colors ${
                    i < step ? 'bg-yellow-500' : 'bg-red-900/50'
                  }`}
                />
              ))}
            </div>
          </div>

          {step < TOTAL_STEPS ? (
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={busy}
              className="flex-1 min-h-[44px]"
            >
              <span>{t('next')}</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          ) : (
            <Button
              type="submit"
              variant="gold"
              size="sm"
              loading={busy}
              className="flex-1 min-h-[44px]"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{finalLabel}</span>
            </Button>
          )}
        </div>
      </div>
    </>
  );
}
