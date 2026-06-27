const cloudinary = require('../config/cloudinary');
const { compressImage } = require('../utils/imageCompression');
const streamifier = require('streamifier');


// Helper to upload buffer to Cloudinary
const uploadToCloudinary = async (buffer, folder, resourceType) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: resourceType },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
};

// ---------- Controllers ----------

// 1. Upload Profile Photo (images only)
const uploadProfilePhoto = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Missing file' });
    }
    // Compress image before upload
    const compressedBuffer = await compressImage(req.file.buffer, req.file.mimetype);
    const result = await uploadToCloudinary(compressedBuffer, 'profile', 'image');
    res.status(200).json({ success: true, url: result.secure_url });
  } catch (err) {
    next(err);
  }
};

// 2. Upload Template Image (images only)
const uploadTemplateImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Missing file' });
    }
    const compressedBuffer = await compressImage(req.file.buffer, req.file.mimetype);
    const result = await uploadToCloudinary(compressedBuffer, 'templates', 'image');
    res.status(200).json({ success: true, url: result.secure_url });
  } catch (err) {
    next(err);
  }
};

// 3. Upload Template Video (videos only, no compression)
const uploadTemplateVideo = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Missing file' });
    }
    const result = await uploadToCloudinary(req.file.buffer, 'templates', 'video');
    res.status(200).json({ success: true, url: result.secure_url });
  } catch (err) {
    next(err);
  }
};

// 4. Upload Campaign Media (images or videos)
const uploadCampaignMedia = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Missing file' });
    }
    const mime = req.file.mimetype || '';
    const isImage = mime.startsWith('image/');
    const buffer = isImage ? await compressImage(req.file.buffer, req.file.mimetype) : req.file.buffer;
    const resourceType = isImage ? 'image' : 'video';
    const result = await uploadToCloudinary(buffer, 'campaigns', resourceType);
    res.status(200).json({ success: true, url: result.secure_url });
  } catch (err) {
    next(err);
  }
};

// 5. Delete Uploaded File
// Expecting { publicId } in the request body (public_id without folder prefix is fine)
const deleteUploadedFile = async (req, res, next) => {
  try {
    const { fileName } = req.body;
    if (!fileName) {
      return res.status(400).json({ success: false, message: 'Missing fileName' });
    }
    const result = await cloudinary.uploader.destroy(fileName);
    if (result.result === 'not found') {
      return res.status(404).json({ success: false, message: 'File not found' });
    }
    if (result.result !== 'ok') {
      return res.status(500).json({ success: false, message: 'Deletion failed' });
    }
    res.status(200).json({ success: true, message: 'File deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  uploadProfilePhoto,
  uploadTemplateImage,
  uploadTemplateVideo,
  uploadCampaignMedia,
  deleteUploadedFile,
};
