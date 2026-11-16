import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ArtistDashboard() {
  const { user } = useAuth();

  return (
    <main className="page-container artist-dashboard">

      {/* Welcome Section */}
      <section className="artist-welcome">
        <div className="artist-welcome-content">
          <span className="artist-eyebrow">ARTSPACE · ARTIST STUDIO</span>

          <h1>
            Welcome back, <span>{user?.name || "Artist"}</span>
          </h1>

          <p>
            Your creative space starts here. Manage your artworks,
            showcase your creativity and keep your collection up to date.
          </p>

          <div className="dashboard-actions">
            <Link to="/artist/artworks" className="dashboard-primary-btn">
              My Artworks <span>→</span>
            </Link>

            <Link to="/artist/artworks/new" className="dashboard-secondary-btn">
              + Add New Artwork
            </Link>
          </div>
        </div>

        <div className="artist-welcome-decoration">
          <div className="decoration-circle decoration-circle-one"></div>
          <div className="decoration-circle decoration-circle-two"></div>

          <div className="decoration-art-card">
            <span className="decoration-icon">✦</span>
            <p>CREATE</p>
            <h2>Share your<br />creativity.</h2>
            <span className="decoration-line"></span>
            <small>ARTSPACE COLLECTION</small>
          </div>
        </div>
      </section>

      {/* Dashboard Information */}
      <section className="artist-dashboard-info">
        <div className="artist-section-heading">
          <div>
            <span>YOUR WORKSPACE</span>
            <h2>Manage your creative journey</h2>
            <p>Everything you need to manage your artwork in one place.</p>
          </div>
        </div>

        <div className="artist-feature-grid">

          <article className="artist-feature-card">
            <div className="artist-feature-icon">▧</div>
            <h3>My Artworks</h3>
            <p>
              View and manage your uploaded artworks. Update details,
              change availability or remove your artwork.
            </p>
            <Link to="/artist/artworks">
              Explore artworks <span>→</span>
            </Link>
          </article>

          <article className="artist-feature-card">
            <div className="artist-feature-icon">✧</div>
            <h3>Add New Artwork</h3>
            <p>
              Add a new creation to your collection by uploading
              an image and providing its details.
            </p>
            <Link to="/artist/artworks/new">
              Add artwork <span>→</span>
            </Link>
          </article>

          <article className="artist-feature-card artist-note-card">
            <div className="artist-feature-icon">✦</div>
            <h3>Your Creative Space</h3>
            <p>
              Every artwork tells a story. Keep your collection
              updated and share your creativity with ArtSpace.
            </p>
            <span className="artist-note-label">CREATE · INSPIRE · SHARE</span>
          </article>

        </div>
      </section>

    </main>
  );
}