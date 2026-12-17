import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useLang } from '@/hooks/useLang';
import { useAuth } from '@/hooks/useAuth';
import { useBiodata } from '@/hooks/useBiodata';
import { selectedDesign } from '@/utils/routeBuilders';
import { useBiodataForm } from '../hooks/useBiodataForm';
import { usePhotoUpload } from '../hooks/usePhotoUpload';
import { useBiodataDraft } from '../hooks/useBiodataDraft';
import { useBiodataSubmit } from '../hooks/useBiodataSubmit';
import BiodataForm from '../components/create/BiodataForm';

export default function CreateBiodataPage() {
  const { lang, t } = useLang();
  const { currentUser } = useAuth();
  const { create, loading: saving } = useBiodata();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [restoredTemplateId, setRestoredTemplateId] = useState('');
  const urlTemplateId = searchParams.get('template');
  const design = selectedDesign(urlTemplateId || restoredTemplateId);

  const photoState = usePhotoUpload({ t });
  const [saveErrorProxy, setSaveErrorProxy] = useState('');

  const formState = useBiodataForm({
    t,
    onErrorMessage: setSaveErrorProxy,
  });

  const {
    form: { watch, formState: { isSubmitting } },
    step,
    setStep,
    isPublic,
    extra,
    hydrateAuxiliary,
    resetAll,
  } = formState;

  const userKey = currentUser?._id || currentUser?.id || currentUser?.email;

  const getSnapshot = useCallback(() => ({
    formValues: watch(),
    ...extra,
    isPublic: false,
    step,
    templateId: design?.id || '',
  }), [watch, extra, step, design?.id]);

  const handleRestoreDraft = useCallback((draft) => {
    hydrateAuxiliary({ ...draft, isPublic: false });
    if (draft.step) setStep(draft.step);
    if (!urlTemplateId && draft.templateId) {
      setRestoredTemplateId(draft.templateId);
    }
  }, [hydrateAuxiliary, setStep, urlTemplateId]);

  const draftState = useBiodataDraft({
    enabled: true,
    userKey,
    getSnapshot,
    onRestore: handleRestoreDraft,
    dependencies: [
      extra.aboutMe,
      extra.partnerExpectations,
      extra.careerDescription,
      extra.familyDescription,
      extra.languagesKnown,
      extra.familyValues,
      extra.hobbies,
      extra.preferredEducation,
      extra.preferredProfession,
      extra.preferredCity,
      extra.brothersCount,
      extra.sistersCount,
      extra.marriedSiblings,
      extra.siblings,
      step,
    ],
  });

  // Auto-save React Hook Form field changes with debounce and clear stale error banner
  useEffect(() => {
    const sub = watch(() => {
      setSaveErrorProxy('');
      draftState.scheduleDraftSave();
    });
    return () => sub.unsubscribe();
  }, [watch, draftState]);

  const submitState = useBiodataSubmit({
    mode: 'create',
    designId: design?.id || '',
    mutate: create,
    uploadPendingImages: photoState.uploadPendingImages,
    coverId: photoState.coverId,
    isPublic,
    extra,
    clearDraft: draftState.clearDraft,
    navigate,
    t,
  });

  const { setSaveError: setSubmitSaveError } = submitState;

  // Sync proxy validation message from useBiodataForm -> useBiodataSubmit error slot
  useEffect(() => {
    setSubmitSaveError(saveErrorProxy);
  }, [saveErrorProxy, setSubmitSaveError]);

  const handleClearDraft = useCallback(() => {
    draftState.clearDraft();
    resetAll();
    photoState.clearLocalImages();
    setRestoredTemplateId('');
    submitState.setSaveError('');
    if (urlTemplateId) {
      const next = new URLSearchParams(searchParams);
      next.delete('template');
      setSearchParams(next, { replace: true });
    }
  }, [draftState, resetAll, photoState, submitState, urlTemplateId, searchParams, setSearchParams]);

  return (
    <BiodataForm
      mode="create"
      lang={lang}
      t={t}
      design={design}
      formState={formState}
      photoState={photoState}
      draftState={{
        ...draftState,
        onClearDraft: handleClearDraft,
      }}
      saveError={submitState.saveError}
      busy={saving || photoState.uploading || isSubmitting}
      onSubmit={submitState.submitForm}
    />
  );
}
