import axios from "axios";

// Every member imports this instance: import api from "../../../services/api";
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api",
  headers: { "Content-Type": "application/json" },
});

export default api;
