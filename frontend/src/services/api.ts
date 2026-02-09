import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Initialize Authorization header from localStorage on module load
const initializeAuthHeader = () => {
  try {
    const tokenData = localStorage.getItem('lexio-auth');
    if (tokenData) {
      const parsed = JSON.parse(tokenData);
      if (parsed?.accessToken) {
        api.defaults.headers.common['Authorization'] = `Bearer ${parsed.accessToken}`;
        console.log('Auth header initialized from localStorage');
      } else {
        console.log('No accessToken in localStorage');
      }
    } else {
      console.log('No lexio-auth in localStorage');
    }
  } catch (e) {
    console.error('Error initializing auth header:', e);
  }
};

initializeAuthHeader();

// Request interceptor - ensure Authorization header is always set from localStorage
api.interceptors.request.use(
  (config) => {
    try {
      const tokenData = localStorage.getItem('lexio-auth');
      if (tokenData) {
        const parsed = JSON.parse(tokenData);
        if (parsed?.accessToken) {
          config.headers.Authorization = `Bearer ${parsed.accessToken}`;
        }
      }
    } catch (e) {
      console.error('Error parsing auth token:', e);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('lexio-auth');
      window.location.href = '/login';
    }
    // Log error details for debugging
    if (error.response) {
      console.error('API Error:', error.response.status, error.response.data);
    } else if (error.request) {
      console.error('API Error: No response received', error.message);
    }
    return Promise.reject(error);
  }
);

export default api;
