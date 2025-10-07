import axios from "axios";
import { getToken } from "./auth";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
export const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = getToken?.() || localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  else delete config.headers.Authorization;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;
    const url = err?.config?.url || "";

    const isAuthEndpoint = /\/api\/auth\//.test(url);
    if (status === 401 && !isAuthEndpoint) {
      localStorage.removeItem("token");
      window.location.reload();
      return;
    }
    return Promise.reject(err);
  }
);
