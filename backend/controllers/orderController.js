const mongoose = require("mongoose");
const Order = require("../models/Order");
const Artwork = require("../models/Artwork");

const validId = (id) => mongoose.Types.ObjectId.isValid(id);


// POST /api/orders — customer places an order request

exports.createOrder = async (req, res) => {
  try {
    const {
      artworkId,
      customerPhone,
      deliveryAddress,
      customerNote = "",
    } = req.body;

    if (!artworkId || !validId(artworkId)) {
      return res.status(400).json({
        message: "A valid artwork ID is required",
      });
    }

    if (
      typeof customerPhone !== "string" ||
      customerPhone.trim().length < 7 ||
      customerPhone.trim().length > 20
    ) {
      return res.status(400).json({
        message: "Please enter a valid contact number",
      });
    }

    if (
      typeof deliveryAddress !== "string" ||
      deliveryAddress.trim().length < 10 ||
      deliveryAddress.trim().length > 500
    ) {
      return res.status(400).json({
        message: "Please enter a valid delivery address",
      });
    }

    if (
      typeof customerNote !== "string" ||
      customerNote.length > 500
    ) {
      return res.status(400).json({
        message: "The note must be 500 characters or fewer",
      });
    }

    const artwork = await Artwork.findOne({
      _id: artworkId,
      moderationStatus: "approved",
      isAvailable: true,
    });

    if (!artwork) {
      return res.status(404).json({
        message: "This artwork is not currently available",
      });
    }

    if (String(artwork.artist) === String(req.user._id)) {
      return res.status(400).json({
        message: "You cannot order your own artwork",
      });
    }

    const existing = await Order.findOne({
      customer: req.user._id,
      artwork: artwork._id,
      status: { $in: ["pending", "accepted"] },
    });

    if (existing) {
      return res.status(409).json({
        message: "You already have an active order for this artwork",
      });
    }

    const order = await Order.create({
      customer: req.user._id,
      artist: artwork.artist,
      artwork: artwork._id,
      artworkTitle: artwork.title,
      artworkImageUrl: artwork.imageUrl,
      price: artwork.price,
      customerPhone: customerPhone.trim(),
      deliveryAddress: deliveryAddress.trim(),
      customerNote: customerNote.trim(),
      status: "pending",
    });

    const populated = await Order.findById(order._id)
      .populate("customer", "name email")
      .populate("artist", "name email")
      .populate("artwork", "title imageUrl category");

    return res.status(201).json({
      message: "Order request submitted successfully",
      order: populated,
    });

  } catch (error) {
    console.error("Create order error:", error);

    return res.status(500).json({
      message: "Unable to place order",
    });
  }
};


// GET /api/orders/my — customer's order history

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      customer: req.user._id,
    })
      .populate("artist", "name email")
      .populate("artwork", "title imageUrl category")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: orders.length,
      orders,
    });

  } catch (error) {
    console.error("Get customer orders error:", error);

    return res.status(500).json({
      message: "Unable to retrieve your orders",
    });
  }
};


// GET /api/orders/artist — artist sees incoming orders

exports.getArtistOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      artist: req.user._id,
    })
      .populate("customer", "name email")
      .populate("artwork", "title imageUrl category")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: orders.length,
      orders,
    });

  } catch (error) {
    console.error("Get artist orders error:", error);

    return res.status(500).json({
      message: "Unable to retrieve artist orders",
    });
  }
};


// PATCH /api/orders/:id/status — artist updates order status

exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!validId(id)) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    if (!["accepted", "rejected", "completed"].includes(status)) {
      return res.status(400).json({
        message: "Invalid status update",
      });
    }

    const order = await Order.findOne({
      _id: id,
      artist: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    const allowedTransitions = {
      pending: ["accepted", "rejected"],
      accepted: ["completed"],
      rejected: [],
      completed: [],
      cancelled: [],
    };

    if (!allowedTransitions[order.status].includes(status)) {
      return res.status(400).json({
        message: `Cannot change order from ${order.status} to ${status}`,
      });
    }

    order.status = status;
    await order.save();

    const populated = await Order.findById(order._id)
      .populate("customer", "name email")
      .populate("artwork", "title imageUrl category");

    return res.status(200).json({
      message: "Order status updated",
      order: populated,
    });

  } catch (error) {
    console.error("Update order status error:", error);

    return res.status(500).json({
      message: "Unable to update order status",
    });
  }
};


// PATCH /api/orders/:id/cancel — customer cancels pending order

exports.cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validId(id)) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    const order = await Order.findOne({
      _id: id,
      customer: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (order.status !== "pending") {
      return res.status(400).json({
        message: "Only pending orders can be cancelled",
      });
    }

    order.status = "cancelled";
    await order.save();

    return res.status(200).json({
      message: "Order cancelled successfully",
      order,
    });

  } catch (error) {
    console.error("Cancel order error:", error);

    return res.status(500).json({
      message: "Unable to cancel order",
    });
  }
};