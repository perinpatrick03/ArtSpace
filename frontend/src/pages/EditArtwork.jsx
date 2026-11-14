import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getMyArtworks, updateArtwork } from "../services/artworkService";

export default function EditArtwork() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadArtwork = async () => {
      try {
        const data = await getMyArtworks();
        const found = data.artworks.find((item) => item._id === id);
        if (!found) {
          setError("Artwork not found in your account.");
          return;
        }
        setForm({
          title: found.title,
          description: found.description,
          price: String(found.price),
          category: found.category,
          imageUrl: found.imageUrl,
          isAvailable: found.isAvailable,
        });
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load artwork.");
      }
    };
    loadArtwork();
  }, [id]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await updateArtwork(id, { ...form, price: Number(form.price) });
      navigate("/artist/artworks", {
        state: { message: "Artwork updated and sent for admin review." },
      });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update artwork.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!form) return <main className="page-container"><p>{error || "Loading artwork..."}</p></main>;

  return (
    <main className="page-container">
      <h1>Edit Artwork</h1>
      <form className="auth-card" onSubmit={handleSubmit}>
        {error && <p className="form-error" role="alert">{error}</p>}
        <label htmlFor="title">Artwork title</label>
        <input id="title" name="title" value={form.title} onChange={handleChange} required />

        <label htmlFor="description">Description</label>
        <textarea id="description" name="description" value={form.description}
          onChange={handleChange} rows="5" required />

        <label htmlFor="price">Price (LKR)</label>
        <input id="price" name="price" type="number" min="0" step="0.01"
          value={form.price} onChange={handleChange} required />

        <label htmlFor="category">Category</label>
        <input id="category" name="category" value={form.category} onChange={handleChange} required />

        <label htmlFor="imageUrl">Artwork image URL</label>
        <input id="imageUrl" name="imageUrl" type="url" value={form.imageUrl}
          onChange={handleChange} required />

        <label className="checkbox-label">
          <input name="isAvailable" type="checkbox" checked={form.isAvailable}
            onChange={handleChange} />
          Available for order
        </label>

        <button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Save Changes"}
        </button>
        <Link to="/artist/artworks">Cancel</Link>
      </form>
    </main>
  );
}
