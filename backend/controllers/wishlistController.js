const mongoose = require("mongoose");
const Wishlist = require("../models/Wishlist");
const Artwork = require("../models/Artwork");

const validId = (id) => mongoose.Types.ObjectId.isValid(id);

// GET /api/wishlist
exports.getWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ customer: req.user._id })
      .populate({
        path: "artworks",
        match: { moderationStatus: "approved", isAvailable: true },
        populate: { path: "artist", select: "name" },
      });

    return res.status(200).json({
      artworks: wishlist ? wishlist.artworks : [],
    });
  } catch (error) {
    console.error("Get wishlist error:", error);
    return res.status(500).json({ message: "Unable to retrieve wishlist" });
  }
};

// POST /api/wishlist/:artworkId
exports.addToWishlist = async (req, res) => {
  try {
    const { artworkId } = req.params;
    if (!validId(artworkId)) {
      return res.status(400).json({ message: "Invalid artwork ID" });
    }

    const artwork = await Artwork.findOne({
      _id: artworkId,
      moderationStatus: "approved",
      isAvailable: true,
    });

    if (!artwork) {
      return res.status(404).json({ message: "Available artwork not found" });
    }

    if (String(artwork.artist) === String(req.user._id)) {
      return res.status(400).json({ message: "You cannot add your own artwork to your wishlist" });
    }

    const wishlist = await Wishlist.findOneAndUpdate(
      { customer: req.user._id },
      { $addToSet: { artworks: artwork._id } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).populate({
      path: "artworks",
      populate: { path: "artist", select: "name" },
    });

    return res.status(200).json({
      message: "Artwork added to wishlist",
      artworks: wishlist.artworks,
    });
  } catch (error) {
    console.error("Add wishlist item error:", error);
    return res.status(500).json({ message: "Unable to add artwork to wishlist" });
  }
};

// DELETE /api/wishlist/:artworkId
exports.removeFromWishlist = async (req, res) => {
  try {
    const { artworkId } = req.params;
    if (!validId(artworkId)) {
      return res.status(400).json({ message: "Invalid artwork ID" });
    }

    const wishlist = await Wishlist.findOneAndUpdate(
      { customer: req.user._id },
      { $pull: { artworks: artworkId } },
      { new: true }
    ).populate({
      path: "artworks",
      populate: { path: "artist", select: "name" },
    });

    return res.status(200).json({
      message: "Artwork removed from wishlist",
      artworks: wishlist ? wishlist.artworks : [],
    });
  } catch (error) {
    console.error("Remove wishlist item error:", error);
    return res.status(500).json({ message: "Unable to remove artwork from wishlist" });
  }
};
