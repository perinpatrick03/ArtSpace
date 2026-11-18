import ArtworkCard from "./ArtworkCard";

export default function ArtworkGrid({ artworks = [], loading = false, emptyMessage }) {
  if (loading) {
    return (
      <div className="artwork-grid" aria-label="Loading artworks" aria-busy="true">
        {Array.from({ length: 8 }).map((_, index) => <div className="artwork-skeleton" key={index}><div className="skeleton-image" /><div className="skeleton-line" /><div className="skeleton-line short" /></div>)}
      </div>
    );
  }

  if (!artworks.length) {
    return <div className="gallery-empty"><span className="gallery-empty-mark" aria-hidden="true">✳</span><h3>No artworks found</h3><p>{emptyMessage || "Try another keyword or adjust your filters."}</p></div>;
  }

  return <div className="artwork-grid">{artworks.map((artwork) => <ArtworkCard key={artwork._id} artwork={artwork} />)}</div>;
}
