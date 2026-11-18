import axios from "axios";

// Keep this base URL consistent with Member 02's artworkService.js.
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");

const galleryApi = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Public gallery endpoints. No authentication token is required.
export const fetchArtworks = async (params = {}) => {
  const response = await galleryApi.get("/artworks", { params });
  return response.data;
};

export const fetchArtworkById = async (id) => {
  const response = await galleryApi.get(`/artworks/${id}`);
  return response.data;
};

// Member 02 stores uploaded images as /uploads/artworks/<filename>.
// Convert those relative paths to the backend origin, not the Vite frontend origin.
export const getArtworkImageUrl = (imageUrl) => {
  if (!imageUrl) return "https://placehold.co/900x700?text=ArtSpace+Artwork";
  if (/^(https?:|data:|blob:)/i.test(imageUrl)) return imageUrl;
  return `${BACKEND_ORIGIN}/${String(imageUrl).replace(/^\/+/, "")}`;
};

export default galleryApi;