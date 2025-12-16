import axios from 'axios';
import { API_BASE_URL } from '../config';

const sampleApi = axios.create({
  baseURL: `${API_BASE_URL}/api/v1/samples`,
});

// Add JWT token to requests
sampleApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('lims_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const sampleAPI = {
  // Sample Management
  getAllSamples: (params) => sampleApi.get('/', { params }),
  getSampleById: (id) => sampleApi.get(`/${id}`),
  getSampleByBarcode: (barcode) => sampleApi.get(`/barcode/${barcode}`),
  createSample: (sampleData) => sampleApi.post('/', sampleData),
  updateSample: (id, sampleData) => sampleApi.put(`/${id}`, sampleData),
  
  // Sample Tracking
  updateSampleStatus: (sampleId, status) => sampleApi.put(`/${sampleId}/status`, { status }),
  getSampleHistory: (sampleId) => sampleApi.get(`/${sampleId}/history`),
  
  // Barcode Operations
  generateBarcode: (sampleId) => sampleApi.post(`/${sampleId}/barcode`),
  scanBarcode: (barcode) => sampleApi.get(`/scan/${barcode}`),
};

export default sampleAPI;