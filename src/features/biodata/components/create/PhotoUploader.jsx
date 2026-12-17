import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Crown,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  UploadCloud,
  X,
  Info,
} from 'lucide-react';
import { MAX_IMAGES } from '../../constants/biodataConstants';

const Lightbox = ({ image, onClose }) => {
  if (!image) return null;
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label="Photo lightbox preview"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photo preview"
          className="absolute top-6 right-6 text-white/70 hover:text-white transition-colors p-2"
        >
          <X className="w-8 h-8" aria-hidden="true" />
        </button>
        <motion.img
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          src={image.preview}
          alt="Full photo preview"
          className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        />
      </motion.div>
    </AnimatePresence>
  );
};

export default function PhotoUploader({
  images = [],
  coverId,
  setCoverId,
  dragActive,
  lightboxImage,
  setLightboxImage,
  fileInputRef,
  processFiles,
  handleDrop,
  handleDragOver,
  handleDragLeave,
  removeImage,
  moveImage,
  uploading,
  uploadProgress,
  restoredFromDraft = false,
  lang = 'en',
  t,
}) {
  const isHindi = lang === 'hi';

  return (
    <div>
      {restoredFromDraft && images.length === 0 && (
        <div
          className="mb-4 flex items-start gap-2.5 rounded-2xl border border-amber-500/35 bg-amber-950/35 px-4 py-3 text-xs sm:text-sm text-amber-100"
          style={isHindi ? { fontFamily: "'Noto Sans Devanagari', sans-serif" } : undefined}
        >
          <Info className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            {isHindi
              ? 'आपका ड्राफ्ट टेक्स्ट पुनर्स्थापित कर दिया गया है। सुरक्षा कारणों से, यदि आपने पहले कोई फोटो चुनी थी, तो कृपया उसे दोबारा चुनें।'
              : 'Your saved draft text has been restored. For browser privacy & security, please re-select your photo(s) before saving.'}
          </span>
        </div>
      )}

      <div className="glass-card border border-yellow-900/25 rounded-3xl p-5 sm:p-7 shadow-luxury">
        <div className="flex flex-wrap justify-between items-center gap-2 mb-5">
          <div>
            <h3 className="text-white font-semibold text-base">{t('profileGallery')}</h3>
            <p className="text-xs text-[#e7d4da]/70">{t('profileGalleryDesc')}</p>
          </div>
          <span className="text-xs text-yellow-400 bg-yellow-900/30 border border-yellow-700/40 px-3 py-1 rounded-full">
            {images.length}/{MAX_IMAGES} {t('uploaded')}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <AnimatePresence>
            {images.map((img, index) => (
              <motion.div
                key={img.id}
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                className={`relative group aspect-[3/4] rounded-2xl overflow-hidden glass-premium border-2 transition-all duration-300 ${
                  coverId === img.id
                    ? 'border-yellow-500 shadow-gold-glow'
                    : 'border-transparent hover:border-yellow-700/50'
                }`}
                onClick={() => setLightboxImage(img)}
              >
                <img
                  src={img.preview}
                  alt={`Uploaded biodata photo ${index + 1}`}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/30 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-2.5 cursor-pointer">
                  <div className="flex justify-between items-start gap-1">
                    {coverId === img.id ? (
                      <span className="bg-yellow-500 text-black text-[10px] font-bold px-2 py-1 rounded-full flex items-center gap-1 shadow">
                        <Crown className="w-3 h-3" aria-hidden="true" />
                        <span>{t('cover')}</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCoverId(img.id);
                        }}
                        className="bg-black/65 backdrop-blur text-white/90 hover:text-yellow-300 text-[10px] font-medium px-2 py-1 rounded-full border border-white/15"
                      >
                        {t('setCover')}
                      </button>
                    )}

                    <button
                      type="button"
                      aria-label={`Remove photo ${index + 1}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        removeImage(img.id);
                      }}
                      className="bg-red-900/90 hover:bg-red-600 text-white p-1.5 rounded-full transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex justify-center items-center gap-2">
                    {index > 0 && (
                      <button
                        type="button"
                        aria-label={`Move photo ${index + 1} left`}
                        onClick={(e) => {
                          e.stopPropagation();
                          moveImage(img.id, -1);
                        }}
                        className="p-1.5 bg-black/65 hover:bg-black/85 rounded-full text-white border border-white/15"
                      >
                        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`Enlarge photo ${index + 1}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setLightboxImage(img);
                      }}
                      className="p-1.5 bg-yellow-600/90 hover:bg-yellow-500 rounded-full text-white border border-yellow-400/50"
                    >
                      <Maximize2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                    {index < images.length - 1 && (
                      <button
                        type="button"
                        aria-label={`Move photo ${index + 1} right`}
                        onClick={(e) => {
                          e.stopPropagation();
                          moveImage(img.id, 1);
                        }}
                        className="p-1.5 bg-black/65 hover:bg-black/85 rounded-full text-white border border-white/15"
                      >
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {images.length < MAX_IMAGES && (
            <div
              role="button"
              tabIndex={0}
              aria-label={images.length === 0 ? t('clickOrDrag') : t('addImage')}
              className={`${
                images.length === 0 ? 'col-span-2 sm:col-span-4 min-h-[190px]' : 'aspect-[3/4]'
              } flex flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer ${
                dragActive
                  ? 'border-yellow-400 bg-yellow-900/20'
                  : 'border-yellow-800/45 bg-red-950/20 hover:bg-red-950/40 hover:border-yellow-600/65'
              }`}
              onDragEnter={handleDragOver}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg, image/png, image/webp"
                onChange={(e) => {
                  e.preventDefault();
                  if (e.target.files?.length) processFiles(e.target.files);
                  e.target.value = '';
                }}
                className="hidden"
              />
              <div className="flex flex-col items-center justify-center p-5 text-center pointer-events-none">
                <div className="w-12 h-12 rounded-full bg-yellow-900/30 flex items-center justify-center mb-3">
                  <UploadCloud
                    className={`w-6 h-6 ${dragActive ? 'text-yellow-400 animate-bounce' : 'text-yellow-500'}`}
                    aria-hidden="true"
                  />
                </div>
                <p className="text-sm font-medium text-white mb-1">
                  {images.length === 0 ? t('clickOrDrag') : t('addImage')}
                </p>
                {images.length === 0 && <p className="text-xs text-[#e7d4da]/70 px-4">{t('highQuality')}</p>}
              </div>
            </div>
          )}
        </div>

        {uploading && (
          <div className="w-full mt-5">
            <div className="flex justify-between text-xs text-gray-300 mb-2">
              <span className="animate-pulse text-yellow-400">{t('uploading')}</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="h-1.5 bg-red-950/60 rounded-full overflow-hidden border border-red-900/30">
              <motion.div
                className="h-full bg-gradient-to-r from-yellow-700 via-yellow-500 to-yellow-300 rounded-full"
                animate={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <Lightbox image={lightboxImage} onClose={() => setLightboxImage(null)} />
    </div>
  );
}
