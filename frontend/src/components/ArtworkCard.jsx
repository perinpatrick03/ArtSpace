import { Link } from "react-router-dom";
import { getArtworkImageUrl } from "../services/galleryService";

export default function ArtworkCard({ artwork }) {
  const artistName = artwork.artist?.name || "ArtSpace Artist";
  const imageUrl = getArtworkImageUrl(artwork.imageUrl);

  return (
    <article className="artwork-card">

      {/* Artwork Image */}
      <Link
        className="artwork-card-media"
        to={`/artwork/${artwork._id}`}
        aria-label={`View ${artwork.title}`}
      >
        <img
          className="artwork-card-image"
          src={imageUrl}
          alt={artwork.title || "Artwork"}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src =
              "https://placehold.co/600x500?text=Image+Unavailable";
          }}
        />

        <span className="artwork-card-view">
          View Artwork ↗
        </span>
      </Link>

      {/* Artwork Information */}
      <div className="artwork-card-content">

        <div className="artwork-card-meta">
          <span className="artwork-card-category">
            {artwork.category || "Original Artwork"}
          </span>

          <span className="artwork-card-artist">
            By {artistName}
          </span>
        </div>

        <h3>
          <Link to={`/artwork/${artwork._id}`}>
            {artwork.title}
          </Link>
        </h3>

        <p className="artwork-card-description">
          {artwork.description || "Discover this beautiful artwork."}
        </p>

        <div className="artwork-card-bottom">

          <strong className="artwork-card-price">
            LKR {Number(artwork.price || 0).toLocaleString("en-LK")}
          </strong>

          <Link
            className="artwork-card-arrow"
            to={`/artwork/${artwork._id}`}
          >
            View Details →
          </Link>

        </div>

      </div>
    </article>
  );
}