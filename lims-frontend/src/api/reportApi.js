import axios from 'axios';
import { API_BASE_URL, AUTH_CONFIG } from '../config';

const reportApi = axios.create({
  baseURL: `${API_BASE_URL}/reports`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add JWT token to requests
reportApi.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle token expiry
reportApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear stored auth data on 401
      localStorage.removeItem(AUTH_CONFIG.TOKEN_KEY);
      localStorage.removeItem(AUTH_CONFIG.USER_KEY);
      localStorage.removeItem(AUTH_CONFIG.TOKEN_EXPIRY_KEY);
      
      // Redirect to login if not already there
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const reportAPI = {
  // Generate test report
  generateTestReport: async (testId) => {
    try {
      console.log('Generating report for test ID:', testId);
      
      const response = await reportApi.post(`/generate/${testId}`);
      
      console.log('Report generation response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Report generation error:', error.response?.data || error.message);
      throw error;
    }
  },

  // Download report
  downloadReport: async (filename) => {
    try {
      console.log('Downloading report:', filename);
      
      const response = await reportApi.get(`/download/${filename}`, {
        responseType: 'blob'
      });
      
      console.log('Report download response:', response);
      return response;
    } catch (error) {
      console.error('Report download error:', error.response?.data || error.message);
      throw error;
    }
  }
};