const express = require("express");
const router = express.Router();
const multer = require("multer");
const upload = multer({ dest: "uploads/" });

const { getContacts, getContact, createContact, editContact, removeContact, bulkStatusUpdate, bulkTagUpdate, importContacts } = require("../controllers/contactController");
const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware);

router.get("/", getContacts);
router.get("/:id", getContact);
router.post("/", createContact);
router.put("/:id", editContact);
router.delete("/:id", removeContact);
router.post("/bulk-status", bulkStatusUpdate);
router.post("/bulk-tags", bulkTagUpdate);
router.post("/import", (req, res, next) => {
  upload.single("file")(req, res, function (err) {
    if (err) {
      // Multer error, likely missing file field
      return res.status(400).json({ success: false, message: "CSV file missing" });
    }
    next();
  });
}, importContacts);

console.log('Contact routes loaded');
module.exports = router;