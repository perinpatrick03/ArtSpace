const DEFAULT_CATEGORIES = ["All", "Painting", "Drawing", "Photography", "Digital Art", "Sculpture", "Craft"];

export default function CategoryFilter({ value = "All", onChange, categories = DEFAULT_CATEGORIES }) {
  const normalized = categories.map((item) => typeof item === "string" ? item : item.name).filter(Boolean);
  const options = ["All", ...normalized.filter((item) => item !== "All")];
  return (
    <div className="gallery-control">
      <label htmlFor="artwork-category">Category</label>
      <select id="artwork-category" value={value || "All"} onChange={(event) => onChange(event.target.value)}>
        {options.map((category) => <option key={category} value={category}>{category}</option>)}
      </select>
    </div>
  );
}
