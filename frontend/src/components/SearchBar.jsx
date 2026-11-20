export default function SearchBar({ value, onChange, onSubmit, placeholder = "Search by title, artist or keyword..." }) {
  const handleSubmit = (event) => { event.preventDefault(); onSubmit?.(); };
  return (
    <form className="gallery-search" onSubmit={handleSubmit} role="search">
      <label className="visually-hidden" htmlFor="artwork-search">Search artworks</label>
      <span className="search-icon" aria-hidden="true">⌕</span>
      <input id="artwork-search" type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
      {value && (
  <button
    className="search-clear"
    type="button"
    onClick={() => {
      onChange("");
      onSubmit?.("");
    }}
    aria-label="Clear search"
  >
    ×
  </button>
)}
      <button className="gallery-search-button" type="submit">Search</button>
    </form>
  );
}
