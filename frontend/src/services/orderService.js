import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const orderApi = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

orderApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("artspace_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const placeOrder = async (orderData) =>
  (await orderApi.post("/orders", orderData)).data;

export const getMyOrders = async () =>
  (await orderApi.get("/orders/my")).data;

export const getArtistOrders = async () =>
  (await orderApi.get("/orders/artist")).data;

export const updateOrderStatus = async (id, status) =>
  (await orderApi.patch(`/orders/${id}/status`, { status })).data;

export const cancelOrder = async (id) =>
  (await orderApi.patch(`/orders/${id}/cancel`)).data;

export default orderApi;
