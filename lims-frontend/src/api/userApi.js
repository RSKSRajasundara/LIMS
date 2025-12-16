import axios from 'axios';
import { API_BASE_URL } from '../config';

const userApi = axios.create({
  baseURL: `${API_BASE_URL}/users`,
});

// Add JWT token to requests
userApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('lims_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle errors
userApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('lims_token');
      localStorage.removeItem('lims_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const userAPI = {
  // User Management
  getAllUsers: (params = {}) => {
    const filteredParams = Object.entries(params).filter(([_, value]) => 
      value !== undefined && value !== '' && value !== 'all'
    );
    const queryString = new URLSearchParams(filteredParams).toString();
    return userApi.get(`/all${queryString ? `?${queryString}` : ''}`);
  },
  
  getUserById: (id) => userApi.get(`/${id}`),
  updateUser: (id, userData) => userApi.put(`/${id}`, userData),
  toggleUserStatus: (id) => userApi.put(`/${id}/status`),
  deleteUser: (id) => userApi.delete(`/${id}`), // Add this line
  
  // Staff Management
  getAllStaff: (params = {}) => {
    const filteredParams = Object.entries(params).filter(([_, value]) => 
      value !== undefined && value !== '' && value !== 'all'
    );
    const queryString = new URLSearchParams(filteredParams).toString();
    return userApi.get(`/staff${queryString ? `?${queryString}` : ''}`);
  },
  
  getStaffById: (id) => userApi.get(`/staff/${id}`),
  createStaff: (staffData) => userApi.post('/staff', staffData),
  updateStaff: (id, staffData) => userApi.put(`/staff/${id}`, staffData),
  
  // Get all patients (Technician or Admin only)
  getAllPatients: () => userApi.get('/patients'),


  // Patient Registration
  registerPatient: (patientData) => userApi.post('/register', patientData),
  
  // Self Management
  getMyProfile: () => userApi.get('/me'),
  updateMyProfile: (profileData) => userApi.put('/me', profileData),
};

export default userAPI;