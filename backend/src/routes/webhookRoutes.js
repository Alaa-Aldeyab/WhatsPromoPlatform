const express = require('express');
const router = express.Router();
const webhookController = require('../controllers/webhookController');

// Webhook Verification (GET)
router.get('/', webhookController.verifyWebhook);

// Webhook Event Processing (POST)
router.post('/', webhookController.processWebhook);

module.exports = router;
