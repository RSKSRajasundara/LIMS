import axios from 'axios';
import { API_BASE_URL } from '../config';

const patientApi = axios.create({
  baseURL: `${API_BASE_URL}/patients`,
});

// Add JWT token to requests
patientApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const patientAPI = {
  // Patient Management
  getAllPatients: (params) => patientApi.get('/', { params }),
  getPatientById: (id) => patientApi.get(`/${id}`),
  createPatient: (patientData) => patientApi.post('/', patientData),
  updatePatient: (id, patientData) => patientApi.put(`/${id}`, patientData),
  deletePatient: (id) => patientApi.delete(`/${id}`),
  
  // Patient Search
  searchPatients: (searchParams) => patientApi.get('/search', { params: searchParams }),
  
  // Patient History
  getPatientHistory: (patientId) => patientApi.get(`/${patientId}/history`),
  getPatientTests: (patientId) => patientApi.get(`/${patientId}/tests`),
};

export default patientAPI;