// src/controllers/conversationController.js
const { getConversations, getConversationById, updateLastMessageAt } = require('../models/conversationModel');
const { createMessage, getMessages, getLatestIncomingMessage } = require('../models/messageModel');
const pool = require('../config/db'); // for potential transaction usage

// Helper for error handling
const asyncHandler = fn => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// GET /conversations?search=&page=&limit=
const getConversationsHandler = asyncHandler(async (req, res) => {
  const { search = '', page = 1, limit = 10 } = req.query;
  const conversations = await getConversations({ search, page: Number(page), limit: Number(limit) });
  res.status(200).json({ success: true, data: conversations });
});

// GET /conversations/:id
const getConversationDetailsHandler = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const conversation = await getConversationById(id);
  if (!conversation) {
    return res.status(404).json({ success: false, message: 'Conversation not found' });
  }
  const messages = await getMessages(id, { page: 1, limit: 20 });
  res.status(200).json({ success: true, data: { conversation, messages } });
});

// GET /conversations/:id/messages?page=&limit=
const getMessagesHandler = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { page = 1, limit = 20 } = req.query;
  const conversation = await getConversationById(id);
  if (!conversation) {
    return res.status(404).json({ success: false, message: 'Conversation not found' });
  }
  const msgs = await getMessages(id, { page: Number(page), limit: Number(limit) });
  res.status(200).json({ success: true, data: msgs });
});

// POST /conversations/:id/incoming
const createIncomingMessageHandler = asyncHandler(async (req, res) => {
  const { id } = req.params; // conversation id
  const { content } = req.body;
  if (!content) {
    return res.status(400).json({ success: false, message: 'Content is required' });
  }
  const conversation = await getConversationById(id);
  if (!conversation) {
    return res.status(404).json({ success: false, message: 'Conversation not found' });
  }
  const message = await createMessage(id, 'incoming', content);
  await updateLastMessageAt(id, new Date());
  res.status(201).json({ success: true, data: message });
});

// POST /conversations/:id/outgoing
const createOutgoingMessageHandler = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { content } = req.body;
  if (!content) {
    return res.status(400).json({ success: false, message: 'Content is required' });
  }
  const conversation = await getConversationById(id);
  if (!conversation) {
    return res.status(404).json({ success: false, message: 'Conversation not found' });
  }
  // 24‑hour window check
  const latestIncoming = await getLatestIncomingMessage(id);
  if (!latestIncoming) {
    return res.status(403).json({ success: false, message: 'No incoming messages to reply to' });
  }
  const now = new Date();
  const diffMs = now - new Date(latestIncoming.sent_at);
  const hours24 = 24 * 60 * 60 * 1000;
  if (diffMs > hours24) {
    return res.status(403).json({ success: false, message: 'Reply window expired' });
  }
  const message = await createMessage(id, 'outgoing', content);
  await updateLastMessageAt(id, now);
  res.status(201).json({ success: true, data: message });
});

module.exports = {
  getConversations: getConversationsHandler,
  getConversationDetails: getConversationDetailsHandler,
  getMessages: getMessagesHandler,
  createIncomingMessage: createIncomingMessageHandler,
  createOutgoingMessage: createOutgoingMessageHandler,
};
