// src/models/conversationModel.js
const pool = require('../config/db');

/**
 * Create a new conversation for a contact.
 * Returns the inserted conversation row.
 */
const createConversation = async (contactId) => {
  const result = await pool.query(
    `INSERT INTO conversations (contact_id) VALUES ($1) RETURNING *`,
    [contactId]
  );
  return result.rows[0];
};

/**
 * Get paginated list of conversations with optional search on contact name or phone.
 * Returns rows with conversation fields and contact information.
 */
const getConversations = async ({ search = '', page = 1, limit = 10 }) => {
  const offset = (page - 1) * limit;
  const query = `
    SELECT c.*, ct.name AS contact_name, ct.phone AS contact_phone
    FROM conversations c
    JOIN contacts ct ON ct.id = c.contact_id
    WHERE ($1 = '' OR ct.name ILIKE '%' || $1 || '%' OR ct.phone ILIKE '%' || $1 || '%')
    ORDER BY COALESCE(c.last_message_at, c.created_at) DESC
    LIMIT $2 OFFSET $3`;
  const result = await pool.query(query, [search, limit, offset]);
  return result.rows;
};

/**
 * Get a single conversation by its id, including contact details.
 */
const getConversationById = async (id) => {
  const result = await pool.query(
    `SELECT c.*, ct.name AS contact_name, ct.phone AS contact_phone
     FROM conversations c
     JOIN contacts ct ON ct.id = c.contact_id
     WHERE c.id = $1`,
    [id]
  );
  return result.rows[0];
};

/**
 * Update the last_message_at timestamp for a conversation.
 */
const updateLastMessageAt = async (conversationId, timestamp = new Date()) => {
  await pool.query(
    `UPDATE conversations SET last_message_at = $1 WHERE id = $2`,
    [timestamp, conversationId]
  );
};

/**
 * Get a single conversation by contact_id.
 */
const getConversationByContactId = async (contactId) => {
  const result = await pool.query(
    `SELECT c.*, ct.name AS contact_name, ct.phone AS contact_phone
     FROM conversations c
     JOIN contacts ct ON ct.id = c.contact_id
     WHERE c.contact_id = $1 LIMIT 1`,
    [contactId]
  );
  return result.rows[0];
};

module.exports = {
  createConversation,
  getConversations,
  getConversationById,
  updateLastMessageAt,
  getConversationByContactId,
};
