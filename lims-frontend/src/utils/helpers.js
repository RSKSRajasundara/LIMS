// Date Formatting Utilities
export const formatDate = (date, format = 'short') => {
  if (!date) return '';
  
  const dateObj = new Date(date);
  
  switch (format) {
    case 'short':
      return dateObj.toLocaleDateString();
    case 'long':
      return dateObj.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    case 'datetime':
      return dateObj.toLocaleString();
    case 'time':
      return dateObj.toLocaleTimeString();
    default:
      return dateObj.toLocaleDateString();
  }
};

// Currency Formatting
export const formatCurrency = (amount) => {
  if (typeof amount !== 'number') return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

// Phone Number Formatting
export const formatPhoneNumber = (phoneNumber) => {
  if (!phoneNumber) return '';
  const cleaned = phoneNumber.replace(/\D/g, '');
  const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
  if (match) {
    return `(${match[1]}) ${match[2]}-${match[3]}`;
  }
  return phoneNumber;
};

// Generate Patient ID
export const generatePatientId = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `P-${year}${month}${day}-${random}`;
};

// Generate Sample Barcode
export const generateSampleBarcode = () => {
  const timestamp = Date.now().toString();
  const random = Math.floor(Math.random() * 100).toString().padStart(2, '0');
  return `S${timestamp}${random}`;
};

// Validation Utilities
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhoneNumber = (phone) => {
  const phoneRegex = /^\(\d{3}\) \d{3}-\d{4}$|^\d{10}$/;
  return phoneRegex.test(phone);
};

// Text Truncation
export const truncateText = (text, maxLength = 100) => {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

// Status Badge Colors
export const getStatusBadgeClass = (status) => {
  const statusMap = {
    PENDING: 'warning',
    PROCESSING: 'info',
    COMPLETED: 'success',
    VALIDATED: 'success',
    FAILED: 'danger',
    CANCELLED: 'secondary',
    ACTIVE: 'success',
    INACTIVE: 'secondary',
  };
  return `badge bg-${statusMap[status] || 'secondary'}`;
};

// Priority Colors
export const getPriorityClass = (priority) => {
  const priorityMap = {
    LOW: 'text-success',
    NORMAL: 'text-primary',
    HIGH: 'text-warning',
    URGENT: 'text-danger',
  };
  return priorityMap[priority] || 'text-secondary';
};

// File Size Formatting
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Age Calculation
export const calculateAge = (birthDate) => {
  if (!birthDate) return '';
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
};

// Debounce Function
export const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(null, args), delay);
  };
};

const helpers = {
  formatDate,
  formatCurrency,
  formatPhoneNumber,
  generatePatientId,
  generateSampleBarcode,
  validateEmail,
  validatePhoneNumber,
  truncateText,
  getStatusBadgeClass,
  getPriorityClass,
  formatFileSize,
  calculateAge,
  debounce,
};

export default helpers;