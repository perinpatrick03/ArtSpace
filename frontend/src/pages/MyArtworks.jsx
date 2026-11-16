import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { deleteArtwork, getMyArtworks } from "../services/artworkService";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const BACKEND_URL = API_BASE_URL.replace(/\/api\/?$/, "");

export default function MyArtworks() {
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const location = useLocation();

  const loadArtworks = async () => {
    setError("");

    try {
      const data = await getMyArtworks();
      setArtworks(data.artworks);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load your artworks.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadArtworks();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this artwork?")) return;

    try {
      await deleteArtwork(id);
      setArtworks((current) =>
        current.filter((artwork) => artwork._id !== id)
      );
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete artwork.");
    }
  };

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return "";
    if (imageUrl.startsWith("http")) return imageUrl;
    return `${BACKEND_URL}${imageUrl}`;
  };

  return (
    <main className="page-container">
      <h1>My Artworks</h1>

      {location.state?.message && (
        <p className="form-success">{location.state.message}</p>
      )}

      <p>
        <Link to="/artist/artworks/new">+ Add New Artwork</Link>
      </p>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p>Loading artworks...</p>
      ) : artworks.length === 0 ? (
        <p>You have not added any artworks yet.</p>
      ) : (
        <div className="artwork-list">
          {artworks.map((artwork) => (
            <article className="artwork-item" key={artwork._id}>
              <img
                src={getImageUrl(artwork.imageUrl)}
                alt={artwork.title}
                style={{
                  width: 160,
                  height: 120,
                  objectFit: "cover",
                }}
                onError={(event) => {
                  event.currentTarget.style.visibility = "hidden";
                }}
              />

              <div>
                <h2>{artwork.title}</h2>

                <p>
                  Price: LKR{" "}
                  {Number(artwork.price).toLocaleString("en-LK")}
                </p>

                <p>Category: {artwork.category}</p>

                <p>Review status: {artwork.moderationStatus}</p>

                <p>
                  Availability:{" "}
                  {artwork.isAvailable ? "Available" : "Unavailable"}
                </p>

                <Link to={`/artist/artworks/${artwork._id}/edit`}>
                  Edit
                </Link>{" "}

                <button
                  type="button"
                  onClick={() => handleDelete(artwork._id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}