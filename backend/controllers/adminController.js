const User = require("../models/User");
const Artwork = require("../models/Artwork");

// @desc    Get admin dashboard summary
// @route   GET /api/admin/summary
// @access  Admin
const getAdminSummary = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalArtists = await User.countDocuments({ role: "artist" });
    const totalCustomers = await User.countDocuments({ role: "customer" });
    const activeUsers = await User.countDocuments({ isActive: true });
    const inactiveUsers = await User.countDocuments({ isActive: false });

    const totalArtworks = await Artwork.countDocuments();
    const pendingArtworks = await Artwork.countDocuments({
      moderationStatus: "pending",
    });
    const approvedArtworks = await Artwork.countDocuments({
      moderationStatus: "approved",
    });
    const rejectedArtworks = await Artwork.countDocuments({
      moderationStatus: "rejected",
    });

    res.status(200).json({
      success: true,
      summary: {
        totalUsers,
        totalArtists,
        totalCustomers,
        activeUsers,
        inactiveUsers,
        totalArtworks,
        pendingArtworks,
        approvedArtworks,
        rejectedArtworks,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to load dashboard summary",
      error: error.message,
    });
  }
};


// @desc    Get all users
// @route   GET /api/admin/users
// @access  Admin
const getAllUsers = async (req, res) => {
  try {
    const { role, search } = req.query;

    const filter = {};

    if (role && ["artist", "customer", "admin"].includes(role)) {
      filter.role = role;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const users = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve users",
      error: error.message,
    });
  }
};


// @desc    Activate or deactivate a user
// @route   PATCH /api/admin/users/:id/status
// @access  Admin
const updateUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid account status",
      });
    }

    if (req.user && req.user._id.toString() === req.params.id && !isActive) {
      return res.status(400).json({
        success: false,
        message: "You cannot deactivate your own admin account",
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.isActive = isActive;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User account ${isActive ? "activated" : "deactivated"} successfully`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update user status",
      error: error.message,
    });
  }
};


// @desc    Get all artworks for admin review
// @route   GET /api/admin/artworks
// @access  Admin
const getAllArtworks = async (req, res) => {
  try {
    const { moderationStatus } = req.query;

    const filter = {};

    if (
      moderationStatus &&
      ["pending", "approved", "rejected"].includes(moderationStatus)
    ) {
      filter.moderationStatus = moderationStatus;
    }

    const artworks = await Artwork.find(filter)
      .populate("artist", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: artworks.length,
      artworks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve artworks",
      error: error.message,
    });
  }
};


// @desc    Approve or reject an artwork
// @route   PATCH /api/admin/artworks/:id/moderation
// @access  Admin
const updateArtworkModeration = async (req, res) => {
  try {
    const { moderationStatus } = req.body;

    if (!["approved", "rejected", "pending"].includes(moderationStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid moderation status",
      });
    }

    const artwork = await Artwork.findById(req.params.id);

    if (!artwork) {
      return res.status(404).json({
        success: false,
        message: "Artwork not found",
      });
    }

    artwork.moderationStatus = moderationStatus;
    await artwork.save();

    res.status(200).json({
      success: true,
      message: `Artwork ${moderationStatus} successfully`,
      artwork,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update artwork moderation status",
      error: error.message,
    });
  }
};

module.exports = {
  getAdminSummary,
  getAllUsers,
  updateUserStatus,
  getAllArtworks,
  updateArtworkModeration,
};