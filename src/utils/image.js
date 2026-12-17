/**
 * Utility functions for image optimization
 */

/**
 * Optimizes a Cloudinary image URL by injecting transformation parameters.
 * Forces automatic format selection (WebP/AVIF), automatic quality, and scales to the specified width.
 * 
 * @param {string} url - The original Cloudinary URL
 * @param {number} width - The desired width in pixels
 * @returns {string} - The optimized Cloudinary URL
 */
export const optimizeImage = (url, width = 800) => {
  if (!url || typeof url !== 'string') return url;
  
  // Only intercept Cloudinary URLs
  if (!url.includes('res.cloudinary.com')) return url;
  
  // If transformations are already applied, don't double apply
  if (url.includes('/upload/f_auto') || url.includes('/upload/q_auto')) {
    return url;
  }

  // Inject transformations right after '/upload/'
  const transformations = `f_auto,q_auto,w_${width},c_fill`;
  return url.replace('/upload/', `/upload/${transformations}/`);
};

/**
 * Compresses large portrait photos client-side via canvas before uploading.
 * Keeps already small files (< 350 KB) intact and falls back safely if unsupported.
 */
export const compressImage = (file, { maxDimension = 1400, quality = 0.84, minBytes = 350 * 1024 } = {}) =>
  new Promise((resolve) => {
    if (!file || typeof File === 'undefined' || !(file instanceof Blob)) {
      resolve(file);
      return;
    }
    if (file.size <= minBytes || !/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
      resolve(file);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            if (!blob || blob.size >= file.size) {
              resolve(file);
              return;
            }
            const cleanName = (file.name || 'photo.jpg').replace(/\.[^.]+$/, '') + '.jpg';
            resolve(new File([blob], cleanName, { type: 'image/jpeg', lastModified: Date.now() }));
          },
          'image/jpeg',
          quality
        );
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
