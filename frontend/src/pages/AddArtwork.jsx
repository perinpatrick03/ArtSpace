import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createArtwork } from "../services/artworkService";

export default function AddArtwork() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    category: "",
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Generate image preview
  useEffect(() => {
    if (!image) {
      setPreview(null);
      return;
    }

    const imagePreview = URL.createObjectURL(image);
    setPreview(imagePreview);

    return () => URL.revokeObjectURL(imagePreview);
  }, [image]);

  // Handle text inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Handle local image selection
  const handleImageChange = (e) => {
    const selectedFile = e.target.files[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      setImage(null);
      e.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      setImage(null);
      e.target.value = "";
      return;
    }

    setError("");
    setImage(selectedFile);
  };

  // Submit artwork
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!image) {
      setError("Please select an artwork image.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const artworkData = new FormData();

      artworkData.append("title", form.title);
      artworkData.append("description", form.description);
      artworkData.append("price", form.price);
      artworkData.append("category", form.category);
      artworkData.append("image", image);

      await createArtwork(artworkData);

      alert("Artwork added successfully!");

      navigate("/artist/artworks");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to add artwork. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page-container add-artwork-page">

      {/* Page Heading */}
      <section className="artist-page-header">
        <div>
          <span className="artist-eyebrow">ARTIST STUDIO</span>
          <h1>Add New Artwork</h1>
          <p>
            Share your creativity with the ArtSpace community.
            Add your artwork details and upload an image to get started.
          </p>
        </div>

        <Link to="/artist/artworks" className="back-artworks-link">
          ← My Artworks
        </Link>
      </section>

      {/* Artwork Form */}
      <form onSubmit={handleSubmit} className="add-artwork-form">

        <div className="add-artwork-layout">

          {/* Left: Artwork Information */}
          <section className="artwork-form-details">

            <div className="form-section-heading">
              <span>01</span>
              <div>
                <h2>Artwork Information</h2>
                <p>Provide the details of your creation.</p>
              </div>
            </div>

            {error && (
              <p className="error-message" role="alert">
                {error}
              </p>
            )}

            <div className="form-group">
              <label htmlFor="artwork-title">Artwork Title</label>
              <input
                id="artwork-title"
                type="text"
                name="title"
                placeholder="Enter your artwork title"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="artwork-description">Description</label>
              <textarea
                id="artwork-description"
                name="description"
                placeholder="Describe your artwork, inspiration and creative process..."
                value={form.description}
                onChange={handleChange}
                rows="6"
                required
              />
            </div>

            <div className="artwork-form-row">

              <div className="form-group">
                <label htmlFor="artwork-price">Price (LKR)</label>
                <input
                  id="artwork-price"
                  type="number"
                  name="price"
                  placeholder="Enter price"
                  value={form.price}
                  onChange={handleChange}
                  min="0"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="artwork-category">Category</label>
                <input
                  id="artwork-category"
                  type="text"
                  name="category"
                  placeholder="e.g. Painting"
                  value={form.category}
                  onChange={handleChange}
                  required
                />
              </div>

            </div>
          </section>

          {/* Right: Image Upload */}
          <section className="artwork-image-section">

            <div className="form-section-heading">
              <span>02</span>
              <div>
                <h2>Artwork Image</h2>
                <p>Upload an image of your creation.</p>
              </div>
            </div>

            <div className="artwork-upload-area">

              <div className="upload-icon">↑</div>

              <h3>Upload your artwork</h3>

              <p>
                Choose an image from your computer to showcase
                your creation.
              </p>

              <label htmlFor="artwork-image" className="upload-button">
                Choose Image
              </label>

              <input
                id="artwork-image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                required
              />

              <small>JPG, PNG, WEBP or other image formats · Max 5MB</small>

              {image && (
                <p className="selected-file-name">
                  Selected: {image.name}
                </p>
              )}

            </div>

            {preview && (
              <div className="image-preview">
                <h3>Image Preview</h3>

                <img
                  src={preview}
                  alt="Artwork Preview"
                />
              </div>
            )}

          </section>

        </div>

        {/* Form Footer */}
        <div className="artwork-form-footer">
          <p>
            Please review your artwork information before submitting.
          </p>

          <div className="form-actions">

            <Link to="/artist">
              Cancel
            </Link>

            <button type="submit" disabled={loading}>
              {loading ? "Uploading..." : "Submit Artwork →"}
            </button>

          </div>
        </div>

      </form>

    </main>
  );
}