import axios from 'axios';
import { API_BASE_URL } from '../config';

const inventoryApi = axios.create({
  baseURL: `${API_BASE_URL}/inventory`,
});

// Add JWT token to requests
inventoryApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('lims_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const inventoryAPI = {
  // New Inventory Management Methods
  getAllInventory: (params) => inventoryApi.get('/', { params }),
  getInventoryById: (id) => inventoryApi.get(`/${id}`),
  createInventory: (data) => inventoryApi.post('/', data),
  updateInventory: (id, data) => inventoryApi.put(`/${id}`, data),
  deleteInventory: (id) => inventoryApi.delete(`/${id}`),
  adjustInventory: (id, data) => inventoryApi.post(`/${id}/adjust`, data),
  getDashboardStats: () => inventoryApi.get('/dashboard/stats'),
  getAlerts: (params) => inventoryApi.get('/alerts', { params }),
  resolveAlert: (id) => inventoryApi.put(`/alerts/${id}/resolve`),
  linkToTest: (testTypeId, inventoryLinks) => inventoryApi.post(`/link-to-test/${testTypeId}`, { inventoryLinks }),

  // Inventory Deduction & Validation Methods
  validateInventoryForTest: (testTypeId) => inventoryApi.get(`/validate-test/${testTypeId}`),
  getTestTypeRequirements: (testTypeId) => inventoryApi.get(`/test-requirements/${testTypeId}`),
  calculateMaxTests: (testTypeId) => inventoryApi.get(`/max-tests/${testTypeId}`),
  getTestInventoryUsage: (patientTestId) => inventoryApi.get(`/usage/${patientTestId}`),
  reverseInventoryDeduction: (patientTestId, reason) => inventoryApi.post(`/reverse/${patientTestId}`, { reason }),

  // Legacy Chemical Management (keeping for backwards compatibility)
  getAllChemicals: (params) => inventoryApi.get('/', { params }),
  getChemicalById: (id) => inventoryApi.get(`/${id}`),
  addChemicalBatch: (chemicalData) => inventoryApi.post('/', chemicalData),
  updateChemical: (id, chemicalData) => inventoryApi.put(`/${id}`, chemicalData),
  
  // Stock Management
  updateStock: (chemicalId, stockData) => inventoryApi.put(`/${chemicalId}/stock`, stockData),
  getStockLevels: () => inventoryApi.get('/stock-levels'),
  
  // Usage Tracking
  recordUsage: (usageData) => inventoryApi.post('/usage', usageData),
  getUsageHistory: (chemicalId) => inventoryApi.get(`/${chemicalId}/usage`),
  
  // Reports & Alerts
  getLowStockAlerts: () => inventoryApi.get('/alerts/low-stock'),
  getExpiryAlerts: () => inventoryApi.get('/alerts/expiry'),
  getUsageReport: (params) => inventoryApi.get('/reports/usage', { params }),
};

export default inventoryAPI;