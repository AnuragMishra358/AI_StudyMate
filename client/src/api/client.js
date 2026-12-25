import axios from "axios";

const API =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:5000/api" : "/api");

const client = axios.create({
  baseURL: API,
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem("studymate_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default client;