import axios from 'axios';
import { API_BASE_URL } from '../config';

const API_URL = `${API_BASE_URL}/suppliers`;

// Get auth token from localStorage
const getAuthHeader = () => {
  const token = localStorage.getItem('lims_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const supplierAPI = {
  // Get all suppliers
  getAllSuppliers: async (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    return await axios.get(`${API_URL}?${params}`, {
      headers: getAuthHeader()
    });
  },

  // Get supplier by ID
  getSupplierById: async (id) => {
    return await axios.get(`${API_URL}/${id}`, {
      headers: getAuthHeader()
    });
  },

  // Create new supplier
  createSupplier: async (data) => {
    return await axios.post(API_URL, data, {
      headers: getAuthHeader()
    });
  },

  // Update supplier
  updateSupplier: async (id, data) => {
    return await axios.put(`${API_URL}/${id}`, data, {
      headers: getAuthHeader()
    });
  },

  // Toggle supplier status
  toggleSupplierStatus: async (id) => {
    return await axios.patch(`${API_URL}/${id}/toggle-status`, {}, {
      headers: getAuthHeader()
    });
  },

  // Delete supplier
  deleteSupplier: async (id) => {
    return await axios.delete(`${API_URL}/${id}`, {
      headers: getAuthHeader()
    });
  }
};
