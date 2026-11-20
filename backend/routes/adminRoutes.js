const express = require("express");
const router = express.Router();

const {
  getAdminSummary,
  getAllUsers,
  updateUserStatus,
  getAllArtworks,
  updateArtworkModeration,
} = require("../controllers/adminController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// All admin routes require authentication and admin role
router.use(protect);
router.use(authorizeRoles("admin"));

// Dashboard summary
router.get("/summary", getAdminSummary);

// User management
router.get("/users", getAllUsers);
router.patch("/users/:id/status", updateUserStatus);

// Artwork management
router.get("/artworks", getAllArtworks);
router.patch("/artworks/:id/moderation", updateArtworkModeration);

module.exports = router;