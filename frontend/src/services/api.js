import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'strivo-token';
const unauthorizedEvent = 'strivo:unauthorized';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api'),
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 15000
});

api.interceptors.request.use((config) => {
  const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';
    const isPublicAuthenticationRequest = /\/auth\/(login|register)$/.test(requestUrl);
    if (
      error.response?.status === 401 &&
      error.config?.headers?.Authorization &&
      !isPublicAuthenticationRequest
    ) {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.dispatchEvent(new Event(unauthorizedEvent));
    }
    return Promise.reject(error);
  }
);

export { unauthorizedEvent };
export default api;
