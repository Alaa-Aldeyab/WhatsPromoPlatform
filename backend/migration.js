require('dotenv').config();
const pool = require('./src/config/db');

async function migrate() {
  const sql = `
    ALTER TABLE messages
    ADD COLUMN meta_message_id VARCHAR(255),
    ADD COLUMN status VARCHAR(50) DEFAULT 'sent';
  `;
  
  console.log("Applying SQL Migration:\n", sql);

  try {
    await pool.query(sql);
    console.log("Migration successful!");
  } catch (err) {
    console.error("Migration failed:", err);
  } finally {
    pool.end();
  }
}

migrate();
