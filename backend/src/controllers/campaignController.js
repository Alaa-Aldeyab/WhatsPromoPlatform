const campaignModel = require('../models/campaignModel');
const templateModel = require('../models/templateModel'); // already added
const contactModel = require('../models/contactModel'); // added for validation

// Helper: validate contact IDs exist
const validateContactIds = async (ids) => {
  if (!Array.isArray(ids)) return { valid: false, missing: [] };
  if (ids.length === 0) return { valid: true, missing: [] };
  const result = await contactModel.getContactsByIds(ids);
  const foundIds = result.map(c => c.id);
  const missing = ids.filter(id => !foundIds.includes(id));
  return { valid: missing.length === 0, missing };
};

// Create Campaign
const createCampaign = async (req, res) => {
  try {
    const {
      name,
      template_id,
      status = 'draft',
      schedule_type = 'immediate',
      scheduled_at = null,
      contact_ids = []
    } = req.body;
    // Validation of required fields
    if (!name) {
      return res.status(400).json({ success: false, message: 'Name is required' });
    }
    if (!contact_ids || contact_ids.length === 0) {
      return res.status(400).json({ success: false, message: 'contact_ids are required' });
    }
    // Ensure template_id exists (fallback to first template if missing)
    let tmplId = template_id;
    if (!tmplId) {
      const templates = await templateModel.getTemplates();
      if (templates.length === 0) {
        return res.status(400).json({ success: false, message: 'No templates available' });
      }
      tmplId = templates[0].id;
    }
    // Validate contact IDs exist
    const { valid, missing } = await validateContactIds(contact_ids);
    if (!valid) {
      return res.status(400).json({ success: false, message: 'Invalid contact_ids', invalid_ids: missing });
    }
    const store_id = 1; // temporary
    const campaign = await campaignModel.createCampaign(
      store_id,
      name,
      tmplId,
      status,
      schedule_type,
      scheduled_at,
      contact_ids
    );
    res.status(201).json({ success: true, data: campaign });
  } catch (error) {
    console.error('❌ createCampaign error:', error);
    if (error.code === '23503') {
      return res.status(400).json({ success: false, message: 'Invalid foreign key reference' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all campaigns
const getCampaigns = async (req, res) => {
  try {
    const campaigns = await campaignModel.getCampaigns();
    res.json({ success: true, data: campaigns });
  } catch (error) {
    console.error('❌ getCampaigns error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get campaign by ID
const getCampaignById = async (req, res) => {
  try {
    const campaign = await campaignModel.getCampaignById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }
    res.json({ success: true, data: campaign });
  } catch (error) {
    console.error('❌ getCampaignById error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update campaign (validation similar)
const updateCampaign = async (req, res) => {
  try {
    const {
      name,
      template_id,
      status,
      schedule_type,
      scheduled_at,
      contact_ids
    } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Name is required' });
    }
    if (!template_id) {
      return res.status(400).json({ success: false, message: 'template_id is required' });
    }
    if (!contact_ids || contact_ids.length === 0) {
      return res.status(400).json({ success: false, message: 'contact_ids are required' });
    }
    // If contact_ids provided, validate them
    if (contact_ids) {
      const { valid, missing } = await validateContactIds(contact_ids);
      if (!valid) {
        return res.status(400).json({ success: false, message: 'Invalid contact_ids', invalid_ids: missing });
      }
    }
    const campaign = await campaignModel.updateCampaign(
      req.params.id,
      name,
      template_id,
      status,
      schedule_type,
      scheduled_at,
      contact_ids
    );
    res.json({ success: true, data: campaign });
  } catch (error) {
    console.error('❌ updateCampaign error:', error);
    if (error.code === '23503') {
      return res.status(400).json({ success: false, message: 'Invalid foreign key reference' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete campaign
const deleteCampaign = async (req, res) => {
  try {
    const campaign = await campaignModel.getCampaignById(req.params.id);
    if (!campaign) {
      return res.status(404).json({ success: false, message: 'Campaign not found' });
    }
    await campaignModel.deleteCampaign(req.params.id);
    res.json({ success: true, message: 'Campaign deleted successfully' });
  } catch (error) {
    console.error('❌ deleteCampaign error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createCampaign,
  getCampaigns,
  getCampaignById,
  updateCampaign,
  deleteCampaign
};
