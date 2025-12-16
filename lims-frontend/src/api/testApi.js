import axios from 'axios';
import { API_BASE_URL } from '../config';

const testApi = axios.create({
  baseURL: `${API_BASE_URL}/tests`,
});

// Add JWT token to requests
testApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('lims_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor to handle errors
testApi.interceptors.response.use(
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

export const testAPI = {
  // Test Types Management
  getAllTestTypes: (params = {}) => {
    const filteredParams = Object.entries(params).filter(([_, value]) => 
      value !== undefined && value !== '' && value !== 'all'
    );
    const queryString = new URLSearchParams(filteredParams).toString();
    return testApi.get(`/types${queryString ? `?${queryString}` : ''}`);
  },
  getTestTypeById: (id) => testApi.get(`/types/${id}`),
  createTestType: (testTypeData) => testApi.post('/types', testTypeData),
  updateTestType: (id, testTypeData) => testApi.put(`/types/${id}`, testTypeData),
  deleteTestType: (id) => testApi.delete(`/types/${id}`),
  
  // Patient Tests Management
  getAllPatientTests: (params = {}) => {
    const filteredParams = Object.entries(params).filter(([_, value]) => 
      value !== undefined && value !== '' && value !== 'all'
    );
    const queryString = new URLSearchParams(filteredParams).toString();
    return testApi.get(`/patient-tests${queryString ? `?${queryString}` : ''}`);
  },
  getPatientTests: (params = {}) => testAPI.getAllPatientTests(params), // Alias for compatibility
  getPatientTestById: (id) => testApi.get(`/patient-tests/${id}`),
  createPatientTest: (testData) => testApi.post('/patient-tests', testData),
  updatePatientTest: (id, testData) => {
    // Ensure all fields including completedAt are sent
    console.log('Updating patient test with data:', testData);
    return testApi.put(`/patient-tests/${id}`, testData);
  },
  deletePatientTest: (id) => testApi.delete(`/patient-tests/${id}`),
  
  // Test Status Management
  updateTestStatus: (id, statusData) => {
    // Handle both old format (just status string) and new format (status object with completedAt)
    const payload = typeof statusData === 'string' ? { status: statusData } : statusData;
    return testApi.put(`/patient-tests/${id}/status`, payload);
  },
  
  // Test Results Management
  enterTestResult: (testId, resultData) => testApi.put(`/patient-tests/${testId}/result`, { result: resultData }),
  validateTestResult: (testId) => testApi.put(`/patient-tests/${testId}/validate`),
  
  // Technician Specific
  getMyTests: (params = {}) => {
    const filteredParams = Object.entries(params).filter(([_, value]) => 
      value !== undefined && value !== '' && value !== 'all'
    );
    const queryString = new URLSearchParams(filteredParams).toString();
    return testApi.get(`/my-tests${queryString ? `?${queryString}` : ''}`);
  },
  
  // Dashboard Statistics
  getDashboardStats: () => testApi.get('/dashboard/stats'),
  getTechnicianDashboardStats: () => testApi.get('/my-tests/stats'),
};

export default testAPI;