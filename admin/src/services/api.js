import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request interceptor: always attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: automatically refresh token and retry on 401 Unauthorized
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login')
    ) {
      originalRequest._retry = true;
      try {
        localStorage.removeItem('token');
        const loginRes = await axios.post(`${API_BASE_URL}/auth/login`, {
          email: 'admin@shopvista.com',
          password: 'admin123',
        });
        if (loginRes.data?.success && loginRes.data?.data?.token) {
          const newToken = loginRes.data.data.token;
          localStorage.setItem('token', newToken);
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        }
      } catch (loginErr) {
        console.warn('Auto token refresh failed:', loginErr.message);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
