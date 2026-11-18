import { Link } from "react-router-dom";
import "../styles/Home.css";

export default function Home() {
  return (
    <main className="home-page">

      {/* Hero Section */}
      <section className="home-hero">

        <div className="hero-content">
          <span className="hero-eyebrow">
            THE ART OF DISCOVERY
          </span>

          <h1>
            Art that makes
            <span className="hero-highlight">your space</span>
            yours.
          </h1>

          <p className="hero-description">
            Discover original works, meet the artists behind them,
            and find a piece that feels like it belongs to you.
          </p>

          <div className="hero-actions">
            <Link to="/explore" className="hero-primary-btn">
              Explore the collection <span>→</span>
            </Link>

            <span className="hero-secondary-text">
              A home for creativity and expression
            </span>
          </div>
        </div>

        {/* Hero Image */}
        <div className="hero-image-wrapper">
          <img
            src="/artspace-hero-gallery.jpeg"
            alt="ArtSpace gallery interior"
            className="hero-image"
          />
        </div>

      </section>

      {/* Promotional Banner */}
      <section className="home-promo">

        <div className="promo-content">
          <span className="promo-eyebrow">
            YOUR NEXT FAVOURITE PIECE IS HERE
          </span>

          <h2>Good art stays with you.</h2>
        </div>

        <Link to="/explore" className="promo-button">
          Find your artwork <span>→</span>
        </Link>

      </section>

    </main>
  );
}