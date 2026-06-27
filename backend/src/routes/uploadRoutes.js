const express = require('express');
const { uploadImage, uploadVideo, uploadMedia } = require('../middleware/uploadMiddleware');
const {
  uploadProfilePhoto,
  uploadTemplateImage,
  uploadTemplateVideo,
  uploadCampaignMedia,
  deleteUploadedFile,
} = require('../controllers/uploadController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();
router.use(authMiddleware);

// POST routes with appropriate middleware and controller
router.post('/profile-photo', uploadImage, uploadProfilePhoto);
router.post('/template-image', uploadImage, uploadTemplateImage);
router.post('/template-video', uploadVideo, uploadTemplateVideo);
router.post('/campaign-media', uploadMedia, uploadCampaignMedia);

// DELETE route
router.delete('/', deleteUploadedFile);

module.exports = router;
