import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getMyArtworks, updateArtwork } from "../services/artworkService";
import ARTWORK_CATEGORIES from "../constants/artworkCategories";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const BACKEND_URL = API_BASE_URL.replace(/\/api\/?$/, "");

export default function EditArtwork() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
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
          isAvailable: found.isAvailable,
        });

        const imageUrl = found.imageUrl.startsWith("http")
          ? found.imageUrl
          : `${BACKEND_URL}${found.imageUrl}`;

        setPreview(imageUrl);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load artwork.");
      }
    };

    loadArtwork();
  }, [id]);

  useEffect(() => {
    if (!image) return;

    const objectUrl = URL.createObjectURL(image);
    setPreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageChange = (event) => {
    const selectedImage = event.target.files[0];

    if (!selectedImage) return;

    if (!selectedImage.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (selectedImage.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setImage(selectedImage);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (Number(form.price) < 0) {
      setError("Price cannot be negative.");
      return;
    }

    setSubmitting(true);

    try {
      const artworkData = new FormData();

      artworkData.append("title", form.title);
      artworkData.append("description", form.description);
      artworkData.append("price", form.price);
      artworkData.append("category", form.category);
      artworkData.append("isAvailable", String(form.isAvailable));

      if (image) {
        artworkData.append("image", image);
      }

      await updateArtwork(id, artworkData);

      navigate("/artist/artworks", {
        state: {
          message: "Artwork updated and sent for admin review.",
        },
      });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update artwork.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!form) {
    return (
      <main className="page-container">
        <p>{error || "Loading artwork..."}</p>
      </main>
    );
  }

  return (
    <main className="page-container">
      <h1>Edit Artwork</h1>

      <form className="auth-card" onSubmit={handleSubmit}>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <label htmlFor="title">Artwork title</label>
        <input
          id="title"
          name="title"
          value={form.title}
          onChange={handleChange}
          required
        />

        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          value={form.description}
          onChange={handleChange}
          rows="5"
          required
        />

        <label htmlFor="price">Price (LKR)</label>
        <input
          id="price"
          name="price"
          type="number"
          min="0"
          step="0.01"
          value={form.price}
          onChange={handleChange}
          required
        />

        <label htmlFor="category">Category</label>

        <select
          id="category"
          name="category"
          value={form.category}
          onChange={handleChange}
          required
        >
          {!ARTWORK_CATEGORIES.includes(form.category) && (
            <option value={form.category}>
              {form.category}
            </option>
          )}

          {ARTWORK_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <label>Current artwork image</label>

        {preview && (
          <div className="image-preview">
            <img
              src={preview}
              alt="Artwork preview"
              style={{
                width: "200px",
                height: "160px",
                objectFit: "cover",
              }}
            />
          </div>
        )}

        <label htmlFor="image">Choose a new image (optional)</label>

        <input
          id="image"
          name="image"
          type="file"
          accept="image/*"
          onChange={handleImageChange}
        />

        <small>Maximum image size: 5MB.</small>

        <label className="checkbox-label">
          <input
            name="isAvailable"
            type="checkbox"
            checked={form.isAvailable}
            onChange={handleChange}
          />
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