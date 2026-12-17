import { useRef, useState, useCallback } from 'react';
import { withTimeout } from '../utils/biodataFormatter';
import { buildBiodataPayload } from '../utils/biodataPayload';

/**
 * Coordinates duplicate-click prevention, photo uploads, API create/update mutation,
 * timeout error normalization, draft cleanup, and post-save navigation.
 */
export function useBiodataSubmit({
  mode = 'create',
  biodataId = null,
  designId = '',
  mutate,
  uploadPendingImages,
  coverId,
  isPublic,
  extra,
  clearDraft,
  navigate,
  t,
}) {
  const submitLockRef = useRef(false);
  const [saveError, setSaveError] = useState('');

  const submitForm = useCallback(async (formData) => {
    if (submitLockRef.current) return;
    submitLockRef.current = true;
    setSaveError('');

    try {
      const finalPhotos = await uploadPendingImages();
      const payload = buildBiodataPayload({
        formData,
        extra,
        finalPhotos,
        coverId,
        isPublic,
        templateId: designId || '',
      });

      if (mode === 'edit') {
        await withTimeout(30000, mutate(biodataId, payload), 'SAVE');
        clearDraft?.();
        navigate(`/profile/${biodataId}`);
      } else {
        const createdId = await withTimeout(30000, mutate(payload), 'SAVE');
        clearDraft?.();
        navigate(designId ? `/preview/${createdId}/${designId}` : `/profile/${createdId}`);
      }
    } catch (err) {
      if (err?.message?.startsWith('TIMEOUT')) {
        setSaveError(t('timeoutError'));
      } else {
        setSaveError(`${t('saveFailedError')} ${err?.message || ''}`.trim());
      }
    } finally {
      submitLockRef.current = false;
    }
  }, [
    mode,
    biodataId,
    designId,
    mutate,
    uploadPendingImages,
    coverId,
    isPublic,
    extra,
    clearDraft,
    navigate,
    t,
  ]);

  return {
    saveError,
    setSaveError,
    submitForm,
  };
}
