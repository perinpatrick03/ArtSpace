
import { useEffect, useState } from "react";
import ArtworkGrid from "../components/ArtworkGrid";
import SearchBar from "../components/SearchBar";
import CategoryFilter from "../components/CategoryFilter";
import { fetchArtworks } from "../services/galleryService";
import "../styles/Gallery.css";

const PAGE_SIZE = 12;

export default function Explore() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [artworks, setArtworks] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_SIZE,
    totalPages: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  // LIVE SEARCH: Wait 400ms after the user stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch artworks whenever search or filters change
  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");

    const params = {
      search,
      sort,
      page,
      limit: PAGE_SIZE
    };

    if (category !== "All") {
      params.category = category;
    }

    fetchArtworks(params)
      .then((data) => {
        if (active) {
          setArtworks(data.artworks || []);
          setPagination(
            data.pagination || {
              total: 0,
              page: 1,
              limit: PAGE_SIZE,
              totalPages: 0
            }
          );
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
            "Unable to load artworks. Please try again."
          );
          setArtworks([]);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, sort, page, retryKey]);

  const submitSearch = (value = searchInput) => {
    setPage(1);
    setSearch(value.trim());
  };

  const changeCategory = (value) => {
    setPage(1);
    setCategory(value);
  };

  const changeSort = (event) => {
    setPage(1);
    setSort(event.target.value);
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setCategory("All");
    setSort("newest");
    setPage(1);
  };

  return (
    <main className="gallery-page gallery-explore-page">
      <header className="explore-heading">
        <p className="gallery-eyebrow">THE ARTSPACE COLLECTION</p>
        <h1>Explore the art.</h1>
        <p>
          Find original creations, discover new perspectives, and connect
          with the work that moves you.
        </p>
      </header>

      <section className="explore-tools" aria-label="Search and filter artworks">
        <SearchBar
          value={searchInput}
          onChange={setSearchInput}
          onSubmit={submitSearch}
        />

        <CategoryFilter
          value={category}
          onChange={changeCategory}
        />

        <div className="gallery-control">
          <label htmlFor="artwork-sort">Sort by</label>
          <select
            id="artwork-sort"
            value={sort}
            onChange={changeSort}
          >
            <option value="newest">Recently added</option>
            <option value="oldest">Oldest first</option>
            <option value="priceLow">Price: low to high</option>
            <option value="priceHigh">Price: high to low</option>
          </select>
        </div>

        <button
          className="gallery-clear-button"
          type="button"
          onClick={clearFilters}
        >
          Reset filters <span aria-hidden="true">↺</span>
        </button>
      </section>

      <div className="gallery-results-row">
        <p>
          {loading ? (
            "Discovering artworks…"
          ) : (
            <>
              <strong>{pagination.total}</strong>{" "}
              {pagination.total === 1 ? "artwork" : "artworks"} found
            </>
          )}
        </p>

        {(search || category !== "All" || sort !== "newest") && (
          <span>Filtered collection</span>
        )}
      </div>

      {error ? (
        <div className="gallery-error-panel" role="alert">
          <strong>Something went wrong</strong>
          <p>{error}</p>
          <button
            type="button"
            onClick={() => setRetryKey((current) => current + 1)}
          >
            Try again
          </button>
        </div>
      ) : (
        <ArtworkGrid artworks={artworks} loading={loading} />
      )}

      {!loading && !error && pagination.totalPages > 1 && (
        <nav className="gallery-pagination" aria-label="Artwork pages">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
          >
            ← Previous
          </button>

          <span>
            Page <strong>{pagination.page}</strong> of {pagination.totalPages}
          </span>

          <button
            type="button"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Next →
          </button>
        </nav>
      )}
    </main>
  );
}
