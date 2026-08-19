import axios from "axios";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

export const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

export const fetchSubscriptions = () => api.get("/subscriptions");
export const createSubscription = (payload) => api.post("/subscriptions", payload);
export const toggleSubscription = (id) => api.patch(`/subscriptions/${id}/toggle`);
export const deleteSubscription = (id) => api.delete(`/subscriptions/${id}`);
