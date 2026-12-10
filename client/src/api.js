import axios from 'axios';

const base = import.meta.env.VITE_API_URL || '';

export const api = axios.create({ baseURL: `${base}/api` });

// Attach token from localStorage to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('rs_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Full image URL (uploads are served by the API)
export const imgUrl = (src) => (src?.startsWith('http') ? src : `${base}${src || ''}`);

export const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export const errMsg = (err) => err?.response?.data?.message || err.message || 'Something went wrong';
