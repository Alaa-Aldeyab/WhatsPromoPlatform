const templateModel = require("../models/templateModel");

const createTemplate = async (req, res) => {
  try {
    const {
      store_id = 1,
      name,
      category,
      language,
      body,
      status
    } = req.body;

    if (!name || !body) {
      return res.status(400).json({
        success: false,
        message: "Name and body are required"
      });
    }

    const template = await templateModel.createTemplate(
      store_id,
      name,
      category,
      language,
      body,
      status
    );

    res.status(201).json({
      success: true,
      data: template
    });

  } catch (error) {
    console.error('❌ createTemplate error:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });

  }
};

const getTemplates = async (req, res) => {
  try {

    const templates = await templateModel.getTemplates();

    res.json({
      success: true,
      data: templates
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
};

const getTemplateById = async (req, res) => {
  try {

    const template = await templateModel.getTemplateById(req.params.id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: "Template not found"
      });
    }

    res.json({
      success: true,
      data: template
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
};

const updateTemplate = async (req, res) => {
  try {

    const {
      name,
      category,
      language,
      body,
      status
    } = req.body;

    if (!name || !body) {
      return res.status(400).json({
        success: false,
        message: "Name and body are required"
      });
    }

    const template = await templateModel.updateTemplate(
      req.params.id,
      name,
      category,
      language,
      body,
      status
    );

    res.json({
      success: true,
      data: template
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
};

const deleteTemplate = async (req, res) => {
  try {
    const template = await templateModel.getTemplateById(req.params.id);
    if (!template) {
      return res.status(404).json({ success: false, message: "Template not found" });
    }

    await templateModel.deleteTemplate(req.params.id);

    res.json({
      success: true,
      message: "Template deleted successfully"
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
};

const getTemplatesByStatus = async (req, res) => {
  try {

    const templates = await templateModel.getTemplatesByStatus(
      req.params.status
    );

    res.json({
      success: true,
      data: templates
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
};

module.exports = {
  createTemplate,
  getTemplates,
  getTemplateById,
  updateTemplate,
  deleteTemplate,
  getTemplatesByStatus
};