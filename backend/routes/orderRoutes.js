const express = require("express");
const router = express.Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const {
  createOrder,
  getMyOrders,
  getArtistOrders,
  updateOrderStatus,
  cancelOrder,
} = require("../controllers/orderController");

router.post("/", protect, authorizeRoles("customer"), createOrder);
router.get("/my", protect, authorizeRoles("customer"), getMyOrders);
router.patch("/:id/cancel", protect, authorizeRoles("customer"), cancelOrder);

router.get("/artist", protect, authorizeRoles("artist"), getArtistOrders);
router.patch("/:id/status", protect, authorizeRoles("artist"), updateOrderStatus);

module.exports = router;
