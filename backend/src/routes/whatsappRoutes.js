const express = require("express");
const router = express.Router();
const { sendWhatsAppMessage } = require("../controllers/whatsappController");
const authMiddleware = require("../middleware/authMiddleware");

// POST /api/whatsapp/send
router.post("/send", authMiddleware, sendWhatsAppMessage);

module.exports = router;
