const express = require("express");

const {
  createArtwork,
  getMyArtworks,
  getPublicArtworks,
  getArtworkById,
  updateArtwork,
  deleteArtwork,
} = require("../controllers/artworkController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadArtwork");

const router = express.Router();

// Specific routes must be declared before /:id

router.get(
  "/mine",
  protect,
  authorizeRoles("artist"),
  getMyArtworks
);

// Artist creates artwork with local image upload
router.post(
  "/",
  protect,
  authorizeRoles("artist"),
  upload.single("image"),
  createArtwork
);

router.get("/", getPublicArtworks);

router.get("/:id", getArtworkById);

router.patch(
  "/:id",
  protect,
  authorizeRoles("artist"),
  upload.single("image"),
  updateArtwork
);

router.delete(
  "/:id",
  protect,
  authorizeRoles("artist"),
  deleteArtwork
);

module.exports = router;