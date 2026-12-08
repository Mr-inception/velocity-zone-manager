import axios from "axios";

export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

const client = axios.create({
  baseURL: API_URL,
});

client.interceptors.request.use((config) => {
  const isAuthEndpoint = config.url?.startsWith("/auth/");
  const token = localStorage.getItem("token");
  if (token && !isAuthEndpoint) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || "";
    const isAuthEndpoint = requestUrl.startsWith("/auth/");
    if (error.response?.status === 401 && !isAuthEndpoint) {
      localStorage.removeItem("token");
      if (window.location.pathname !== "/login" && window.location.pathname !== "/signup") {
        window.location.replace("/login");
      }
    }
    return Promise.reject(error);
  }
);

export default client;
