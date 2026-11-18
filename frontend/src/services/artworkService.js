import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const artworkApi = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

artworkApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("artspace_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  // Let browser set multipart boundary for FormData
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
    delete config.headers["content-type"];
  }
  return config;
});

export const createArtwork = async (artworkData) =>
  (await artworkApi.post("/artworks", artworkData)).data;

export const getMyArtworks = async () =>
  (await artworkApi.get("/artworks/mine")).data;

export const getArtwork = async (id) =>
  (await artworkApi.get(`/artworks/${id}`)).data;

export const updateArtwork = async (id, artworkData) =>
  (await artworkApi.patch(`/artworks/${id}`, artworkData)).data;

export const deleteArtwork = async (id) =>
  (await artworkApi.delete(`/artworks/${id}`)).data;

export const getPublicArtworks = async (params = {}) =>
  (await artworkApi.get("/artworks", { params })).data;

export default artworkApi;
