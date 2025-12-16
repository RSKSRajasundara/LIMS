import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api/v1';

const refundApi = axios.create({
  baseURL: `${API_BASE_URL}/refunds`,
});

// Add auth token to requests
refundApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('lims_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getAllRefunds = async (filters = {}) => {
  const response = await refundApi.get('/', { params: filters });
  return response.data;
};

export const createRefund = async (refundData) => {
  const response = await refundApi.post('/', refundData);
  return response.data;
};

export const approveRefund = async (id) => {
  const response = await refundApi.put(`/${id}/approve`);
  return response.data;
};

export const rejectRefund = async (id, notes) => {
  const response = await refundApi.put(`/${id}/reject`, { notes });
  return response.data;
};

export default {
  getAllRefunds,
  createRefund,
  approveRefund,
  rejectRefund,
};