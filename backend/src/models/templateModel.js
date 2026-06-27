const pool = require("../config/db");

const createTemplate = async (
  store_id,
  name,
  category,
  language,
  body,
  status
) => {
  const result = await pool.query(
    `INSERT INTO templates
    (store_id, name, category, language, body, status)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *`,
    [store_id, name, category, language, body, status]
  );

  return result.rows[0];
};

const getTemplates = async () => {
  const result = await pool.query(
    "SELECT * FROM templates ORDER BY id DESC"
  );

  return result.rows;
};

const getTemplateById = async (id) => {
  const result = await pool.query(
    "SELECT * FROM templates WHERE id = $1",
    [id]
  );

  return result.rows[0];
};

const updateTemplate = async (
  id,
  name,
  category,
  language,
  body,
  status
) => {
  const result = await pool.query(
    `UPDATE templates
     SET
        name = $1,
        category = $2,
        language = $3,
        body = $4,
        status = $5
     WHERE id = $6
     RETURNING *`,
    [name, category, language, body, status, id]
  );

  return result.rows[0];
};

const deleteTemplate = async (id) => {
  await pool.query(
    "DELETE FROM templates WHERE id = $1",
    [id]
  );
};

const getTemplatesByStatus = async (status) => {
  const result = await pool.query(
    "SELECT * FROM templates WHERE status = $1",
    [status]
  );

  return result.rows;
};

module.exports = {
  createTemplate,
  getTemplates,
  getTemplateById,
  updateTemplate,
  deleteTemplate,
  getTemplatesByStatus
};