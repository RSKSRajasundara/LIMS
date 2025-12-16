// API Configuration
export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api/v1';

// Application Constants
export const APP_NAME = 'Laboratory Information Management System';
export const APP_VERSION = '1.0.0';

// Auth Configuration
export const AUTH_CONFIG = {
  TOKEN_KEY: 'lims_token',
  USER_KEY: 'lims_user',
  TOKEN_EXPIRY_KEY: 'lims_token_expiry'
};

// App Configuration
export const APP_CONFIG = {
  APP_NAME: 'LIMS',
  VERSION: '1.0.0',
  DEFAULT_ROLE_REDIRECT: {
    ADMIN: '/admin/dashboard',
    TECHNICIAN: '/technician/dashboard',
    PATIENT: '/patient/dashboard'
  }
};

// User Roles
export const USER_ROLES = {
  ADMIN: 'ADMIN',
  TECHNICIAN: 'TECHNICIAN',
  PATIENT: 'PATIENT',
};

// Test Status
export const TEST_STATUS = {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  COMPLETED: 'COMPLETED',
  VALIDATED: 'VALIDATED',
};

// Sample Status
export const SAMPLE_STATUS = {
  COLLECTED: 'COLLECTED',
  IN_PROCESS: 'IN_PROCESS',
  DISPOSED: 'DISPOSED',
};

// Payment Status
export const PAYMENT_STATUS = {
  PENDING: 'PENDING',
  PAID: 'PAID',
  FAILED: 'FAILED',
};

// Gender Options
export const GENDER_OPTIONS = {
  MALE: 'MALE',
  FEMALE: 'FEMALE',
  OTHER: 'OTHER',
};

// Priority Levels
export const PRIORITY_LEVELS = {
  LOW: 'LOW',
  NORMAL: 'NORMAL',
  HIGH: 'HIGH',
  URGENT: 'URGENT',
};

// Notification Types
export const NOTIFICATION_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info',
};

const config = {
  API_BASE_URL,
  APP_NAME,
  APP_VERSION,
  AUTH_CONFIG,
  APP_CONFIG,
  USER_ROLES,
  TEST_STATUS,
  SAMPLE_STATUS,
  PAYMENT_STATUS,
  GENDER_OPTIONS,
  PRIORITY_LEVELS,
  NOTIFICATION_TYPES,
};

export default config;