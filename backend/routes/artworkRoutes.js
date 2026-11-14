const express = require("express");
const {
  createArtwork,
  getMyArtworks,
  getPublicArtworks,
  getArtworkById,
  updateArtwork,
  deleteArtwork,
} = require("../controllers/artworkController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

// Specific routes must be declared before /:id.
router.get("/mine", protect, authorizeRoles("artist"), getMyArtworks);
router.post("/", protect, authorizeRoles("artist"), createArtwork);
router.get("/", getPublicArtworks);
router.get("/:id", getArtworkById);
router.patch("/:id", protect, authorizeRoles("artist"), updateArtwork);
router.delete("/:id", protect, authorizeRoles("artist"), deleteArtwork);

module.exports = router;
