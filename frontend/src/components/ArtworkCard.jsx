import { Link } from "react-router-dom";
import { getArtworkImageUrl } from "../services/galleryService";

export default function ArtworkCard({ artwork }) {
  const artistName = artwork.artist?.name || "ArtSpace Artist";
  const imageUrl = getArtworkImageUrl(artwork.imageUrl);

  return (
    <article className="artwork-card">
      <Link className="artwork-card-media" to={`/artworks/${artwork._id}`} aria-label={`View ${artwork.title}`}>
        <img
          className="artwork-card-image"
          src={imageUrl}
          alt={artwork.title || "Artwork"}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = "https://placehold.co/900x700?text=Image+Unavailable";
          }}
        />
        <span className="artwork-card-view">View artwork <span aria-hidden="true">↗</span></span>
      </Link>
      <div className="artwork-card-content">
        <div className="artwork-card-meta">
          <span className="artwork-card-category">{artwork.category || "Original artwork"}</span>
          <span className="artwork-card-dot" aria-hidden="true">•</span>
          <span className="artwork-card-artist">{artistName}</span>
        </div>
        <h3><Link to={`/artworks/${artwork._id}`}>{artwork.title}</Link></h3>
        <div className="artwork-card-bottom">
          <strong className="artwork-card-price">LKR {Number(artwork.price || 0).toLocaleString("en-LK")}</strong>
          <Link className="artwork-card-arrow" to={`/artworks/${artwork._id}`} aria-label={`View details for ${artwork.title}`}>→</Link>
        </div>
      </div>
    </article>
  );
}
