const db = require('../config/db');

// Create a new campaign and associated recipients
const createCampaign = async (
  store_id,
  name,
  template_id,
  status = 'draft',
  schedule_type = 'immediate',
  scheduled_at = null,
  contact_ids = []
) => {
  // Insert campaign and get its id
  const campaignResult = await db.query(
    `INSERT INTO campaigns
    (store_id, template_id, name, status, schedule_type, scheduled_at, recipients_count)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *`,
    [
      store_id,
      template_id,
      name,
      status,
      schedule_type,
      scheduled_at,
      contact_ids.length
    ]
  );
  const campaign = campaignResult.rows[0];

  // Insert campaign recipients if any
  if (contact_ids.length > 0) {
    const values = [];
    const params = [];
    let idx = 1;
    contact_ids.forEach(contactId => {
      values.push(`($${idx}, $${idx + 1})`);
      params.push(campaign.id, contactId);
      idx += 2;
    });
    await db.query(
      `INSERT INTO campaign_recipients (campaign_id, contact_id) VALUES ${values.join(', ')}`,
      params
    );
  }
  return campaign;
};

const getCampaigns = async () => {
  const result = await db.query('SELECT * FROM campaigns ORDER BY id DESC');
  return result.rows;
};

const getCampaignById = async id => {
  const result = await db.query('SELECT * FROM campaigns WHERE id = $1', [id]);
  return result.rows[0];
};

const updateCampaign = async (
  id,
  name,
  template_id,
  status,
  schedule_type,
  scheduled_at,
  contact_ids
) => {
  // Update campaign fields
  const updateResult = await db.query(
    `UPDATE campaigns
     SET name = $1,
         template_id = $2,
         status = $3,
         schedule_type = $4,
         scheduled_at = $5,
         recipients_count = $6
     WHERE id = $7
     RETURNING *`,
    [
      name,
      template_id,
      status,
      schedule_type,
      scheduled_at,
      contact_ids ? contact_ids.length : null,
      id
    ]
  );
  const campaign = updateResult.rows[0];

  // If contact_ids provided, replace existing recipients
  if (Array.isArray(contact_ids)) {
    // Delete old recipients
    await db.query('DELETE FROM campaign_recipients WHERE campaign_id = $1', [id]);
    if (contact_ids.length > 0) {
      const values = [];
      const params = [];
      let idx = 1;
      contact_ids.forEach(contactId => {
        values.push(`($${idx}, $${idx + 1})`);
        params.push(id, contactId);
        idx += 2;
      });
      await db.query(
        `INSERT INTO campaign_recipients (campaign_id, contact_id) VALUES ${values.join(', ')}`,
        params
      );
    }
  }

  return campaign;
};

const deleteCampaign = async id => {
  // Delete recipients first to maintain FK integrity
  await db.query('DELETE FROM campaign_recipients WHERE campaign_id = $1', [id]);
  await db.query('DELETE FROM campaigns WHERE id = $1', [id]);
};

module.exports = {
  createCampaign,
  getCampaigns,
  getCampaignById,
  updateCampaign,
  deleteCampaign
};
