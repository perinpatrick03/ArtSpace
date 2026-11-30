import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

import {
  fetchArtworkById,
  getArtworkImageUrl,
} from "../../services/galleryService";

import { placeOrder } from "../../services/orderService";

import "../../styles/OrdersWishlist.css";

export default function OrderForm() {
  const { artworkId } = useParams();
  const navigate = useNavigate();

  const { user } = useAuth();

  const [artwork, setArtwork] = useState(null);

  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [note, setNote] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    fetchArtworkById(artworkId)
      .then((data) => {
        if (active) {
          setArtwork(data.artwork || null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load artwork."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [artworkId]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError("");

      await placeOrder({
        artworkId,
        customerPhone,
        deliveryAddress,
        customerNote: note,
      });

      navigate("/my-orders", {
        state: {
          notice: "Your order request has been submitted successfully.",
        },
      });

    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit your order request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="ow-page">
        <p className="ow-state">Loading order details...</p>
      </main>
    );
  }

  if (!artwork) {
    return (
      <main className="ow-page">
        <p className="ow-alert ow-error">
          {error || "Artwork not found."}
        </p>

        <Link to="/explore">Back to Explore</Link>
      </main>
    );
  }

  return (
    <main className="ow-page order-request-page">

      <header className="ow-header order-page-header">
        <p className="ow-eyebrow">ARTSPACE COLLECTION</p>

        <h1>Make It Yours</h1>

        <p>
          Complete your details to send an order request
          directly to the artist.
        </p>
      </header>

      <div className="ow-order-layout">

        {/* LEFT SIDE - ARTWORK */}

        <section className="ow-summary">

          <div className="ow-summary-image">
            <img
              src={getArtworkImageUrl(artwork.imageUrl)}
              alt={artwork.title}
            />
          </div>

          <div className="ow-summary-content">

            <span className="ow-muted">
              {artwork.category}
            </span>

            <h2>{artwork.title}</h2>

            <p className="ow-artist-name">
              Original artwork from ArtSpace
            </p>

            <div className="ow-summary-divider"></div>

            <span className="ow-price-label">
              Artwork Price
            </span>

            <strong className="ow-summary-price">
              LKR {Number(artwork.price || 0).toLocaleString("en-LK")}
            </strong>

            <p className="ow-summary-note">
              Your request will be sent directly to the artist
              for confirmation.
            </p>

          </div>

        </section>


        {/* RIGHT SIDE - CUSTOMER FORM */}

        <section className="ow-form-section">

          <div className="ow-form-heading">
            <p className="ow-eyebrow">ORDER DETAILS</p>

            <h2>Customer Information</h2>

            <p>
              Please provide your contact and delivery details.
            </p>
          </div>

          <form className="ow-form" onSubmit={handleSubmit}>

            {error && (
              <p className="ow-alert ow-error">{error}</p>
            )}

            <div className="ow-field">
              <label htmlFor="customerName">
                Full Name
              </label>

              <input
                id="customerName"
                type="text"
                value={user?.name || ""}
                readOnly
              />
              <small>From your registered ArtSpace account.</small>
            </div>

            <div className="ow-field">
              <label htmlFor="customerEmail">
                Email Address
              </label>

              <input
                id="customerEmail"
                type="email"
                value={user?.email || ""}
                readOnly
              />
            </div>

            <div className="ow-field">
              <label htmlFor="customerPhone">
                Contact Number <span>*</span>
              </label>

              <input
                id="customerPhone"
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Enter your contact number"
                maxLength={20}
                required
              />
            </div>

            <div className="ow-field">
              <label htmlFor="deliveryAddress">
                Delivery Address <span>*</span>
              </label>

              <textarea
                id="deliveryAddress"
                rows="3"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Enter your complete delivery address"
                maxLength={500}
                required
              />
            </div>

            <div className="ow-field">
              <label htmlFor="customerNote">
                Message to the Artist
                <span className="ow-optional"> (Optional)</span>
              </label>

              <textarea
                id="customerNote"
                rows="3"
                maxLength={500}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Any additional information for the artist..."
              />

              <small>{note.length}/500 characters</small>
            </div>

            <div className="ow-info">
              <strong>What happens next?</strong>

              <p>
                Your order request will be sent to the artist.
                The artist can review your details and accept
                or reject your request. Payment arrangements
                will be handled separately.
              </p>
            </div>

            <button
              className="ow-primary ow-submit"
              type="submit"
              disabled={submitting}
            >
              {submitting
                ? "Submitting..."
                : "Submit Order Request"}
            </button>

            <Link
              className="ow-back-link"
              to={`/artwork/${artworkId}`}
            >
              Back to Artwork
            </Link>

          </form>

        </section>

      </div>

    </main>
  );
}