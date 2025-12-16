import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api/v1';

const paymentApi = axios.create({
  baseURL: `${API_BASE_URL}/payments`,
});

// Add auth token to requests
paymentApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('lims_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getAllPayments = async (filters = {}) => {
  const response = await paymentApi.get('/', { params: filters });
  return response.data;
};

export const getPaymentById = async (id) => {
  const response = await paymentApi.get(`/${id}`);
  return response.data;
};

export const createPayment = async (paymentData) => {
  const response = await paymentApi.post('/', paymentData);
  return response.data;
};

export const updatePayment = async (id, paymentData) => {
  const response = await paymentApi.put(`/${id}`, paymentData);
  return response.data;
};

export const updatePaymentStatus = async (id, status) => {
  const response = await paymentApi.put(`/${id}/status`, { status });
  return response.data;
};

export const deletePayment = async (id) => {
  const response = await paymentApi.delete(`/${id}`);
  return response.data;
};

export const getPaymentStats = async (filters = {}) => {
  const response = await paymentApi.get('/stats', { params: filters });
  return response.data;
};

export const generateReceipt = async (id) => {
  const response = await paymentApi.post(`/${id}/receipt`);
  return response.data;
};

export const sendPaymentReminder = async (id) => {
  const response = await paymentApi.post(`/${id}/remind`);
  return response.data;
};

export const getDailyRevenueTrend = async (days = 30) => {
  const response = await paymentApi.get('/revenue-trend', { params: { days } });
  return response.data;
};

export default {
  getAllPayments,
  getPaymentById,
  createPayment,
  updatePayment,
  updatePaymentStatus,
  deletePayment,
  getPaymentStats,
  generateReceipt,
  sendPaymentReminder,
  getDailyRevenueTrend,
};