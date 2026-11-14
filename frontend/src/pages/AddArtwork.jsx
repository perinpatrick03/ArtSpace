import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createArtwork } from "../services/artworkService";

const initialForm = { title: "", description: "", price: "", category: "", imageUrl: "" };

export default function AddArtwork() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await createArtwork({ ...form, price: Number(form.price) });
      navigate("/artist/artworks", {
        state: { message: "Artwork submitted. It will appear publicly after admin approval." },
      });
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit artwork.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-container">
      <h1>Add Artwork</h1>
      <form className="auth-card" onSubmit={handleSubmit}>
        {error && <p className="form-error" role="alert">{error}</p>}

        <label htmlFor="title">Artwork title</label>
        <input id="title" name="title" value={form.title} onChange={handleChange}
          minLength="2" maxLength="100" required />

        <label htmlFor="description">Description</label>
        <textarea id="description" name="description" value={form.description}
          onChange={handleChange} maxLength="2000" rows="5" required />

        <label htmlFor="price">Price (LKR)</label>
        <input id="price" name="price" type="number" min="0" step="0.01"
          value={form.price} onChange={handleChange} required />

        <label htmlFor="category">Category</label>
        <input id="category" name="category" value={form.category}
          onChange={handleChange} placeholder="e.g. Painting" required />

        <label htmlFor="imageUrl">Artwork image URL</label>
        <input id="imageUrl" name="imageUrl" type="url" value={form.imageUrl}
          onChange={handleChange} placeholder="https://..." required />

        <button type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit Artwork"}
        </button>
        <Link to="/artist">Cancel</Link>
      </form>
    </main>
  );
}
