const express = require("express");
const router = express.Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} = require("../controllers/wishlistController");

router.use(protect, authorizeRoles("customer"));
router.get("/", getWishlist);
router.post("/:artworkId", addToWishlist);
router.delete("/:artworkId", removeFromWishlist);

module.exports = router;
