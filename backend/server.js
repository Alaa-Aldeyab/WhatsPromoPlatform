const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");

dotenv.config();

const app = express();

// Create uploads folder if not exists
const uploadsDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Database
const pool = require("./src/config/db");

// Routes
const userRoutes = require("./src/routes/userRoutes");
const contactRoutes = require("./src/routes/contactRoutes");
const templateRoutes = require("./src/routes/templateRoutes");
const campaignRoutes = require("./src/routes/campaignRoutes");
const settingsRoutes = require("./src/routes/settingsRoutes");
const uploadRoutes = require("./src/routes/uploadRoutes");
const conversationRoutes = require("./src/routes/conversationRoutes");
const whatsappRoutes = require("./src/routes/whatsappRoutes");
const webhookRoutes = require("./src/routes/webhookRoutes");


// Middleware
const errorHandler = require("./src/middleware/errorMiddleware");

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use((req, res, next) => {
  if (!req.body) {
    req.body = {};
  }
  next();
});
app.use(morgan("dev"));

// Test Database Connection
pool.connect()
  .then(() => {
    console.log("PostgreSQL Connected Successfully");
  })
  .catch((err) => {
    console.log("Database Connection Error:", err);
  });

// Home Route
app.get("/", (req, res) => {
  res.send("WhatsPromo Backend Running");
});

// API Routes
app.use("/api/users", userRoutes);
app.use("/api/contacts", contactRoutes);

app.use("/api/templates", templateRoutes);
app.use("/api/campaigns", campaignRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/conversations", conversationRoutes);
app.use("/api/whatsapp", whatsappRoutes);
app.use("/api/webhook", webhookRoutes);

// Error Handler
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});