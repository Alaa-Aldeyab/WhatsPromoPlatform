const db = require("../config/db");

// Fetch contacts by an array of ids
const getContactsByIds = async (ids) => {
  if (!Array.isArray(ids) || ids.length === 0) return [];
  const result = await db.query(
    `SELECT * FROM contacts WHERE id = ANY($1::int[])`,
    [ids]
  );
  return result.rows;
};

const getAllContacts = async (search, status, page, limit) => {
  const offset = (page - 1) * limit;

  const query = `
    SELECT *
    FROM contacts
    WHERE
      ($1 = '' OR name ILIKE '%' || $1 || '%' OR phone ILIKE '%' || $1 || '%')
      AND
      ($2 = '' OR status = $2)
    ORDER BY created_at DESC
    LIMIT $3 OFFSET $4
  `;

  const result = await db.query(query, [search, status, limit, offset]);
  return result.rows;
};

const getContactById = async (id) => {
  const result = await db.query(
    "SELECT * FROM contacts WHERE id = $1",
    [id]
  );

  return result.rows[0];
};

const addContact = async (store_id, name, phone, email, status) => {
  const result = await db.query(
    `INSERT INTO contacts
    (store_id, name, phone, email, status)
    VALUES ($1,$2,$3,$4,$5)
    RETURNING *`,
    [store_id, name, phone, email, status]
  );

  return result.rows[0];
};

const updateContact = async (id, name, phone, email, status) => {
  const result = await db.query(
    `UPDATE contacts
     SET name=$1, phone=$2, email=$3, status=$4
     WHERE id=$5
     RETURNING *`,
    [name, phone, email, status, id]
  );

  return result.rows[0];
};

const deleteContact = async (id) => {
  await db.query("DELETE FROM contacts WHERE id=$1", [id]);
};

// Bulk status update
const bulkUpdateStatus = async (ids, status) => {
  const result = await db.query(
    `UPDATE contacts SET status = $1 WHERE id = ANY($2::int[])`,
    [status, ids]
  );
  return result.rowCount;
};

// Bulk tag update
const bulkAddTags = async (contactIds, tagNames) => {
  const tagResult = await db.query(
    `SELECT id, name FROM tags WHERE name = ANY($1::text[])`,
    [tagNames]
  );
  const tagMap = {};
  tagResult.rows.forEach(row => (tagMap[row.name] = row.id));

  const values = [];
  const params = [];
  let idx = 1;
  contactIds.forEach(cId => {
    Object.values(tagMap).forEach(tId => {
      values.push(`($${idx}, $${idx + 1})`);
      params.push(cId, tId);
      idx += 2;
    });
  });
  if (values.length === 0) return 0;
  const insertResult = await db.query(
    `INSERT INTO contact_tags (contact_id, tag_id) VALUES ${values.join(', ')} ON CONFLICT DO NOTHING`,
    params
  );
  return insertResult.rowCount;
};

// CSV bulk insert
const bulkInsertFromRows = async (rows) => {
  if (rows.length === 0) return 0;
  const values = [];
  const params = [];
  let idx = 1;
  rows.forEach(r => {
    values.push(`($${idx}, $${idx + 1}, $${idx + 2}, $${idx + 3}, $${idx + 4})`);
    params.push(r.store_id || null, r.name, r.phone, r.email || null, r.status || null);
    idx += 5;
  });
  const result = await db.query(
    `INSERT INTO contacts (store_id, name, phone, email, status) VALUES ${values.join(', ')} RETURNING id`,
    params
  );
  return result.rowCount;
};

const getContactByPhone = async (phone) => {
  const result = await db.query(
    "SELECT * FROM contacts WHERE phone = $1 LIMIT 1",
    [phone]
  );
  return result.rows[0];
};

module.exports = {
  getAllContacts,
  getContactById,
  getContactByPhone,
  addContact,
  updateContact,
  deleteContact,
  bulkUpdateStatus,
  bulkAddTags,
  bulkInsertFromRows,
  getContactsByIds,
};