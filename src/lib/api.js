import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000/gateway";

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true
});

export const setAccessToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    localStorage.setItem("accessToken", token);
    return;
  }

  delete api.defaults.headers.common.Authorization;
  localStorage.removeItem("accessToken");
};

export const getStoredToken = () => localStorage.getItem("accessToken");

api.interceptors.request.use((config) => {
  const token = getStoredToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
