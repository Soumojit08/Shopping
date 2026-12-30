import axios from "axios";

const rawUrl = (import.meta.env.VITE_BACKEND_URL || "").trim();
const baseURL = rawUrl.replace(/\/+$/, "");

if (!baseURL && import.meta.env.PROD) {
  console.error(
    "Missing VITE_BACKEND_URL environment variable in production build.",
  );
}

const api = axios.create({
  baseURL: baseURL || "http://localhost:3000/api",
  withCredentials: true,
  timeout: 20000,
});

export default api;
