import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

const authApi = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

authApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("artspace_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const registerUser = async (userData) => {
  const response = await authApi.post("/auth/register", userData);
  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await authApi.post("/auth/login", credentials);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await authApi.get("/auth/me");
  return response.data.user;
};

export const updateCurrentProfile = async (profileData) => {
  const response = await authApi.patch("/auth/profile", profileData);
  return response.data;
};

export default authApi;
