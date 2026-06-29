// src/models/messageModel.js
const pool = require('../config/db');

/**
 * Create a new message for a conversation.
 * direction should be 'incoming' or 'outgoing'.
 */
const createMessage = async (conversationId, direction, content, metaMessageId = null, status = 'sent') => {
  const result = await pool.query(
    `INSERT INTO messages (conversation_id, direction, content, meta_message_id, status) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [conversationId, direction, content, metaMessageId, status]
  );
  return result.rows[0];
};

/**
 * Get paginated messages for a conversation ordered by sent_at ascending.
 */
const getMessages = async (conversationId, { page = 1, limit = 20 } = {}) => {
  const offset = (page - 1) * limit;
  const result = await pool.query(
    `SELECT * FROM messages WHERE conversation_id = $1 ORDER BY sent_at ASC LIMIT $2 OFFSET $3`,
    [conversationId, limit, offset]
  );
  return result.rows;
};

/**
 * Get the most recent incoming message for a conversation.
 * Used for 24‑hour reply window validation.
 */
const getLatestIncomingMessage = async (conversationId) => {
  const result = await pool.query(
    `SELECT * FROM messages WHERE conversation_id = $1 AND direction = 'incoming' ORDER BY sent_at DESC LIMIT 1`,
    [conversationId]
  );
  return result.rows[0];
};

/**
 * Update message status by Meta message ID.
 */
const updateMessageStatus = async (metaMessageId, status) => {
  const result = await pool.query(
    `UPDATE messages SET status = $1 WHERE meta_message_id = $2 RETURNING *`,
    [status, metaMessageId]
  );
  return result.rows[0];
};

module.exports = {
  createMessage,
  getMessages,
  getLatestIncomingMessage,
  updateMessageStatus,
};
