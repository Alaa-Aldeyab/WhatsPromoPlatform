// src/utils/imageCompression.js
// Utility to compress images using sharp before uploading.
// Exports a single async function `compressImage(buffer, mimeType)` that returns a Buffer.
// For non-image mime types, it returns the original buffer.

const sharp = require('sharp');

/**
 * Compress an image buffer based on its mime type.
 * Currently supports common image formats (jpeg, png, webp, gif).
 * Returns a Promise that resolves to a Buffer containing the (possibly) compressed image.
 */
async function compressImage(buffer, mimeType) {
  // If not an image, return original buffer unchanged
  if (!mimeType || !mimeType.startsWith('image/')) {
    return buffer;
  }

  // Determine output format based on mime type
  const format = mimeType.split('/')[1]; // e.g., jpeg, png

  // Configure sharp pipeline: resize to a max width of 1200px while preserving aspect ratio,
  // and apply reasonable quality settings.
  let pipeline = sharp(buffer).rotate(); // auto-orient based on EXIF

  // Resize only if width > 1200 to avoid upscaling small images
  pipeline = pipeline.resize({ width: 1200, withoutEnlargement: true });

  // Apply format-specific options
  switch (format) {
    case 'jpeg':
    case 'jpg':
      pipeline = pipeline.jpeg({ quality: 80, progressive: true });
      break;
    case 'png':
      pipeline = pipeline.png({ compressionLevel: 8, adaptiveFiltering: true });
      break;
    case 'webp':
      pipeline = pipeline.webp({ quality: 80 });
      break;
    case 'gif':
      // sharp converts GIF to still images; fallback to original buffer
      return buffer;
    default:
      // Unknown image type, return original buffer
      return buffer;
  }

  // Return final buffer
  return await pipeline.toBuffer();
}

module.exports = { compressImage };
