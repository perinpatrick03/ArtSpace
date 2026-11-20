import React, { useEffect, useState } from "react";
import { Search, Palette, CheckCircle, XCircle, Clock } from "lucide-react";

import adminService from "../../services/adminService";
import "../../styles/Admin.css";

const ManageArtworks = () => {
  const [artworks, setArtworks] = useState([]);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchArtworks = async () => {
    try {
      setLoading(true);
      setError("");

      const filters = {};

      if (status !== "all") {
        filters.moderationStatus = status;
      }

      const data = await adminService.getAllArtworks(filters);
      setArtworks(data.artworks || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load artworks."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArtworks();
  }, [status]);

  const handleModeration = async (artwork, newStatus) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${newStatus} "${artwork.title}"?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(artwork._id);
      setError("");

      await adminService.updateArtworkModeration(
        artwork._id,
        newStatus
      );

      setArtworks((previousArtworks) =>
        previousArtworks.map((item) =>
          item._id === artwork._id
            ? { ...item, moderationStatus: newStatus }
            : item
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update artwork status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredArtworks = artworks.filter((artwork) => {
    const keyword = search.toLowerCase();

    return (
      artwork.title?.toLowerCase().includes(keyword) ||
      artwork.artist?.name?.toLowerCase().includes(keyword) ||
      artwork.category?.toLowerCase().includes(keyword)
    );
  });

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return "";

    if (imageUrl.startsWith("http")) {
      return imageUrl;
    }

    return `http://localhost:5000${
      imageUrl.startsWith("/") ? imageUrl : `/${imageUrl}`
    }`;
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <span className="admin-eyebrow">ARTWORK MODERATION</span>
          <h1>Manage Artworks</h1>
          <p>Review artwork submissions from registered artists.</p>
        </div>

        <div className="admin-header-count">
          <Palette size={20} />
          <span>{filteredArtworks.length} artworks</span>
        </div>
      </div>

      <div className="admin-toolbar">
        <div className="admin-search-box">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search artwork, artist or category..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          className="admin-filter-select"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="all">All Artworks</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {error && <div className="admin-error">{error}</div>}

      {loading ? (
        <p className="admin-message">Loading artworks...</p>
      ) : filteredArtworks.length === 0 ? (
        <div className="admin-empty-state">
          <Palette size={38} />
          <h3>No artworks found</h3>
          <p>There are no artworks matching your search.</p>
        </div>
      ) : (
        <div className="admin-artwork-grid">
          {filteredArtworks.map((artwork) => (
            <div className="admin-artwork-card" key={artwork._id}>
              <div className="admin-artwork-image">
                {artwork.imageUrl ? (
                  <img
                    src={getImageUrl(artwork.imageUrl)}
                    alt={artwork.title}
                  />
                ) : (
                  <div className="admin-no-image">
                    <Palette size={35} />
                    <span>No image available</span>
                  </div>
                )}
              </div>

              <div className="admin-artwork-content">
                <div className="admin-artwork-title-row">
                  <h3>{artwork.title}</h3>

                  <span
                    className={`admin-status-badge status-${artwork.moderationStatus}`}
                  >
                    {artwork.moderationStatus === "approved" && (
                      <CheckCircle size={14} />
                    )}

                    {artwork.moderationStatus === "rejected" && (
                      <XCircle size={14} />
                    )}

                    {artwork.moderationStatus === "pending" && (
                      <Clock size={14} />
                    )}

                    {artwork.moderationStatus || "pending"}
                  </span>
                </div>

                <p className="admin-artwork-description">
                  {artwork.description || "No description provided."}
                </p>

                <div className="admin-artwork-details">
                  <span>
                    Artist: {artwork.artist?.name || "Unknown"}
                  </span>

                  <span>
                    Category: {artwork.category || "Uncategorized"}
                  </span>

                  <strong>
                    Rs. {Number(artwork.price || 0).toLocaleString()}
                  </strong>
                </div>

                <div className="admin-artwork-actions">
                  <button
                    type="button"
                    className="admin-approve-button"
                    onClick={() =>
                      handleModeration(artwork, "approved")
                    }
                    disabled={
                      updatingId === artwork._id ||
                      artwork.moderationStatus === "approved"
                    }
                  >
                    Approve
                  </button>

                  <button
                    type="button"
                    className="admin-reject-button"
                    onClick={() =>
                      handleModeration(artwork, "rejected")
                    }
                    disabled={
                      updatingId === artwork._id ||
                      artwork.moderationStatus === "rejected"
                    }
                  >
                    Reject
                  </button>

                  {updatingId === artwork._id && (
                    <span className="admin-updating-text">
                      Updating...
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageArtworks;