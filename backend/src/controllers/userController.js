const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");

// Get all users (existing functionality)
const getUsers = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM users");
    res.status(200).json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

// Register a new user
const registerUser = async (req, res, next) => {
  const { full_name, email, password } = req.body || {};
  if (!full_name || !email || !password) {
    return res.status(400).json({ success: false, message: "All fields are required" });
  }
  try {
    // Check if email already exists
    const existing = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
    if (existing.rows.length) {
      return res.status(400).json({ success: false, message: "Email already in use" });
    }
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    // Insert user
    const result = await pool.query(
      "INSERT INTO users (full_name, email, password, created_at) VALUES ($1, $2, $3, NOW()) RETURNING *",
      [full_name, email, hashedPassword]
    );
    const user = result.rows[0];
    const token = generateToken(user);
    // Remove password before sending response
    delete user.password;
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user,
    });
  } catch (err) {
    next(err);
  }
};

// Login an existing user
const loginUser = async (req, res, next) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Email and password are required" });
  }
  try {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
    if (!result.rows.length) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }
    const user = result.rows[0];
    // Ensure the user has an associated store (create if missing)
    let storeResult = await pool.query("SELECT id FROM stores WHERE user_id = $1", [user.id]);
    if (!storeResult.rows.length) {
      const insertRes = await pool.query(
        "INSERT INTO stores (user_id, store_name) VALUES ($1, 'My Store') RETURNING id",
        [user.id]
      );
      user.store_id = insertRes.rows[0].id;
    } else {
      user.store_id = storeResult.rows[0].id;
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }
    console.log('DEBUG store_id before token', user.store_id);
    const token = generateToken(user);
    delete user.password;
    console.log('DEBUG: login response payload', { token, user });
    res.status(200).json({ success: true, token, user });
  } catch (err) {
    next(err);
  }
};

// Get profile of authenticated user
const getProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const result = await pool.query("SELECT id, full_name, email, created_at FROM users WHERE id = $1", [userId]);
    if (!result.rows.length) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    res.status(200).json({ success: true, data: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getUsers,
  registerUser,
  loginUser,
  getProfile,
};