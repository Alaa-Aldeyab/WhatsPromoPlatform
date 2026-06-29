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

  // --- NEW: Send to Meta API as a free-form text message (valid within 24h window) ---
  const token = (process.env.WHATSAPP_ACCESS_TOKEN || "").trim();
  const phoneNumberId = (process.env.WHATSAPP_PHONE_NUMBER_ID || "").trim();
  let metaMessageId = null;

  if (token && phoneNumberId) {
    const fetch = require("node-fetch");
    // Normalize phone (assuming conversation.contact_phone is in DB in local format)
    const digits = String(conversation.contact_phone).replace(/\D/g, "");
    let normalizedTo = digits;
    if (digits.startsWith("00")) normalizedTo = digits.slice(2);
    else if (digits.startsWith("0") && digits.length <= 10) normalizedTo = "962" + digits.slice(1);

    const url = `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`;
    const payload = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: normalizedTo,
      type: "text",
      text: {
        preview_url: false,
        body: content
      }
    };

    const metaRes = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
    
    if (metaRes.ok) {
      const data = await metaRes.json();
      metaMessageId = data.messages?.[0]?.id;
    } else {
      const errorData = await metaRes.text();
      console.error("Meta API error in conversation reply:", errorData);
      return res.status(500).json({ success: false, message: 'Failed to send message to Meta API' });
    }
  }

  // Save outgoing message to DB
  const message = await createMessage(id, 'outgoing', content, metaMessageId, 'sent');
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
