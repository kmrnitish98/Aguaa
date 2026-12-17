import { useState, useRef, useEffect, useCallback } from 'react';
import { compressImage } from '@/utils/image';
import { useUpload } from '@/hooks/useUpload';
import { MAX_IMAGES, MAX_FILE_SIZE } from '../constants/biodataConstants';
import { withTimeout } from '../utils/biodataFormatter';

/**
 * Manages multi-photo selection, client compression, ordering, cover selection,
 * lightbox preview, objectURL cleanup, and batched upload to Cloudinary.
 *
 * @param {{ t: (key: string) => string }} params
 */
export function usePhotoUpload({ t }) {
  const { upload, progress: uploadProgress, uploading } = useUpload();

  const [images, setImages] = useState([]);
  const [coverId, setCoverId] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);
  const imagesRef = useRef([]);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  // Revoke any local blob URLs on unmount to avoid memory leaks
  useEffect(() => {
    return () => {
      for (const img of imagesRef.current) {
        if (img.file && img.preview && img.preview.startsWith('blob:')) {
          URL.revokeObjectURL(img.preview);
        }
      }
    };
  }, []);

  const hydrateImages = useCallback((initialImages = [], initialCoverId = null) => {
    setImages(initialImages);
    setCoverId(initialCoverId);
  }, []);

  const processFiles = useCallback(async (files) => {
    setUploadError('');
    const fileArray = Array.from(files || []);
    const remaining = MAX_IMAGES - images.length;

    if (remaining <= 0) {
      setUploadError(t('maxImagesError'));
      return;
    }

    const toAdd = fileArray.slice(0, remaining);
    const added = [];

    for (const file of toAdd) {
      if (!file.type.startsWith('image/')) {
        setUploadError(t('imageOnlyError'));
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        setUploadError(t('fileSizeError'));
        continue;
      }
      try {
        const compressed = await compressImage(file, 900, 900, 0.85);
        const preview = URL.createObjectURL(compressed);
        const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        added.push({ id, file: compressed, preview });
      } catch {
        setUploadError(t('imageOnlyError'));
      }
    }

    if (added.length > 0) {
      const updated = [...images, ...added];
      setImages(updated);
      if (!coverId) setCoverId(updated[0].id);
    }
  }, [images, coverId, t]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.length) processFiles(e.dataTransfer.files);
  }, [processFiles]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragActive(false);
  }, []);

  const removeImage = useCallback((id) => {
    setImages((prev) => {
      const target = prev.find((img) => img.id === id);
      if (target?.file && target.preview?.startsWith('blob:')) {
        URL.revokeObjectURL(target.preview);
      }
      const next = prev.filter((img) => img.id !== id);
      if (coverId === id) {
        setCoverId(next[0]?.id || null);
      }
      return next;
    });
  }, [coverId]);

  const moveImage = useCallback((id, direction) => {
    setImages((prev) => {
      const idx = prev.findIndex((img) => img.id === id);
      if (idx === -1) return prev;
      const newIdx = idx + direction;
      if (newIdx < 0 || newIdx >= prev.length) return prev;
      const updated = [...prev];
      const [item] = updated.splice(idx, 1);
      updated.splice(newIdx, 0, item);
      return updated;
    });
  }, []);

  const clearLocalImages = useCallback(() => {
    setImages((prev) => {
      for (const img of prev) {
        if (img.file && img.preview?.startsWith('blob:')) {
          URL.revokeObjectURL(img.preview);
        }
      }
      return [];
    });
    setCoverId(null);
    setUploadError('');
  }, []);

  /**
   * Uploads new local File objects sequentially and preserves existing remote URLs.
   * @returns {Promise<Array<{ url: string, publicId: string, id: string }>>}
   */
  const uploadPendingImages = useCallback(async () => {
    const finalPhotos = [];
    for (const img of images) {
      if (img.file) {
        const result = await withTimeout(30000, upload(img.file), 'UPLOAD');
        finalPhotos.push({
          url: result.photoURL,
          publicId: result.photoPublicId,
          id: img.id,
        });
      } else if (img.url) {
        finalPhotos.push({
          url: img.url,
          publicId: img.publicId,
          id: img.id,
        });
      }
    }
    return finalPhotos;
  }, [images, upload]);

  return {
    images,
    coverId,
    setCoverId,
    dragActive,
    lightboxImage,
    setLightboxImage,
    uploadError,
    setUploadError,
    uploadProgress,
    uploading,
    fileInputRef,
    hydrateImages,
    processFiles,
    handleDrop,
    handleDragOver,
    handleDragLeave,
    removeImage,
    moveImage,
    clearLocalImages,
    uploadPendingImages,
  };
}
