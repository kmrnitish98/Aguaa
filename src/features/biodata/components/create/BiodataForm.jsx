import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TOTAL_STEPS } from '../../constants/biodataConstants';
import FormHeader from './FormHeader';
import FormProgress from './FormProgress';
import FormNavigation from './FormNavigation';
import PersonalDetailsStep from './PersonalDetailsStep';
import EducationContactStep from './EducationContactStep';
import PhotoPrivacyStep from './PhotoPrivacyStep';
import WeddingMandalaBackdrop from './WeddingMandalaBackdrop';

const slideVariants = {
  enter: (direction) => ({ x: direction > 0 ? 28 : -28, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction) => ({ x: direction < 0 ? 28 : -28, opacity: 0 }),
};

/**
 * Shared 3-step wedding-themed Biodata Form used by both CreateBiodataPage and EditBiodataPage.
 */
export default function BiodataForm({
  mode = 'create',
  lang = 'en',
  t,
  design,
  formState,
  photoState,
  draftState,
  saveError,
  busy = false,
  onSubmit,
}) {
  const isHindi = lang === 'hi';
  const titles = isHindi
    ? ['व्यक्तिगत जानकारी', 'पढ़ाई और संपर्क', 'फ़ोटो और गोपनीयता']
    : ['Personal details', 'Education & contact', 'Photo & privacy'];

  const {
    form: { register, handleSubmit, watch, setValue, getValues, formState: { errors } },
    step,
    direction,
    goToStep,
    goNext,
    goPrev,
    isPublic,
    setIsPublic,
    siblings,
    setSiblings,
    languagesKnown,
    setLanguagesKnown,
    brothersCount,
    setBrothersCount,
    sistersCount,
    setSistersCount,
    marriedSiblings,
    setMarriedSiblings,
    familyValues,
    setFamilyValues,
    familyDescription,
    setFamilyDescription,
    careerDescription,
    setCareerDescription,
    aboutMe,
    setAboutMe,
    partnerExpectations,
    setPartnerExpectations,
    hobbies,
    setHobbies,
    preferredEducation,
    setPreferredEducation,
    preferredProfession,
    setPreferredProfession,
    preferredCity,
    setPreferredCity,
  } = formState;

  const renderStep = () => {
    if (step === 1) {
      return (
        <PersonalDetailsStep
          register={register}
          errors={errors}
          watch={watch}
          setValue={setValue}
          t={t}
          lang={lang}
          languagesKnown={languagesKnown}
          setLanguagesKnown={setLanguagesKnown}
        />
      );
    }
    if (step === 2) {
      return (
        <EducationContactStep
          register={register}
          errors={errors}
          watch={watch}
          getValues={getValues}
          t={t}
          lang={lang}
          careerDescription={careerDescription}
          setCareerDescription={setCareerDescription}
          siblings={siblings}
          setSiblings={setSiblings}
          brothersCount={brothersCount}
          setBrothersCount={setBrothersCount}
          sistersCount={sistersCount}
          setSistersCount={setSistersCount}
          marriedSiblings={marriedSiblings}
          setMarriedSiblings={setMarriedSiblings}
          familyValues={familyValues}
          setFamilyValues={setFamilyValues}
          familyDescription={familyDescription}
          setFamilyDescription={setFamilyDescription}
          aboutMe={aboutMe}
          setAboutMe={setAboutMe}
          partnerExpectations={partnerExpectations}
          setPartnerExpectations={setPartnerExpectations}
          hobbies={hobbies}
          setHobbies={setHobbies}
          preferredEducation={preferredEducation}
          setPreferredEducation={setPreferredEducation}
          preferredProfession={preferredProfession}
          setPreferredProfession={setPreferredProfession}
          preferredCity={preferredCity}
          setPreferredCity={setPreferredCity}
        />
      );
    }
    return (
      <PhotoPrivacyStep
        photoState={photoState}
        isPublic={isPublic}
        setIsPublic={setIsPublic}
        watch={watch}
        onEditStep={goToStep}
        design={design}
        restoredFromDraft={Boolean(draftState?.restoredFromDraft)}
        lang={lang}
        t={t}
      />
    );
  };

  return (
    <div className="min-h-screen pt-20 sm:pt-24 pb-28 sm:pb-16 px-4 relative overflow-x-clip">
      <WeddingMandalaBackdrop />

      <div className="max-w-2xl mx-auto">
        <FormHeader
          mode={mode}
          lang={lang}
          t={t}
          design={design}
          hasSavedDraft={Boolean(draftState?.hasSavedDraft)}
          onClearDraft={draftState?.onClearDraft}
        />

        <div className="glass-card rounded-3xl p-5 sm:p-8 md:p-10 border border-[#d4a017]/25 shadow-luxury">
          <FormProgress
            step={step}
            titles={titles}
            lang={lang}
            t={t}
            draftSaved={Boolean(draftState?.draftSaved)}
            onSelectStep={goToStep}
            allowStepJump={mode === 'edit'}
          />

          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (step < TOTAL_STEPS) {
                goNext();
              } else {
                handleSubmit(onSubmit)(e);
              }
            }}
          >
            <div className="relative overflow-x-hidden min-h-[300px]">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={step}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.18, ease: 'easeInOut' }}
                >
                  {renderStep()}
                </motion.div>
              </AnimatePresence>
            </div>

            {(saveError || photoState.uploadError || draftState?.storageWarning) && (
              <div
                role="alert"
                className="mt-5 p-3.5 rounded-xl bg-red-950/70 border border-red-600/45 text-red-100 text-sm"
                style={isHindi ? { fontFamily: "'Noto Sans Devanagari', sans-serif" } : undefined}
              >
                {saveError || photoState.uploadError || draftState?.storageWarning}
              </div>
            )}

            <FormNavigation
              step={step}
              onPrev={goPrev}
              onNext={goNext}
              onSubmit={handleSubmit(onSubmit)}
              busy={busy}
              lang={lang}
              t={t}
              mode={mode}
            />
          </form>
        </div>
      </div>
    </div>
  );
}
