import axios from 'axios';
import { API_BASE_URL } from '../config';

const financeApi = axios.create({
  baseURL: `${API_BASE_URL}/finance`,
});

// Add JWT token to requests
financeApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const financeAPI = {
  // Billing
  calculateBill: (patientId, testIds) => financeApi.post('/calculate', { patientId, testIds }),
  getPatientBill: (patientId) => financeApi.get(`/patient/${patientId}/bill`),
  
  // Payments
  processPayment: (paymentData) => financeApi.post('/payment', paymentData),
  getPatientPayments: (patientId) => financeApi.get(`/patient/${patientId}/payments`),
  
  // Reports
  getDailySummary: (date) => financeApi.get('/reports/daily', { params: { date } }),
  getWeeklySummary: (startDate, endDate) => financeApi.get('/reports/weekly', { 
    params: { startDate, endDate } 
  }),
  
  // Receipts
  generateReceipt: (paymentId) => financeApi.get(`/receipt/${paymentId}`),
  downloadReceipt: (paymentId) => financeApi.get(`/receipt/${paymentId}/download`, { 
    responseType: 'blob' 
  }),
};

export default financeAPI;