import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../../api/authApi';
import { useNotification } from '../../context/NotificationContext';

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    username: '',
    password: '',
    confirmPassword: '',
    dob: '',
    gender: '',
    address: '',
    acceptTerms: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [generalError, setGeneralError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({}); // { email?: string, username?: string }
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const { showSuccess, showError } = useNotification();
  const navigate = useNavigate();

  // Add the useEffect for countdown and auto-redirect
  React.useEffect(() => {
    if (registrationSuccess && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (registrationSuccess && countdown === 0) {
      navigate('/login');
    }
  }, [registrationSuccess, countdown, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    // Clear field-specific error when user edits the field
    if (name === 'email' || name === 'username') {
      setFieldErrors(prev => ({ ...prev, [name]: undefined }));
    }
    // Clear general error on any change
    if (generalError) setGeneralError('');
  };

  // Replace the existing handleSubmit with this updated version
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      showError('Passwords do not match');
      return;
    }

    if (!formData.acceptTerms) {
      showError('Please accept the terms and conditions');
      return;
    }

    setIsLoading(true);

    try {
      await authAPI.register({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        username: formData.username,
        password: formData.password,
        dob: formData.dob,
        gender: formData.gender,
        address: formData.address,
        role: 'PATIENT', // Default role for registration
      });

      setRegistrationSuccess(true);
      showSuccess('Registration successful! Redirecting to login...');
    } catch (error) {
      // Map duplicate user conflicts to a clear message from server
      if (error.response?.status === 409) {
        const srvMsg = error.response?.data?.message || '';
        // Try to set field-specific inline errors for better UX
        if (/email/i.test(srvMsg)) {
          setFieldErrors(prev => ({ ...prev, email: srvMsg }));
        } else if (/username/i.test(srvMsg)) {
          setFieldErrors(prev => ({ ...prev, username: srvMsg }));
        }
        setGeneralError(srvMsg || 'Cannot get registered: Username or email already exists.');
        showError(srvMsg || 'Cannot get registered: Username or email already exists.');
      } else {
        const errorMessage = error.response?.data?.message || 'Registration failed';
        setGeneralError(errorMessage);
        showError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(prev => !prev);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(prev => !prev);
  };

  // Add the handleLoginRedirect function
  const handleLoginRedirect = () => {
    navigate('/login');
  };

  // Add the success screen before the main return
  if (registrationSuccess) {
    return (
      <div className="register-page min-vh-100 d-flex align-items-center bg-light">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-6 col-lg-5">
              <div className="card shadow">
                <div className="card-body p-4 text-center">
                  {/* Success Icon */}
                  <div className="success-icon mb-4">
                    <i className="fas fa-check-circle" style={{ fontSize: '80px', color: '#28a745' }}></i>
                  </div>
                  
                  {/* Success Message */}
                  <h2 className="h4 mb-3 text-success">Registration Successful!</h2>
                  <p className="text-muted mb-4">
                    Welcome to LIMS, <strong>{formData.firstName} {formData.lastName}</strong>!<br />
                    Your account has been created successfully.
                  </p>
                  
                  {/* Account Details */}
                  <div className="bg-light rounded p-3 mb-4">
                    <small className="text-muted d-block mb-2">Your account details:</small>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="text-muted">Username:</span>
                      <strong>{formData.username}</strong>
                    </div>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="text-muted">Email:</span>
                      <strong>{formData.email}</strong>
                    </div>
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="text-muted">Role:</span>
                      <strong>Patient</strong>
                    </div>
                  </div>
                  
                  {/* Countdown and Redirect */}
                  <div className="mb-4">
                    <p className="text-muted mb-3">
                      You will be redirected to the login page in <strong className="text-primary">{countdown}</strong> seconds.
                    </p>
                    <div className="progress mb-3" style={{ height: '4px' }}>
                      <div 
                        className="progress-bar progress-bar-striped progress-bar-animated bg-primary" 
                        style={{ width: `${((5 - countdown) / 5) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="d-grid gap-2">
                    <button 
                      onClick={handleLoginRedirect}
                      className="btn btn-primary"
                    >
                      <i className="fas fa-sign-in-alt me-2"></i>
                      Login Now
                    </button>
                    <Link 
                      to="/" 
                      className="btn btn-outline-secondary"
                    >
                      <i className="fas fa-home me-2"></i>
                      Go to Home
                    </Link>
                  </div>
                  
                  {/* Watermark */}
                  <div className="text-center mt-4 pt-3" style={{ borderTop: '1px solid #e9ecef' }}>
                    <small className="text-muted" style={{ 
                      fontSize: '0.7rem', 
                      lineHeight: '1.2',
                      opacity: '0.6'
                    }}>
                      LABORATORY<br />
                      INFORMATION MANAGEMENT SYSTEM
                    </small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="register-page min-vh-100 d-flex align-items-center bg-light">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-6">
            <div className="card shadow">
              <div className="card-body p-4">
                {/* Header Section */}
                <div className="text-center mb-4">
                  <div className="register-icon mb-3">
                    <i className="fas fa-user-plus" style={{ fontSize: '48px', color: '#2196f3' }}></i>
                  </div>
                  <h2 className="h4 mb-2">Patient Registration</h2>
                  <p className="text-muted">Create your LIMS account</p>
                </div>

                {/* Validation Requirements Info Box */}
                <div className="alert alert-info" role="alert">
                  <div className="d-flex align-items-center mb-2">
                    <i className="fas fa-info-circle me-2"></i>
                    <strong>Validation Requirements:</strong>
                  </div>
                  <div className="row small">
                    <div className="col-md-6">
                      <p className="mb-2"><strong>Username:</strong></p>
                      <ul className="mb-2" style={{ fontSize: '0.85rem' }}>
                        <li>3-30 characters long</li>
                        <li>Only letters and numbers allowed</li>
                      </ul>
                      <p className="mb-2"><strong>Names:</strong></p>
                      <ul className="mb-2" style={{ fontSize: '0.85rem' }}>
                        <li>2-50 characters each</li>
                      </ul>
                    </div>
                    <div className="col-md-6">
                      <p className="mb-2"><strong>Password:</strong></p>
                      <ul className="mb-0" style={{ fontSize: '0.85rem' }}>
                        <li>Minimum 8 characters</li>
                        <li>At least one lowercase letter</li>
                        <li>At least one uppercase letter</li>
                        <li>At least one number</li>
                        <li>At least one special character (!@#$%^&*)</li>
                      </ul>
                    </div>
                  </div>
                  <p className="mb-0 mt-2 small">
                    <strong>Phone Number:</strong> Can include digits, spaces, dashes, parentheses, and + sign
                  </p>
                </div>

                {/* Top-level error alert */}
                {generalError && (
                  <div className="alert alert-danger d-flex align-items-center" role="alert">
                    <i className="fas fa-exclamation-triangle me-2"></i>
                    <div>{generalError}</div>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label htmlFor="firstName" className="form-label d-flex align-items-center">
                        <i className="fas fa-user me-2" style={{ color: '#2196f3', fontSize: '16px' }}></i>
                        First Name *
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="firstName"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleChange}
                        required
                        disabled={isLoading}
                        placeholder="Enter your first name"
                        style={{ borderRadius: '8px' }}
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="lastName" className="form-label d-flex align-items-center">
                        <i className="fas fa-user me-2" style={{ color: '#2196f3', fontSize: '16px' }}></i>
                        Last Name *
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        id="lastName"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleChange}
                        required
                        disabled={isLoading}
                        placeholder="Enter your last name"
                        style={{ borderRadius: '8px' }}
                      />
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label htmlFor="email" className="form-label d-flex align-items-center">
                        <i className="fas fa-envelope me-2" style={{ color: '#2196f3', fontSize: '16px' }}></i>
                        Email *
                      </label>
                      <input
                        type="email"
                        className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`}
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        disabled={isLoading}
                        placeholder="Enter your email"
                        style={{ borderRadius: '8px' }}
                      />
                      {fieldErrors.email && (
                        <div className="invalid-feedback">
                          {fieldErrors.email}
                        </div>
                      )}
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="phoneNumber" className="form-label d-flex align-items-center">
                        <i className="fas fa-phone me-2" style={{ color: '#2196f3', fontSize: '16px' }}></i>
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        className="form-control"
                        id="phoneNumber"
                        name="phoneNumber"
                        value={formData.phoneNumber}
                        onChange={handleChange}
                        required
                        disabled={isLoading}
                        placeholder="Enter your phone number"
                        style={{ borderRadius: '8px' }}
                      />
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label htmlFor="dob" className="form-label d-flex align-items-center">
                        <i className="fas fa-calendar me-2" style={{ color: '#2196f3', fontSize: '16px' }}></i>
                        Date of Birth *
                      </label>
                      <input
                        type="date"
                        className="form-control"
                        id="dob"
                        name="dob"
                        value={formData.dob}
                        onChange={handleChange}
                        required
                        disabled={isLoading}
                        style={{ borderRadius: '8px' }}
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="gender" className="form-label d-flex align-items-center">
                        <i className="fas fa-venus-mars me-2" style={{ color: '#2196f3', fontSize: '16px' }}></i>
                        Gender *
                      </label>
                      <select
                        className="form-select"
                        id="gender"
                        name="gender"
                        value={formData.gender}
                        onChange={handleChange}
                        required
                        disabled={isLoading}
                        style={{ borderRadius: '8px' }}
                      >
                        <option value="">Select Gender</option>
                        <option value="MALE">Male</option>
                        <option value="FEMALE">Female</option>
                        <option value="OTHER">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="address" className="form-label d-flex align-items-center">
                      <i className="fas fa-map-marker-alt me-2" style={{ color: '#2196f3', fontSize: '16px' }}></i>
                      Address (Optional)
                    </label>
                    <textarea
                      className="form-control"
                      id="address"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      rows="2"
                      disabled={isLoading}
                      placeholder="Enter your address (auto-generated if left empty)"
                      style={{ borderRadius: '8px' }}
                    />
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label htmlFor="username" className="form-label d-flex align-items-center">
                        <i className="fas fa-user-circle me-2" style={{ color: '#2196f3', fontSize: '16px' }}></i>
                        Username *
                      </label>
                      <input
                        type="text"
                        className={`form-control ${fieldErrors.username ? 'is-invalid' : ''}`}
                        id="username"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        required
                        disabled={isLoading}
                        placeholder="Choose a username"
                        style={{ borderRadius: '8px' }}
                      />
                      {fieldErrors.username && (
                        <div className="invalid-feedback">
                          {fieldErrors.username}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label htmlFor="password" className="form-label d-flex align-items-center">
                        <i className="fas fa-lock me-2" style={{ color: '#2196f3', fontSize: '16px' }}></i>
                        Password *
                      </label>
                      <div className="input-group">
                        <input
                          type={showPassword ? "text" : "password"}
                          className="form-control"
                          id="password"
                          name="password"
                          value={formData.password}
                          onChange={handleChange}
                          required
                          disabled={isLoading}
                          placeholder="Enter your password"
                          style={{ borderRadius: '8px 0 0 8px' }}
                        />
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={togglePasswordVisibility}
                          disabled={isLoading}
                          title={showPassword ? "Hide password" : "Show password"}
                          style={{ borderRadius: '0 8px 8px 0' }}
                        >
                          <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                        </button>
                      </div>
                    </div>
                    <div className="col-md-6 mb-3">
                      <label htmlFor="confirmPassword" className="form-label d-flex align-items-center">
                        <i className="fas fa-lock me-2" style={{ color: '#2196f3', fontSize: '16px' }}></i>
                        Confirm Password *
                      </label>
                      <div className="input-group">
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          className="form-control"
                          id="confirmPassword"
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          required
                          disabled={isLoading}
                          placeholder="Confirm your password"
                          style={{ borderRadius: '8px 0 0 8px' }}
                        />
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={toggleConfirmPasswordVisibility}
                          disabled={isLoading}
                          title={showConfirmPassword ? "Hide password" : "Show password"}
                          style={{ borderRadius: '0 8px 8px 0' }}
                        >
                          <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="mb-3 form-check">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id="acceptTerms"
                      name="acceptTerms"
                      checked={formData.acceptTerms}
                      onChange={handleChange}
                      required
                      disabled={isLoading}
                    />
                    <label className="form-check-label" htmlFor="acceptTerms">
                      I accept the <Link to="/terms" className="text-primary text-decoration-none">Terms and Conditions</Link>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary w-100 mb-3"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Creating Account...
                      </>
                    ) : (
                      'Create Account'
                    )}
                  </button>
                </form>

                <div className="text-center">
                  <small className="text-muted">
                    Already have an account? <Link to="/login" className="text-primary text-decoration-none">Sign in here</Link>
                  </small>
                </div>

                {/* Watermark */}
                <div className="text-center mt-4 pt-3" style={{ borderTop: '1px solid #e9ecef' }}>
                  <small className="text-muted" style={{ 
                    fontSize: '0.7rem', 
                    lineHeight: '1.2',
                    opacity: '0.6'
                  }}>
                    LABORATORY<br />
                    INFORMATION MANAGEMENT SYSTEM
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;