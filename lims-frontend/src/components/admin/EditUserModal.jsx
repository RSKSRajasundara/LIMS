import React, { useState, useEffect } from 'react';
import { userAPI } from '../../api/userApi';

const EditUserModal = ({ show, onHide, user, onSuccess }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    role: '',
    status: '',
    // Staff specific fields
    designation: '',
    contactInfo: '',
    // Patient specific fields
    dob: '',
    gender: '',
    address: '',
    medicalHistory: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (user && show) {
      console.log('User object:', user);
      
      // Helper function to safely format date
      const formatDateForInput = (dateValue) => {
        if (!dateValue) return '';
        try {
          const date = new Date(dateValue);
          if (isNaN(date.getTime())) return '';
          return date.toISOString().split('T')[0];
        } catch (error) {
          console.error('Date formatting error:', error);
          return '';
        }
      };
      
      // Populate form with user data
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phoneNumber: user.phoneNumber || '',
        role: user.role || '',
        status: user.status || '',
        // Staff specific fields - check both nested and flat structure
        designation: user.staff?.designation || user.designation || '',
        contactInfo: user.staff?.contactInfo || user.contactInfo || '',
        // Patient specific fields - check both nested and flat structure
        dob: formatDateForInput(user.patient?.dob || user.dob),
        gender: user.patient?.gender || user.gender || '',
        address: user.patient?.address || user.address || '',
        medicalHistory: user.patient?.medicalHistory || user.medicalHistory || ''
      });
      setErrors({});
    }
  }, [user, show]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.role) {
      newErrors.role = 'Role is required';
    }

    if (!formData.status) {
      newErrors.status = 'Status is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      // Prepare update data based on role
      const updateData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        role: formData.role,
        status: formData.status
      };

      // Add role-specific fields
      if (formData.role === 'ADMIN' || formData.role === 'TECHNICIAN') {
        updateData.designation = formData.designation;
        updateData.contactInfo = formData.contactInfo;
      } else if (formData.role === 'PATIENT') {
        if (formData.dob) updateData.dob = formData.dob;
        if (formData.gender) updateData.gender = formData.gender;
        updateData.address = formData.address;
        updateData.medicalHistory = formData.medicalHistory;
      }

      await userAPI.updateUser(user.id, updateData);
      
      onSuccess();
      onHide();
      
    } catch (error) {
      console.error('Error updating user:', error);
      
      if (error.response?.data?.message) {
        setErrors({ submit: error.response.data.message });
      } else {
        setErrors({ submit: 'Failed to update user. Please try again.' });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      role: '',
      status: '',
      designation: '',
      contactInfo: '',
      dob: '',
      gender: '',
      address: '',
      medicalHistory: ''
    });
    setErrors({});
    onHide();
  };

  if (!show) return null;

  return (
    <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              <i className="fas fa-user-edit me-2"></i>
              Edit User
            </h5>
            <button type="button" className="btn-close" onClick={handleClose}></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {errors.submit && (
                <div className="alert alert-danger">
                  <i className="fas fa-exclamation-triangle me-2"></i>
                  {errors.submit}
                </div>
              )}

              {/* Basic Information */}
              <div className="card mb-3">
                <div className="card-header">
                  <h6 className="mb-0">Basic Information</h6>
                </div>
                <div className="card-body">
                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label htmlFor="firstName" className="form-label">
                          First Name <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          className={`form-control ${errors.firstName ? 'is-invalid' : ''}`}
                          id="firstName"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleChange}
                          placeholder="Enter first name"
                          autoComplete="given-name"
                        />
                        {errors.firstName && (
                          <div className="invalid-feedback">{errors.firstName}</div>
                        )}
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label htmlFor="lastName" className="form-label">
                          Last Name <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          className={`form-control ${errors.lastName ? 'is-invalid' : ''}`}
                          id="lastName"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleChange}
                          placeholder="Enter last name"
                          autoComplete="family-name"
                        />
                        {errors.lastName && (
                          <div className="invalid-feedback">{errors.lastName}</div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label htmlFor="email" className="form-label">
                          Email <span className="text-danger">*</span>
                        </label>
                        <input
                          type="email"
                          className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="Enter email address"
                          autoComplete="email"
                        />
                        {errors.email && (
                          <div className="invalid-feedback">{errors.email}</div>
                        )}
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label htmlFor="phoneNumber" className="form-label">Phone Number</label>
                        <input
                          type="tel"
                          className="form-control"
                          id="phoneNumber"
                          name="phoneNumber"
                          value={formData.phoneNumber}
                          onChange={handleChange}
                          placeholder="Enter phone number"
                          autoComplete="tel"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label htmlFor="role" className="form-label">
                          Role <span className="text-danger">*</span>
                        </label>
                        <select
                          className={`form-select ${errors.role ? 'is-invalid' : ''}`}
                          id="role"
                          name="role"
                          value={formData.role}
                          onChange={handleChange}
                          autoComplete="organization-title"
                        >
                          <option value="">Select Role</option>
                          <option value="ADMIN">Admin</option>
                          <option value="TECHNICIAN">Technician</option>
                          <option value="PATIENT">Patient</option>
                        </select>
                        {errors.role && (
                          <div className="invalid-feedback">{errors.role}</div>
                        )}
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label htmlFor="status" className="form-label">
                          Status <span className="text-danger">*</span>
                        </label>
                        <select
                          className={`form-select ${errors.status ? 'is-invalid' : ''}`}
                          id="status"
                          name="status"
                          value={formData.status}
                          onChange={handleChange}
                        >
                          <option value="">Select Status</option>
                          <option value="ACTIVE">Active</option>
                          <option value="INACTIVE">Inactive</option>
                        </select>
                        {errors.status && (
                          <div className="invalid-feedback">{errors.status}</div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Staff Specific Fields */}
              {(formData.role === 'ADMIN' || formData.role === 'TECHNICIAN') && (
                <div className="card mb-3">
                  <div className="card-header">
                    <h6 className="mb-0">Staff Information</h6>
                  </div>
                  <div className="card-body">
                    <div className="row">
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label htmlFor="designation" className="form-label">Designation</label>
                          <input
                            type="text"
                            className="form-control"
                            id="designation"
                            name="designation"
                            value={formData.designation}
                            onChange={handleChange}
                            placeholder="Enter designation"
                            autoComplete="organization-title"
                          />
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label htmlFor="contactInfo" className="form-label">Contact Info</label>
                          <textarea
                            className="form-control"
                            id="contactInfo"
                            name="contactInfo"
                            value={formData.contactInfo}
                            onChange={handleChange}
                            rows="2"
                            placeholder="Additional contact information"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Patient Specific Fields */}
              {formData.role === 'PATIENT' && (
                <div className="card mb-3">
                  <div className="card-header">
                    <h6 className="mb-0">Patient Information</h6>
                  </div>
                  <div className="card-body">
                    <div className="row">
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label htmlFor="dob" className="form-label">Date of Birth</label>
                          <input
                            type="date"
                            className="form-control"
                            id="dob"
                            name="dob"
                            value={formData.dob}
                            onChange={handleChange}
                            autoComplete="bday"
                          />
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="mb-3">
                          <label htmlFor="gender" className="form-label">Gender</label>
                          <select
                            className="form-select"
                            id="gender"
                            name="gender"
                            value={formData.gender}
                            onChange={handleChange}
                            autoComplete="sex"
                          >
                            <option value="">Select Gender</option>
                            <option value="MALE">Male</option>
                            <option value="FEMALE">Female</option>
                            <option value="OTHER">Other</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="mb-3">
                      <label htmlFor="address" className="form-label">Address</label>
                      <textarea
                        className="form-control"
                        id="address"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        rows="2"
                        placeholder="Enter address"
                        autoComplete="street-address"
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="medicalHistory" className="form-label">Medical History</label>
                      <textarea
                        className="form-control"
                        id="medicalHistory"
                        name="medicalHistory"
                        value={formData.medicalHistory}
                        onChange={handleChange}
                        rows="3"
                        placeholder="Enter medical history"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={handleClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Updating...
                  </>
                ) : (
                  <>
                    <i className="fas fa-save me-2"></i>
                    Update User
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

export default EditUserModal;