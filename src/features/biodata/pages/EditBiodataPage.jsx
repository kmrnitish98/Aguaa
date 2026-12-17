import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLang } from '@/hooks/useLang';
import { useBiodata } from '@/hooks/useBiodata';
import { selectedDesign } from '@/utils/routeBuilders';
import { mapBiodataToFormState } from '../utils/biodataPayload';
import { useBiodataForm } from '../hooks/useBiodataForm';
import { usePhotoUpload } from '../hooks/usePhotoUpload';
import { useBiodataSubmit } from '../hooks/useBiodataSubmit';
import BiodataForm from '../components/create/BiodataForm';

export default function EditBiodataPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lang, t } = useLang();
  const { update, fetchByUser, loading: saving } = useBiodata();

  const [loadingData, setLoadingData] = useState(true);
  const [templateId, setTemplateId] = useState('');
  const [saveErrorProxy, setSaveErrorProxy] = useState('');

  const photoState = usePhotoUpload({ t });
  const { hydrateImages } = photoState;

  const formState = useBiodataForm({
    t,
    onErrorMessage: setSaveErrorProxy,
  });
  const {
    form: { watch, formState: { isSubmitting } },
    isPublic,
    extra,
    hydrateAuxiliary,
  } = formState;

  useEffect(() => {
    const sub = watch(() => setSaveErrorProxy(''));
    return () => sub.unsubscribe();
  }, [watch]);

  const submitState = useBiodataSubmit({
    mode: 'edit',
    biodataId: id,
    designId: templateId,
    mutate: update,
    uploadPendingImages: photoState.uploadPendingImages,
    coverId: photoState.coverId,
    isPublic,
    extra,
    navigate,
    t,
  });

  const { setSaveError } = submitState;

  useEffect(() => {
    setSaveError(saveErrorProxy);
  }, [saveErrorProxy, setSaveError]);

  useEffect(() => {
    let active = true;
    const loadExisting = async () => {
      try {
        const datas = await fetchByUser();
        if (!active) return;
        const record = datas.find((b) => b._id === id);
        if (!record) {
          navigate('/dashboard', { replace: true });
          return;
        }
        const mapped = mapBiodataToFormState(record);
        hydrateAuxiliary(mapped);
        hydrateImages(mapped.images, mapped.coverId);
        if (mapped.templateId) setTemplateId(mapped.templateId);
      } catch {
        if (active) setSaveError('Failed to load biodata.');
      } finally {
        if (active) setLoadingData(false);
      }
    };
    loadExisting();
    return () => { active = false; };
  }, [id, fetchByUser, hydrateAuxiliary, hydrateImages, navigate, setSaveError]);

  if (loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#160309]">
        <div
          role="status"
          aria-label="Loading biodata"
          className="w-10 h-10 border-4 border-yellow-700/30 border-t-yellow-500 rounded-full animate-spin"
        />
      </div>
    );
  }

  return (
    <BiodataForm
      mode="edit"
      lang={lang}
      t={t}
      design={selectedDesign(templateId)}
      formState={formState}
      photoState={photoState}
      draftState={null}
      saveError={submitState.saveError}
      busy={saving || photoState.uploading || isSubmitting}
      onSubmit={submitState.submitForm}
    />
  );
}
