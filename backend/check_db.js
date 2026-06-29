require('dotenv').config();
const pool = require('./src/config/db');

async function run() {
  try {
    const res = await pool.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'messages'");
    console.log('messages:', res.rows);
  } catch (e) {
    console.error(e);
  } finally {
    pool.end();
  }
}
run();
