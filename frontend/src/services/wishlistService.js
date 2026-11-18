import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const wishlistApi = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

wishlistApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("artspace_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const getWishlist = async () =>
  (await wishlistApi.get("/wishlist")).data;

export const addToWishlist = async (artworkId) =>
  (await wishlistApi.post(`/wishlist/${artworkId}`)).data;

export const removeFromWishlist = async (artworkId) =>
  (await wishlistApi.delete(`/wishlist/${artworkId}`)).data;

export default wishlistApi;
