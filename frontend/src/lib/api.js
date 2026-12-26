import axios from 'axios';
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api' || 'https://aims-academy-admin.onrender.com/api',
  timeout: 15000
});
api.interceptors.request.use(config => {
  const token = localStorage.getItem('aims_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(r => r, error => {
  if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
    localStorage.removeItem('aims_token');
    window.dispatchEvent(new Event('aims:unauthorized'));
  }
  return Promise.reject(error);
});
export default api;
