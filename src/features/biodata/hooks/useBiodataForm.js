import { useState, useRef, useCallback, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { TOTAL_STEPS, STEP_VALIDATION_FIELDS } from '../constants/biodataConstants';
import { EMPTY_FORM_DEFAULTS } from '../utils/biodataFormatter';
import { findFirstInvalidField, focusInvalidFieldInDom } from '../validation/biodataValidation';

/**
 * Coordinates React Hook Form state, auxiliary multi-value fields,
 * multi-step navigation (with rapid-click lock), and accordion-aware error focus.
 */
export function useBiodataForm({ t, onErrorMessage }) {
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [isPublic, setIsPublic] = useState(false);

  // Auxiliary controlled fields not directly registered as plain inputs
  const [siblings, setSiblings] = useState([]);
  const [languagesKnown, setLanguagesKnown] = useState([]);
  const [brothersCount, setBrothersCount] = useState(0);
  const [sistersCount, setSistersCount] = useState(0);
  const [marriedSiblings, setMarriedSiblings] = useState(0);
  const [familyValues, setFamilyValues] = useState([]);
  const [familyDescription, setFamilyDescription] = useState('');
  const [careerDescription, setCareerDescription] = useState('');
  const [aboutMe, setAboutMe] = useState('');
  const [partnerExpectations, setPartnerExpectations] = useState('');
  const [hobbies, setHobbies] = useState([]);
  const [preferredEducation, setPreferredEducation] = useState([]);
  const [preferredProfession, setPreferredProfession] = useState([]);
  const [preferredCity, setPreferredCity] = useState([]);

  const nextLockRef = useRef(false);

  const form = useForm({
    defaultValues: EMPTY_FORM_DEFAULTS,
    mode: 'onTouched',
    reValidateMode: 'onChange',
  });

  const { reset, setValue, trigger, getFieldState, formState } = form;

  const hydrateAuxiliary = useCallback((state = {}) => {
    if (state.formValues) reset(state.formValues);
    if (state.languagesKnown !== undefined) setLanguagesKnown(state.languagesKnown);
    if (state.careerDescription !== undefined) setCareerDescription(state.careerDescription);
    if (state.siblings !== undefined) setSiblings(state.siblings);
    if (state.brothersCount !== undefined) setBrothersCount(state.brothersCount);
    if (state.sistersCount !== undefined) setSistersCount(state.sistersCount);
    if (state.marriedSiblings !== undefined) setMarriedSiblings(state.marriedSiblings);
    if (state.familyValues !== undefined) setFamilyValues(state.familyValues);
    if (state.familyDescription !== undefined) setFamilyDescription(state.familyDescription);
    if (state.aboutMe !== undefined) setAboutMe(state.aboutMe);
    if (state.partnerExpectations !== undefined) setPartnerExpectations(state.partnerExpectations);
    if (state.hobbies !== undefined) setHobbies(state.hobbies);
    if (state.preferredEducation !== undefined) setPreferredEducation(state.preferredEducation);
    if (state.preferredProfession !== undefined) setPreferredProfession(state.preferredProfession);
    if (state.preferredCity !== undefined) setPreferredCity(state.preferredCity);
    if (state.isPublic !== undefined) setIsPublic(Boolean(state.isPublic));

    const pi = state.formValues?.personalInfo || {};
    if (pi.maritalStatus) setValue('personalInfo.maritalStatus', pi.maritalStatus);
    if (pi.complexion) setValue('personalInfo.complexion', pi.complexion);
    if (pi.manglikStatus) setValue('personalInfo.manglikStatus', pi.manglikStatus);
    if (pi.dietPreference) setValue('personalInfo.dietPreference', pi.dietPreference);
    if (pi.smoking) setValue('personalInfo.smoking', pi.smoking);
    if (pi.drinking) setValue('personalInfo.drinking', pi.drinking);
  }, [reset, setValue]);

  const resetAll = useCallback(() => {
    hydrateAuxiliary({
      formValues: EMPTY_FORM_DEFAULTS,
      languagesKnown: [],
      careerDescription: '',
      siblings: [],
      brothersCount: 0,
      sistersCount: 0,
      marriedSiblings: 0,
      familyValues: [],
      familyDescription: '',
      aboutMe: '',
      partnerExpectations: '',
      hobbies: [],
      preferredEducation: [],
      preferredProfession: [],
      preferredCity: [],
      isPublic: false,
    });
    setDirection(-1);
    setStep(1);
  }, [hydrateAuxiliary]);

  const goToStep = useCallback((targetStep) => {
    const clamped = Math.max(1, Math.min(TOTAL_STEPS, targetStep));
    setDirection(clamped >= step ? 1 : -1);
    setStep(clamped);
    onErrorMessage?.('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step, onErrorMessage]);

  const goNext = useCallback(async () => {
    if (nextLockRef.current) return false;
    nextLockRef.current = true;
    try {
      const fieldsToCheck = STEP_VALIDATION_FIELDS[step] || [];
      const valid = await trigger(fieldsToCheck);
      if (!valid) {
        onErrorMessage?.(t('fillRequired'));
        const firstInvalid = findFirstInvalidField(fieldsToCheck, getFieldState);
        if (firstInvalid) {
          focusInvalidFieldInDom(firstInvalid);
        } else {
          // Inspect full formState.errors if nested path didn't match getFieldState
          onErrorMessage?.(t('fillRequired'));
        }
        return false;
      }
      onErrorMessage?.('');
      setDirection(1);
      setStep((s) => Math.min(s + 1, TOTAL_STEPS));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    } finally {
      nextLockRef.current = false;
    }
  }, [step, trigger, getFieldState, onErrorMessage, t]);

  const goPrev = useCallback(() => {
    onErrorMessage?.('');
    setDirection(-1);
    setStep((s) => Math.max(s - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [onErrorMessage]);

  // Warn before accidental tab close when dirty
  useEffect(() => {
    if (!formState.isDirty) return;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [formState.isDirty]);

  const extra = {
    languagesKnown,
    careerDescription,
    siblings,
    brothersCount,
    sistersCount,
    marriedSiblings,
    familyValues,
    familyDescription,
    aboutMe,
    partnerExpectations,
    hobbies,
    preferredEducation,
    preferredProfession,
    preferredCity,
  };

  return {
    form,
    step,
    setStep,
    direction,
    goToStep,
    goNext,
    goPrev,
    isPublic,
    setIsPublic,
    extra,
    siblings, setSiblings,
    languagesKnown, setLanguagesKnown,
    brothersCount, setBrothersCount,
    sistersCount, setSistersCount,
    marriedSiblings, setMarriedSiblings,
    familyValues, setFamilyValues,
    familyDescription, setFamilyDescription,
    careerDescription, setCareerDescription,
    aboutMe, setAboutMe,
    partnerExpectations, setPartnerExpectations,
    hobbies, setHobbies,
    preferredEducation, setPreferredEducation,
    preferredProfession, setPreferredProfession,
    preferredCity, setPreferredCity,
    hydrateAuxiliary,
    resetAll,
  };
}
