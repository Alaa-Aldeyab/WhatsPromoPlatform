const express = require('express');
const router = express.Router();

// Controllers
const {
  getStoreSettings,
  updateStoreSettings,
  connectWhatsApp,
  disconnectWhatsApp,
  getWhatsAppAccount,
} = require('../controllers/settingsController');

// Middleware
const authMiddleware = require('../middleware/authMiddleware');

// Store settings
router.get('/', authMiddleware, getStoreSettings);
router.post('/', authMiddleware, updateStoreSettings);

// WhatsApp account management
router.post('/whatsapp/connect', authMiddleware, connectWhatsApp);
router.post('/whatsapp/disconnect', authMiddleware, disconnectWhatsApp);
router.get('/whatsapp/status', authMiddleware, getWhatsAppAccount);

module.exports = router;
