import ARTWORK_CATEGORIES from "../constants/artworkCategories";

export default function CategoryFilter({
  value = "All",
  onChange,
}) {
  const options = ["All", ...ARTWORK_CATEGORIES];

  return (
    <div className="gallery-control">
      <label htmlFor="artwork-category-filter">Category</label>

      <select
        id="artwork-category-filter"
        value={value || "All"}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>
    </div>
  );
}