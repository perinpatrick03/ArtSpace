
const User = require("../models/User");
const mongoose = require("mongoose");
const Artwork = require("../models/Artwork");
const imagekit = require("../config/imagekit");
const { toFile } = require("@imagekit/nodejs");

const validId = (id) => mongoose.Types.ObjectId.isValid(id);

// POST /api/artworks — artist creates an artwork
exports.createArtwork = async (req, res) => {
  let uploadedFileId = null;
  let imageSavedToDatabase = false;

  try {
    const {
      title,
      description,
      price,
      category,
    } = req.body;

    // Check required fields
    if (!title || !description || price === undefined || !category) {
      return res.status(400).json({
        message: "Title, description, price and category are required",
      });
    }

    // Check image
    if (!req.file) {
      return res.status(400).json({
        message: "Please upload an artwork image",
      });
    }

    // Validate price
    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      return res.status(400).json({
        message: "Please enter a valid non-negative price",
      });
    }

    // Upload image to ImageKit
    const uploadResponse = await imagekit.files.upload({
      file: await toFile(
        req.file.buffer,
        req.file.originalname
      ),
      fileName: req.file.originalname,
      folder: "/artworks",
    });

    // Get ImageKit image URL and file ID
    const imageUrl = uploadResponse.url;
    const imageKitFileId = uploadResponse.fileId;

    uploadedFileId = imageKitFileId;

    // Create artwork in MongoDB
    const artwork = await Artwork.create({
      title: title.trim(),
      description: description.trim(),
      price: numericPrice,
      category: category.trim(),
      imageUrl: imageUrl,
      imageKitFileId: imageKitFileId,
      artist: req.user._id,
      isAvailable: true,
      moderationStatus: "pending",
    });

    imageSavedToDatabase = true;

    const populatedArtwork = await artwork.populate(
      "artist",
      "name email role"
    );

    return res.status(201).json({
      message: "Artwork submitted successfully and is awaiting admin review",
      artwork: populatedArtwork,
    });

  } catch (error) {
    console.error("Create artwork error:", error);

    // Clean up ImageKit image if MongoDB failed to save it
    if (uploadedFileId && !imageSavedToDatabase) {
      try {
        await imagekit.files.delete(uploadedFileId);
      } catch (imageError) {
        console.error(
          "ImageKit cleanup failed:",
          imageError.message
        );
      }
    }

    return res.status(500).json({
      message: "Unable to create artwork",
    });
  }
};


// GET /api/artworks/mine — current artist's own artworks
exports.getMyArtworks = async (req, res) => {
  try {
    const artworks = await Artwork.find({ artist: req.user._id })
      .populate("artist", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: artworks.length,
      artworks,
    });

  } catch (error) {
    console.error("Get my artworks error:", error);

    return res.status(500).json({
      message: "Unable to retrieve your artworks",
    });
  }
};


// GET /api/artworks — public gallery endpoint
// Search by title, description, category and artist name.
exports.getPublicArtworks = async (req, res) => {
  try {
    const {
      search,
      category,
      sort = "newest",
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {
      moderationStatus: "approved",
      isAvailable: true,
    };

    // Category filter
    if (category) {
      filter.category = category;
    }

    // Search functionality
    if (search && String(search).trim()) {
      const safeSearch = String(search).trim();

      // Escape special regex characters
      const escapedSearch = safeSearch.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const searchRegex = new RegExp(escapedSearch, "i");

      // Find artists matching the search keyword
      const matchingArtists = await User.find({
        name: searchRegex,
        role: "artist",
      }).select("_id");

      const artistIds = matchingArtists.map(
        (artist) => artist._id
      );

      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { category: searchRegex },
        { artist: { $in: artistIds } },
      ];
    }

    // Sorting
    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      priceLow: { price: 1 },
      priceHigh: { price: -1 },
    };

    const selectedSort = sortOptions[sort] || sortOptions.newest;

    // Pagination
    const currentPage = Math.max(
      1,
      Number.parseInt(page, 10) || 1
    );

    const pageSize = Math.min(
      50,
      Math.max(1, Number.parseInt(limit, 10) || 12)
    );

    // Fetch artworks and total count
    const [artworks, total] = await Promise.all([
      Artwork.find(filter)
        .populate("artist", "name")
        .sort(selectedSort)
        .skip((currentPage - 1) * pageSize)
        .limit(pageSize),

      Artwork.countDocuments(filter),
    ]);

    return res.status(200).json({
      artworks,
      pagination: {
        total,
        page: currentPage,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    });

  } catch (error) {
    console.error("Get public artworks error:", error);

    return res.status(500).json({
      message: "Unable to retrieve artworks",
    });
  }
};


// GET /api/artworks/:id — public detail endpoint
exports.getArtworkById = async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid artwork ID",
      });
    }

    const artwork = await Artwork.findOne({
      _id: req.params.id,
      moderationStatus: "approved",
    }).populate("artist", "name bio");

    if (!artwork) {
      return res.status(404).json({
        message: "Artwork not found",
      });
    }

    return res.status(200).json({ artwork });

  } catch (error) {
    console.error("Get artwork error:", error);

    return res.status(500).json({
      message: "Unable to retrieve artwork",
    });
  }
};


// PATCH /api/artworks/:id — owner artist updates their artwork
exports.updateArtwork = async (req, res) => {
  let uploadedFileId = null;
  let imageSavedToDatabase = false;

  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid artwork ID",
      });
    }

    const artwork = await Artwork.findById(req.params.id);

    if (!artwork) {
      return res.status(404).json({
        message: "Artwork not found",
      });
    }

    // Check artwork ownership
    if (String(artwork.artist) !== String(req.user._id)) {
      return res.status(403).json({
        message: "You can only edit your own artworks",
      });
    }

    // Update allowed text fields
    const allowedFields = [
      "title",
      "description",
      "category",
      "isAvailable",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        artwork[field] = req.body[field];
      }
    }

    // Validate and update price
    if (req.body.price !== undefined) {
      const numericPrice = Number(req.body.price);

      if (!Number.isFinite(numericPrice) || numericPrice < 0) {
        return res.status(400).json({
          message: "Please enter a valid non-negative price",
        });
      }

      artwork.price = numericPrice;
    }

    // Store the previous ImageKit file ID
    const previousImageKitFileId = artwork.imageKitFileId;

    // Update image only when a new image is uploaded
    if (req.file) {
      const uploadResponse = await imagekit.files.upload({
        file: await toFile(
          req.file.buffer,
          req.file.originalname
        ),
        fileName: req.file.originalname,
        folder: "/artworks",
      });

      artwork.imageUrl = uploadResponse.url;
      artwork.imageKitFileId = uploadResponse.fileId;

      uploadedFileId = uploadResponse.fileId;
    }

    // Any edit returns artwork to pending review
    artwork.moderationStatus = "pending";

    // Save updated artwork in MongoDB
    await artwork.save();

    imageSavedToDatabase = true;

    // Delete previous image after successful database update
    if (req.file && previousImageKitFileId) {
      try {
        await imagekit.files.delete(previousImageKitFileId);
      } catch (imageError) {
        console.error(
          "Previous ImageKit image deletion failed:",
          imageError.message
        );
      }
    }

    const updatedArtwork = await artwork.populate(
      "artist",
      "name email"
    );

    return res.status(200).json({
      message: "Artwork updated and submitted for admin review",
      artwork: updatedArtwork,
    });

  } catch (error) {
    console.error("Update artwork error:", error);

    // Clean up newly uploaded image if MongoDB failed to save it
    if (uploadedFileId && !imageSavedToDatabase) {
      try {
        await imagekit.files.delete(uploadedFileId);
      } catch (imageError) {
        console.error(
          "New ImageKit image cleanup failed:",
          imageError.message
        );
      }
    }

    return res.status(500).json({
      message: "Unable to update artwork",
    });
  }
};


// DELETE /api/artworks/:id — owner artist deletes their artwork
exports.deleteArtwork = async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid artwork ID",
      });
    }

    const artwork = await Artwork.findById(req.params.id);

    if (!artwork) {
      return res.status(404).json({
        message: "Artwork not found",
      });
    }

    // Check artwork ownership
    if (String(artwork.artist) !== String(req.user._id)) {
      return res.status(403).json({
        message: "You can only delete your own artworks",
      });
    }

    // Delete artwork from MongoDB
    await artwork.deleteOne();

    // Delete associated ImageKit image
    if (artwork.imageKitFileId) {
      try {
        await imagekit.files.delete(artwork.imageKitFileId);
      } catch (imageError) {
        console.error(
          "ImageKit image deletion failed:",
          imageError.message
        );
      }
    }

    return res.status(200).json({
      message: "Artwork deleted successfully",
    });

  } catch (error) {
    console.error("Delete artwork error:", error);

    return res.status(500).json({
      message: "Unable to delete artwork",
    });
  }
};
