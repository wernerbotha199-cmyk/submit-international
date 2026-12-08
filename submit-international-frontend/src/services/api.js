import axios from 'axios';

// The backend serves this bundle (browser, Electron) and Vite proxies /api in dev, so the
// API is always same-origin. A baked-in absolute URL breaks whenever the port differs
// (desktop runs on 5100, the server on 5000), so it is only used outside http(s).
const servedOverHttp = typeof window !== 'undefined' && /^https?:$/.test(window.location.protocol);
const API_BASE_URL = servedOverHttp ? '/api' : (import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
