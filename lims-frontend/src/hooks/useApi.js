import { useState } from 'react';
import { useNotification } from '../context/NotificationContext';

export const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { showError, showSuccess } = useNotification();

  const callApi = async (apiFunction, successMessage = null, errorMessage = null) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiFunction();
      if (successMessage) {
        showSuccess(successMessage);
      }
      setLoading(false);
      return { success: true, data: response.data };
    } catch (err) {
      const message = err.response?.data?.message || errorMessage || 'An error occurred';
      setError(message);
      showError(message);
      setLoading(false);
      return { success: false, error: message };
    }
  };

  const clearError = () => {
    setError(null);
  };

  return {
    loading,
    error,
    callApi,
    clearError,
  };
};

export default useApi;