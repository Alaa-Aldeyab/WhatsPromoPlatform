// src/routes/conversationRoutes.js
const express = require('express');
const router = express.Router();
const {
  getConversations,
  getConversationDetails,
  getMessages,
  createIncomingMessage,
  createOutgoingMessage,
} = require('../controllers/conversationController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/', getConversations);
router.get('/:id', getConversationDetails);
router.get('/:id/messages', getMessages);
router.post('/:id/incoming', createIncomingMessage);
router.post('/:id/outgoing', createOutgoingMessage);

module.exports = router;
