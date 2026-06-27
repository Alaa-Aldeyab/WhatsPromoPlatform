// src/middleware/uploadMiddleware.js
// Middleware for handling file uploads using multer.
// Provides three exports used by uploadRoutes:
//   uploadImage  - for image uploads
//   uploadVideo  - for video uploads
//   uploadMedia  - for generic media (image or video) uploads
// All middlewares store files in memory as buffers, which the uploadController expects.

const multer = require('multer');

// Use memory storage so files are available as buffer in req.file
const storage = multer.memoryStorage();

// Basic upload handler – expects a form field named 'file'
const upload = multer({ storage });

// Export separate handlers; they currently share the same configuration.
// More specific validation can be added if needed.
module.exports.uploadImage = upload.single('file');
module.exports.uploadVideo = upload.single('file');
module.exports.uploadMedia = upload.single('file');
