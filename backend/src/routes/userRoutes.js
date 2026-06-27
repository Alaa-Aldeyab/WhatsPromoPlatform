const express = require("express");
const router = express.Router();

// Controllers
const { registerUser, loginUser, getProfile, getUsers } = require("../controllers/userController");

// Middleware
const authMiddleware = require("../middleware/authMiddleware");

// Registration and login
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected profile route
router.get("/profile", authMiddleware, getProfile);

// Example route to get all users (optional, can be protected later)
router.get("/", authMiddleware, getUsers);

module.exports = router;