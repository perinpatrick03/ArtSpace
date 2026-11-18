import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { fetchArtworkById, getArtworkImageUrl } from "../../services/galleryService";
import { placeOrder } from "../../services/orderService";
import "../../styles/OrdersWishlist.css";

export default function OrderForm() {
  const { artworkId } = useParams();
  const navigate = useNavigate();
  const [artwork, setArtwork] = useState(null);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchArtworkById(artworkId)
      .then((data) => { if (active) setArtwork(data.artwork || null); })
      .catch((err) => { if (active) setError(err.response?.data?.message || "Unable to load artwork."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [artworkId]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setSubmitting(true);
      setError("");
      await placeOrder({ artworkId, customerNote: note });
      navigate("/my-orders", { state: { notice: "Your order request has been submitted." } });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to submit your order request.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <main className="ow-page"><p className="ow-state">Loading order details…</p></main>;
  if (!artwork) return <main className="ow-page"><p className="ow-alert ow-error">{error || "Artwork not found."}</p><Link to="/explore">Back to Explore</Link></main>;

  return (
    <main className="ow-page">
      <header className="ow-header">
        <p className="ow-eyebrow">ARTWORK REQUEST</p>
        <h1>Request this artwork</h1>
        <p>Submit an order request directly to the artist. No online payment is collected.</p>
      </header>
      <div className="ow-order-layout">
        <article className="ow-summary">
          <img src={getArtworkImageUrl(artwork.imageUrl)} alt={artwork.title} />
          <div><span className="ow-muted">{artwork.category}</span><h2>{artwork.title}</h2>
            <strong>LKR {Number(artwork.price || 0).toLocaleString("en-LK")}</strong>
          </div>
        </article>
        <form className="ow-form" onSubmit={handleSubmit}>
          {error && <p className="ow-alert ow-error">{error}</p>}
          <label htmlFor="customerNote">Message to the artist <span>(optional)</span></label>
          <textarea id="customerNote" rows="5" maxLength="500" value={note}
            onChange={(e) => setNote(e.target.value)} placeholder="Add a note or question for the artist…" />
          <p className="ow-form-hint">{note.length}/500 characters</p>
          <div className="ow-info">This creates an order request. The artist can accept or reject it. Payment arrangements are handled separately.</div>
          <button className="ow-primary ow-submit" disabled={submitting}>
            {submitting ? "Submitting…" : "Submit order request"}
          </button>
          <Link className="ow-back-link" to={`/artworks/${artworkId}`}>Back to artwork</Link>
        </form>
      </div>
    </main>
  );
}
