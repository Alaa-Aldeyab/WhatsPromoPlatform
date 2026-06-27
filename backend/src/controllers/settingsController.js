const pool = require('../config/db');

/** Helper: get store id for authenticated user */
const getStoreId = async (userId) => {
  const result = await pool.query(
    `SELECT id FROM stores WHERE user_id = $1`,
    [userId]
  );
  return result.rows.length ? result.rows[0].id : null;
};

// GET /api/settings/store
const getStoreSettings = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT store_name, website, industry FROM stores WHERE user_id = $1`,
      [req.user.id]
    );
    const settings = result.rows[0] || { store_name: null, website: null, industry: null };
    res.status(200).json({ success: true, data: settings });
  } catch (err) {
    next(err);
  }
};

// PUT /api/settings/store (create if missing)
const updateStoreSettings = async (req, res, next) => {
  const { store_name, website, industry } = req.body;
  const fields = [];
  const values = [];
  let idx = 1;

  if (store_name !== undefined) {
    fields.push(`store_name = $${idx}`);
    values.push(store_name);
    idx++;
  }
  if (website !== undefined) {
    fields.push(`website = $${idx}`);
    values.push(website);
    idx++;
  }
  if (industry !== undefined) {
    fields.push(`industry = $${idx}`);
    values.push(industry);
    idx++;
  }

  if (fields.length === 0) {
    return res.status(400).json({ success: false, message: 'No fields to update' });
  }

  try {
    // Ensure a store row exists for the user
    await pool.query(
      `INSERT INTO stores (user_id, store_name) VALUES ($1, 'My Store') RETURNING id`,
      [req.user.id]
    );

    const setClause = fields.join(', ');
    const query = `UPDATE stores SET ${setClause} WHERE user_id = $${idx}`;
    values.push(req.user.id);
    await pool.query(query, values);

    const updated = await pool.query(
      `SELECT store_name, website, industry FROM stores WHERE user_id = $1`,
      [req.user.id]
    );
    res.status(200).json({ success: true, data: updated.rows[0] });
  } catch (err) {
    next(err);
  }
};

// POST /api/settings/whatsapp/connect
// POST /api/settings/whatsapp/connect
const connectWhatsApp = async (req, res, next) => {
  if (req.body === undefined) {
    return res.status(400).json({ success: false, message: 'Request body is required' });
  }

  const display_name = req.body.display_name ?? '';
  const phone_number = req.body.phone_number ?? '';
  const profile_photo = req.body.profile_photo ?? '';
  const waba_id = req.body.waba_id ?? '';
  const quality_rating = req.body.quality_rating ?? '';
  const messaging_limit = req.body.messaging_limit ?? '';

    // Optional fields can be undefined; no further validation needed for simulation

  try {
    // Ensure store exists
    let storeId = await getStoreId(req.user.id);
    if (!storeId) {
      const insertRes = await pool.query(
        `INSERT INTO stores (user_id, store_name) VALUES ($1, 'My Store') RETURNING id`,
        [req.user.id]
      );
      storeId = insertRes.rows[0].id;
    }

    // Check if WhatsApp account already exists
    const acctRes = await pool.query(
      `SELECT id FROM whatsapp_accounts WHERE store_id = $1`,
      [storeId]
    );

    if (acctRes.rows.length) {
      // Update existing account
      await pool.query(
        `UPDATE whatsapp_accounts
         SET display_name = $2,
             phone_number = $3,
             profile_photo = $4,
             waba_id = $5,
             quality_rating = $6,
             messaging_limit = $7,
             connected_at = NOW()
         WHERE store_id = $1`,
        [
          storeId,
          display_name,
          phone_number,
          profile_photo,
          waba_id,
          quality_rating,
          messaging_limit,
        ]
      );
    } else {
      // Insert new account
      await pool.query(
        `INSERT INTO whatsapp_accounts
         (store_id, display_name, phone_number, profile_photo, waba_id, quality_rating, messaging_limit, connected_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())`,
        [
          storeId,
          display_name,
          phone_number,
          profile_photo,
          waba_id,
          quality_rating,
          messaging_limit,
        ]
      );
    }

    res.status(200).json({ success: true, message: 'WhatsApp account connected' });
  } catch (err) {
    next(err);
  }
};

// POST /api/settings/whatsapp/disconnect
const disconnectWhatsApp = async (req, res, next) => {
  try {
    const storeId = await getStoreId(req.user.id);
    if (!storeId) {
      return res.status(404).json({ success: false, message: 'Store not found' });
    }
    await pool.query(`DELETE FROM whatsapp_accounts WHERE store_id = $1`, [storeId]);
    res.status(200).json({ success: true, message: 'WhatsApp account disconnected' });
  } catch (err) {
    next(err);
  }
};

// GET /api/settings/whatsapp
const getWhatsAppAccount = async (req, res, next) => {
  try {
    const storeId = await getStoreId(req.user.id);
    if (!storeId) {
      return res.status(404).json({ success: false, message: 'Store not found' });
    }
    const result = await pool.query(
      `SELECT display_name, phone_number, profile_photo, waba_id, quality_rating, messaging_limit, connected_at FROM whatsapp_accounts WHERE store_id = $1`,
      [storeId]
    );
    const account = result.rows[0] || null;
    res.status(200).json({ success: true, data: account });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getStoreSettings,
  updateStoreSettings,
  connectWhatsApp,
  disconnectWhatsApp,
  getWhatsAppAccount,
};
