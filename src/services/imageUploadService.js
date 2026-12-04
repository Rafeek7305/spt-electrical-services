/**
 * Image Upload Service for S.P.T. Electrical Services Admin Panel.
 *
 * Compresses and converts the selected image to a lightweight Data URL
 * so it can be stored directly in Firebase Firestore on the free Spark plan
 * (no Firebase Storage / Blaze billing upgrade required).
 */

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB input limit
const MAX_IMAGE_WIDTH = 1000;
const MAX_DATA_URL_LENGTH = 750 * 1024; // Keep well below Firestore's 1 MB document limit

/**
 * Validates an image file before previewing or processing.
 * @param {File} file
 */
export const validateProjectImage = (file) => {
  if (!file) {
    throw new Error('Please select a project image.');
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Unsupported file format. Please upload a JPG, PNG, WEBP, or GIF image.');
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('Image size must be 10 MB or less.');
  }
};

const readFileAsDataUrl = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read the selected image file.'));
    reader.readAsDataURL(file);
  });
};

const compressImageDataUrl = (dataUrl) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const scale = img.width > MAX_IMAGE_WIDTH ? MAX_IMAGE_WIDTH / img.width : 1;
        const targetWidth = Math.round(img.width * scale);
        const targetHeight = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }

        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        let quality = 0.8;
        let compressed = canvas.toDataURL('image/jpeg', quality);
        while (compressed.length > MAX_DATA_URL_LENGTH && quality > 0.4) {
          quality -= 0.1;
          compressed = canvas.toDataURL('image/jpeg', quality);
        }

        if (compressed.length > MAX_DATA_URL_LENGTH) {
          reject(new Error('Image is still too large after compression. Please choose a smaller image.'));
          return;
        }

        resolve(compressed);
      } catch (err) {
        reject(new Error('Failed to process the selected image.', { cause: err }));
      }
    };
    img.onerror = () => reject(new Error('Invalid image file.'));
    img.src = dataUrl;
  });
};

/**
 * Validates and compresses a project image into a Firestore-ready Data URL.
 * @param {File} file
 * @returns {Promise<{ url: string, fileName: string }>}
 */
export const uploadProjectImage = async (file) => {
  validateProjectImage(file);
  const rawDataUrl = await readFileAsDataUrl(file);
  const url = await compressImageDataUrl(rawDataUrl);

  return {
    url,
    fileName: file.name
  };
};
