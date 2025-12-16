import React, { useState } from 'react';
import { userAPI } from '../../api/userApi';

const CreateStaffModal = ({ show, onHide, onSuccess }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    role: 'TECHNICIAN',
    designation: '',
    contactInfo: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.username.trim()) newErrors.username = 'Username is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    if (!formData.password) newErrors.password = 'Password is required';
    if (!formData.phoneNumber.trim()) newErrors.phoneNumber = 'Phone number is required';
    if (!formData.designation.trim()) newErrors.designation = 'Designation is required';

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    // Backend password validation
    if (formData.password && formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    // Username validation (alphanumeric, 3-30 characters)
    if (formData.username && (formData.username.length < 3 || formData.username.length > 30)) {
      newErrors.username = 'Username must be 3-30 characters long';
    }
    if (formData.username && !/^[a-zA-Z0-9]+$/.test(formData.username)) {
      newErrors.username = 'Username must contain only letters and numbers';
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Phone number validation
    if (formData.phoneNumber && !/^[+]?[\d\s\-\(\)]+$/.test(formData.phoneNumber)) {
      newErrors.phoneNumber = 'Please enter a valid phone number';
    }

    // Name length validation
    if (formData.firstName && (formData.firstName.length < 2 || formData.firstName.length > 50)) {
      newErrors.firstName = 'First name must be 2-50 characters long';
    }
    if (formData.lastName && (formData.lastName.length < 2 || formData.lastName.length > 50)) {
      newErrors.lastName = 'Last name must be 2-50 characters long';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Add this helper function before handleSubmit
  const parseValidationErrors = (errorString) => {
    const errors = {};
    const errorMessages = errorString.split(', ');
    
    errorMessages.forEach(msg => {
      // Clean up the message
      const cleanMsg = msg.replace(/"/g, '');
      
      // Map common validation patterns to field names
      if (cleanMsg.includes('username')) {
        errors.username = cleanMsg;
      } else if (cleanMsg.includes('password')) {
        errors.password = cleanMsg;
      } else if (cleanMsg.includes('email')) {
        errors.email = cleanMsg;
      } else if (cleanMsg.includes('firstName')) {
        errors.firstName = cleanMsg;
      } else if (cleanMsg.includes('lastName')) {
        errors.lastName = cleanMsg;
      } else if (cleanMsg.includes('phoneNumber')) {
        errors.phoneNumber = cleanMsg;
      } else if (cleanMsg.includes('role')) {
        errors.role = cleanMsg;
      } else if (cleanMsg.includes('designation')) {
        errors.designation = cleanMsg;
      } else if (cleanMsg.includes('contactInfo')) {
        errors.contactInfo = cleanMsg;
      } else {
        // If we can't identify the field, show as general error
        errors.general = errors.general ? `${errors.general}; ${cleanMsg}` : cleanMsg;
      }
    });
    
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);

    try {
      const staffData = {
        username: formData.username,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        role: formData.role,
        designation: formData.designation,
        contactInfo: formData.contactInfo
      };

      const response = await userAPI.createStaff(staffData);
      
      // Reset form
      setFormData({
        username: '',
        password: '',
        confirmPassword: '',
        firstName: '',
        lastName: '',
        email: '',
        phoneNumber: '',
        role: 'TECHNICIAN',
        designation: '',
        contactInfo: ''
      });
      setErrors({});
      
      onSuccess();
      onHide();
      
    } catch (error) {
      console.error('Full error object:', error);
      console.error('Error response data:', error.response?.data);
      
      if (error.response?.data) {
        const errorData = error.response.data;
        
        // Handle validation errors from your middleware (string format)
        if (errorData.errors && typeof errorData.errors === 'string') {
          const parsedErrors = parseValidationErrors(errorData.errors);
          setErrors(parsedErrors);
        }
        // Handle Joi validation errors (direct details array) - fallback
        else if (errorData.details && Array.isArray(errorData.details)) {
          const newErrors = {};
          errorData.details.forEach(detail => {
            const field = detail.path?.[0] || detail.context?.key;
            if (field) {
              newErrors[field] = detail.message;
            }
          });
          setErrors(newErrors);
        }
        // Handle other error formats (like duplicate username/email)
        else if (errorData.message) {
          if (errorData.message.toLowerCase().includes('username')) {
            setErrors({ username: 'Username already exists' });
          } else if (errorData.message.toLowerCase().includes('email')) {
            setErrors({ email: 'Email already exists' });
          } else {
            setErrors({ general: errorData.message });
          }
        }
        else {
          setErrors({ general: 'Failed to create staff member. Please try again.' });
        }
      } else {
        setErrors({ general: error.message || 'Failed to create staff member. Please try again.' });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      username: '',
      password: '',
      confirmPassword: '',
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      role: 'TECHNICIAN',
      designation: '',
      contactInfo: ''
    });
    setErrors({});
    onHide();
  };

  if (!show) return null;

  return (
    <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header bg-primary text-white">
            <h5 className="modal-title">
              <i className="fas fa-user-plus me-2"></i>
              Add New Staff Member
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={handleClose}></button>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {errors.general && (
                <div className="alert alert-danger">
                  <i className="fas fa-exclamation-triangle me-2"></i>
                  {errors.general}
                </div>
              )}

              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">First Name *</label>
                  <input
                    type="text"
                    className={`form-control ${errors.firstName ? 'is-invalid' : ''}`}
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    required
                  />
                  {errors.firstName && <div className="invalid-feedback">{errors.firstName}</div>}
                </div>

                <div className="col-md-6">
                  <label className="form-label">Last Name *</label>
                  <input
                    type="text"
                    className={`form-control ${errors.lastName ? 'is-invalid' : ''}`}
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    required
                  />
                  {errors.lastName && <div className="invalid-feedback">{errors.lastName}</div>}
                </div>

                <div className="col-md-6">
                  <label className="form-label">Username *</label>
                  <input
                    type="text"
                    className={`form-control ${errors.username ? 'is-invalid' : ''}`}
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                  />
                  {errors.username && <div className="invalid-feedback">{errors.username}</div>}
                </div>

                <div className="col-md-6">
                  <label className="form-label">Email *</label>
                  <input
                    type="email"
                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                  {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                </div>

                <div className="col-md-6">
                  <label className="form-label">Password *</label>
                  <input
                    type="password"
                    className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                  {errors.password && <div className="invalid-feedback">{errors.password}</div>}
                </div>

                <div className="col-md-6">
                  <label className="form-label">Confirm Password *</label>
                  <input
                    type="password"
                    className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                  {errors.confirmPassword && <div className="invalid-feedback">{errors.confirmPassword}</div>}
                </div>

                <div className="col-md-6">
                  <label className="form-label">Phone Number *</label>
                  <input
                    type="tel"
                    className={`form-control ${errors.phoneNumber ? 'is-invalid' : ''}`}
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    required
                  />
                  {errors.phoneNumber && <div className="invalid-feedback">{errors.phoneNumber}</div>}
                </div>

                <div className="col-md-6">
                  <label className="form-label">Role *</label>
                  <select
                    className={`form-select ${errors.role ? 'is-invalid' : ''}`}
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    required
                  >
                    <option value="TECHNICIAN">Technician</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                  {errors.role && <div className="invalid-feedback">{errors.role}</div>}
                </div>

                <div className="col-md-6">
                  <label className="form-label">Designation *</label>
                  <input
                    type="text"
                    className={`form-control ${errors.designation ? 'is-invalid' : ''}`}
                    name="designation"
                    value={formData.designation}
                    onChange={handleChange}
                    placeholder="e.g., Senior Lab Technician"
                    required
                  />
                  {errors.designation && <div className="invalid-feedback">{errors.designation}</div>}
                </div>

                <div className="col-md-6">
                  <label className="form-label">Contact Info</label>
                  <input
                    type="text"
                    className={`form-control ${errors.contactInfo ? 'is-invalid' : ''}`}
                    name="contactInfo"
                    value={formData.contactInfo}
                    onChange={handleChange}
                    placeholder="Additional contact information"
                  />
                  {errors.contactInfo && <div className="invalid-feedback">{errors.contactInfo}</div>}
                </div>
              </div>

              {/* Validation Requirements */}
              <div className="mt-4">
                <h6 className="text-muted mb-2">
                  <i className="fas fa-info-circle me-2"></i>
                  Validation Requirements:
                </h6>
                <div className="row">
                  <div className="col-md-6">
                    <small className="text-muted">
                      <strong>Username:</strong>
                      <ul className="mb-2" style={{ fontSize: '0.8rem' }}>
                        <li>3-30 characters long</li>
                        <li>Only letters and numbers allowed</li>
                      </ul>
                    </small>
                    <small className="text-muted">
                      <strong>Names:</strong>
                      <ul className="mb-2" style={{ fontSize: '0.8rem' }}>
                        <li>2-50 characters each</li>
                      </ul>
                    </small>
                  </div>
                  <div className="col-md-6">
                    <small className="text-muted">
                      <strong>Password:</strong>
                      <ul className="mb-2" style={{ fontSize: '0.8rem' }}>
                        <li>Minimum 8 characters</li>
                        <li>At least one lowercase letter</li>
                        <li>At least one uppercase letter</li>
                        <li>At least one number</li>
                        <li>At least one special character (!@#$%^&*)</li>
                      </ul>
                    </small>
                  </div>
                </div>
                <small className="text-muted">
                  <strong>Phone Number:</strong> Can include digits, spaces, dashes, parentheses, and + sign
                </small>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleClose}
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Creating...
                  </>
                ) : (
                  <>
                    <i className="fas fa-user-plus me-2"></i>
                    Create Staff
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateStaffModal;