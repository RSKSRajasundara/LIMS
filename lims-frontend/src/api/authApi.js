import axios from 'axios';
import { API_BASE_URL } from '../config';

const authApi = axios.create({
  baseURL: `${API_BASE_URL}/auth`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add JWT token to requests
authApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('lims_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle token expiry
authApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear stored auth data on 401
      localStorage.removeItem('lims_token');
      localStorage.removeItem('lims_user');
      localStorage.removeItem('lims_token_expiry');
      
      // Redirect to login if not already there
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => authApi.post('/login', credentials),
  register: (userData) => authApi.post('/register', userData),
  logout: () => authApi.post('/logout'),
  getCurrentUser: () => authApi.get('/me'),
  changePassword: (passwordData) => authApi.put('/change-password', passwordData),
};

export default authAPI;