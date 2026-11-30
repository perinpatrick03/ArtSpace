import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { fetchArtworkById, getArtworkImageUrl } from "../services/galleryService";
import { addToWishlist } from "../services/wishlistService";
import { useAuth } from "../context/AuthContext";
import "../styles/Gallery.css";

export default function ArtworkDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [artwork, setArtwork] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");
    setArtwork(null);

    fetchArtworkById(id)
      .then((data) => {
        if (active) setArtwork(data.artwork || null);
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
              "This artwork could not be found."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  // Add artwork to wishlist
  const handleAddToWishlist = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (user.role !== "customer") return;

    try {
      setWishlistLoading(true);
      setMessage("");

      const response = await addToWishlist(id);

      setMessage(response.message || "Artwork added to your wishlist!");
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
          "Could not add this artwork to your wishlist."
      );
    } finally {
      setWishlistLoading(false);
    }
  };

  // Navigate to order form
  const handleOrderArtwork = () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (user.role === "customer") {
      navigate(`/orders/new/${id}`);
    }
  };

  if (loading) {
    return (
      <main className="gallery-page details-state">
        <div className="details-loading-image" />
        <p>Loading artwork details…</p>
      </main>
    );
  }

  if (error || !artwork) {
    return (
      <main className="gallery-page details-state">
        <div className="details-not-found">
          <span>✳</span>
          <h1>Artwork unavailable</h1>
          <p>
            {error ||
              "This artwork may have been removed or is not publicly available."}
          </p>
          <Link className="gallery-primary-link" to="/explore">
            Back to Explore
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="gallery-page artwork-details-page">
      <Link className="gallery-back-link" to="/explore">
        <span aria-hidden="true">←</span> Back to the collection
      </Link>

      <div className="artwork-details">
        <div className="artwork-details-image-wrap">
          <img
            className="artwork-details-image"
            src={getArtworkImageUrl(artwork.imageUrl)}
            alt={artwork.title}
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src =
                "https://placehold.co/1000x900?text=Image+Unavailable";
            }}
          />

          <span className="details-image-label">
            ORIGINAL ARTWORK
          </span>
        </div>

        <section className="artwork-details-info">
          <p className="gallery-eyebrow">
            {artwork.category || "ARTSPACE COLLECTION"}
          </p>

          <h1>{artwork.title}</h1>

          <p className="artwork-details-artist">
            Created by{" "}
            <strong>
              {artwork.artist?.name || "ArtSpace Artist"}
            </strong>
          </p>

          <p className="artwork-details-price">
            LKR {Number(artwork.price || 0).toLocaleString("en-LK")}
          </p>

          <div className="details-divider" />

          <h2>About this artwork</h2>

          <p className="artwork-details-description">
            {artwork.description ||
              "No description has been provided for this artwork."}
          </p>

          {artwork.artist?.bio && (
            <div className="details-artist-bio">
              <h2>About the artist</h2>
              <p>{artwork.artist.bio}</p>
            </div>
          )}

          {/* Customer Actions */}
          {user?.role === "customer" && (
            <div className="details-actions">
              <button
                type="button"
                className="gallery-primary-link"
                onClick={handleAddToWishlist}
                disabled={wishlistLoading}
              >
                {wishlistLoading
                  ? "Adding..."
                  : "♡ Add to Wishlist"}
              </button>

              <button
                type="button"
                className="gallery-primary-link"
                onClick={handleOrderArtwork}
              >
                Order Artwork →
              </button>

              {message && (
                <p className="details-action-message">
                  {message}
                </p>
              )}
            </div>
          )}

          {/* Guest Actions */}
          {!user && (
            <>
              <div className="details-callout">
                <span aria-hidden="true">✦</span>
                <p>
                  Love this piece? Sign in to add it to your
                  wishlist or place an order.
                </p>
              </div>

              <Link
                className="gallery-primary-link details-login-link"
                to="/login"
              >
                Login to continue <span aria-hidden="true">↗</span>
              </Link>
            </>
          )}

          {/* Artist Message */}
          {user?.role === "artist" && (
            <div className="details-callout">
              <span aria-hidden="true">✦</span>
              <p>
                Customer actions are available for customer accounts.
              </p>
            </div>
          )}

        </section>
      </div>
    </main>
  );
}