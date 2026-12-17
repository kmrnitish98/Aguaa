import React from 'react';
import PhotoUploader from './PhotoUploader';
import ReviewSummary from './ReviewSummary';
import PrivacyToggle from './PrivacyToggle';

export default function PhotoPrivacyStep({
  photoState,
  isPublic,
  setIsPublic,
  watch,
  onEditStep,
  design,
  restoredFromDraft = false,
  lang = 'en',
  t,
}) {
  return (
    <div className="space-y-6">
      <PhotoUploader
        images={photoState.images}
        coverId={photoState.coverId}
        setCoverId={photoState.setCoverId}
        dragActive={photoState.dragActive}
        lightboxImage={photoState.lightboxImage}
        setLightboxImage={photoState.setLightboxImage}
        fileInputRef={photoState.fileInputRef}
        processFiles={photoState.processFiles}
        handleDrop={photoState.handleDrop}
        handleDragOver={photoState.handleDragOver}
        handleDragLeave={photoState.handleDragLeave}
        removeImage={photoState.removeImage}
        moveImage={photoState.moveImage}
        uploading={photoState.uploading}
        uploadProgress={photoState.uploadProgress}
        restoredFromDraft={restoredFromDraft}
        lang={lang}
        t={t}
      />

      <ReviewSummary
        watch={watch}
        onEditStep={onEditStep}
        imagesCount={photoState.images.length}
        design={design}
        lang={lang}
      />

      <PrivacyToggle
        isPublic={isPublic}
        onChange={setIsPublic}
        lang={lang}
        t={t}
      />

      <p
        className="text-center text-emerald-300/90 text-sm font-medium px-4"
        style={lang === 'hi' ? { fontFamily: "'Noto Sans Devanagari', sans-serif" } : undefined}
      >
        {t('almostDone')}
      </p>
    </div>
  );
}
