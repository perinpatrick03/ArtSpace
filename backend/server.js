const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");

dotenv.config();

const app = express();

// Import Routes
const authRoutes = require("./routes/authRoutes");
const artworkRoutes = require("./routes/artworkRoutes");
const wishlistRoutes = require("./routes/wishlistRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");
// Middleware
app.use(cors());
app.use(express.json());

// Upload directory
const uploadDirectory = path.resolve(__dirname, "uploads");

// Check upload directory
if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true });
}

// Serve uploaded images
app.use("/uploads", express.static(uploadDirectory));

// Authentication Routes
app.use("/api/v1/auth", authRoutes);

// Artwork Routes
app.use("/api/artworks", artworkRoutes);

// Wishlist Routes
app.use("/api/wishlist", wishlistRoutes);

// Order Routes
app.use("/api/orders", orderRoutes);

//Admin routes
app.use("/api/admin", adminRoutes);

// Home Route
app.get("/", (req, res) => {
  res.send("ArtSpace Backend is Running!");
});

// Test Image Route
app.get("/test-uploads", (req, res) => {
  res.json({
    message: "Artwork image storage is accessible",
    uploadDirectory: uploadDirectory,
  });
});

// Server Configuration
const PORT = process.env.PORT || 5000;

// Connect MongoDB and Start Server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully!");

    console.log("Artwork upload directory:", uploadDirectory);

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log("Artwork images are accessible through /uploads");
    });
  })
  .catch((error) => {
    console.error("MongoDB Connection Error:", error.message);
  });