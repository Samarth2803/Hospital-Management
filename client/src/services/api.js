import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor to inject JWT token into requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('dypatil_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor to handle session expirations
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If token is expired and user is not on login page, clear storage
      if (!window.location.pathname.includes('/login')) {
        localStorage.removeItem('dypatil_token');
        localStorage.removeItem('dypatil_user');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
