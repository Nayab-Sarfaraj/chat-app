import axios from "axios";
import { useUserStore } from "@/store/user";

// Create axios instance
export const api = axios.create({
  baseURL: "http://10.55.199.45:8080/api",
});

api.interceptors.request.use((config) => {
  const token = useUserStore.getState().token; // ✅ Zustand state access (no hooks)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
