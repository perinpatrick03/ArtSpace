import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getWishlist, removeFromWishlist } from "../../services/wishlistService";
import { getArtworkImageUrl } from "../../services/galleryService";
import "../../styles/OrdersWishlist.css";

export default function Wishlist() {
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const loadWishlist = async () => {
    try {
      setError("");
      const data = await getWishlist();
      setArtworks(data.artworks || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load your wishlist.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadWishlist(); }, []);

  const handleRemove = async (id) => {
    try {
      setBusyId(id);
      const data = await removeFromWishlist(id);
      setArtworks(data.artworks || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to remove this artwork.");
    } finally {
      setBusyId("");
    }
  };

  if (loading) return <main className="ow-page"><p className="ow-state">Loading your wishlist…</p></main>;

  return (
    <main className="ow-page">
      <header className="ow-header">
        <p className="ow-eyebrow">YOUR PERSONAL COLLECTION</p>
        <h1>My Wishlist</h1>
        <p>Keep the artworks you love in one place.</p>
      </header>
      {error && <p className="ow-alert ow-error">{error}</p>}
      {!artworks.length ? (
        <section className="ow-empty">
          <span className="ow-empty-icon">♡</span>
          <h2>Your wishlist is waiting</h2>
          <p>Explore the collection and save artworks that speak to you.</p>
          <Link className="ow-primary" to="/explore">Explore artworks</Link>
        </section>
      ) : (
        <section className="ow-grid">
          {artworks.map((artwork) => (
            <article className="ow-card" key={artwork._id}>
              <Link to={`/artworks/${artwork._id}`} className="ow-card-image">
                <img src={getArtworkImageUrl(artwork.imageUrl)} alt={artwork.title}
                  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "https://placehold.co/700x550?text=Artwork"; }} />
              </Link>
              <div className="ow-card-body">
                <span className="ow-muted">{artwork.category} · {artwork.artist?.name || "ArtSpace Artist"}</span>
                <h2><Link to={`/artworks/${artwork._id}`}>{artwork.title}</Link></h2>
                <strong>LKR {Number(artwork.price || 0).toLocaleString("en-LK")}</strong>
                <div className="ow-card-actions">
                  <Link className="ow-primary" to={`/orders/new/${artwork._id}`}>Request to order</Link>
                  <button className="ow-text-button" onClick={() => handleRemove(artwork._id)} disabled={busyId === artwork._id}>
                    {busyId === artwork._id ? "Removing…" : "Remove"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
