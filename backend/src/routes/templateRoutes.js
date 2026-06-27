const express = require("express");

const router = express.Router();

const {
  createTemplate,
  getTemplates,
  getTemplateById,
  updateTemplate,
  deleteTemplate,
  getTemplatesByStatus
} = require("../controllers/templateController");
const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware);

router.post("/", createTemplate);

router.get("/", getTemplates);

router.get("/status/:status", getTemplatesByStatus);

router.get("/:id", getTemplateById);

router.put("/:id", updateTemplate);

router.delete("/:id", deleteTemplate);

module.exports = router;