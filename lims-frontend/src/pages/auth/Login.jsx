import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { USER_ROLES, APP_CONFIG } from '../../config';

const Login = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const { login, isAuthenticated, error, clearError, user } = useAuth();
  const navigate = useNavigate();

  // Memoize the redirect function to prevent it from changing on every render
  const getRedirectPath = useCallback((userRole) => {
    if (!Object.values(USER_ROLES).includes(userRole)) {
      console.warn(`Invalid user role: ${userRole}`);
      return '/dashboard';
    }
    return APP_CONFIG.DEFAULT_ROLE_REDIRECT[userRole] || '/dashboard';
  }, []);

  // Clear errors when component mounts - only run once, don't include clearError in deps
  useEffect(() => {
    if (clearError) {
      clearError();
    }
  }, []); // Empty dependency array - only run on mount

  // Handle redirect after authentication - prevent infinite loop
  useEffect(() => {
    if (isAuthenticated && user?.role) {
      const redirectPath = getRedirectPath(user.role);
      console.log('Redirecting to:', redirectPath);
      
      // Use React Router's navigate instead of window.location.replace
      navigate(redirectPath, { replace: true });
    }
  }, [isAuthenticated, user?.role, navigate, getRedirectPath]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing - call directly, don't use in useEffect
    if (error && clearError) {
      clearError();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      console.log('Attempting login...');
      
      const result = await login(formData);
      console.log('Login result:', result);
      
      if (result && result.success) {
        console.log('Login successful');
        // Don't manually set isSubmitting to false here
        // Let the useEffect handle the redirect
      } else {
        console.error('Login failed');
        setIsSubmitting(false);
      }
    } catch (err) {
      console.error('Login error:', err);
      setIsSubmitting(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(prev => !prev);
  };

  // Show loading if submitting or if authenticated (about to redirect)
  if (isSubmitting || (isAuthenticated && user)) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-muted">
            {isSubmitting ? 'Signing in...' : 'Redirecting...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-vh-100 d-flex align-items-center justify-content-center"
      style={{
        backgroundImage: 'url(/lab-bg.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundColor: '#f8f9fa' // Fallback color
      }}
    >
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-4">
            <div className="card login-card shadow-lg">
              <div className="card-body">
                {/* Header Section */}
                <div className="text-center mb-4">
                  <div className="login-icon mb-3">
                    <i className="fas fa-flask" style={{ fontSize: '48px', color: '#2196f3' }}></i>
                  </div>
                  <h1 className="h4 mb-2">LIMS</h1>
                  <p className="text-muted">Sign in to your LIMS account</p>
                </div>

                {/* Error Alert */}
                {error && (
                  <div className="alert alert-danger d-flex align-items-center" role="alert">
                    <i className="fas fa-exclamation-triangle me-2"></i>
                    <div>{error}</div>
                  </div>
                )}

                {/* Login Form */}
                <form onSubmit={handleSubmit}>
                  {/* Username Field */}
                  <div className="mb-3">
                    <label htmlFor="username" className="form-label d-flex align-items-center">
                      <i className="fas fa-user me-2" style={{ color: '#2196f3', fontSize: '16px' }}></i>
                      Username
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      id="username"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      required
                      disabled={isSubmitting}
                      autoComplete="username"
                      placeholder="Enter your username"
                      style={{ borderRadius: '8px' }}
                    />
                  </div>

                  {/* Password Field */}
                  <div className="mb-3">
                    <label htmlFor="password" className="form-label d-flex align-items-center">
                      <i className="fas fa-lock me-2" style={{ color: '#2196f3', fontSize: '16px' }}></i>
                      Password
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
                        disabled={isSubmitting}
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        style={{ borderRadius: '8px 0 0 8px' }}
                      />
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={togglePasswordVisibility}
                        disabled={isSubmitting}
                        title={showPassword ? "Hide password" : "Show password"}
                        style={{ borderRadius: '0 8px 8px 0' }}
                      >
                        <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </button>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="btn btn-primary w-100 mb-3"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Signing in...
                      </>
                    ) : (
                      'Sign In'
                    )}
                  </button>
                </form>

                <hr className="my-4" />

                {/* Role Information */}
                <div className="text-center mb-3">
                  <small className="text-muted d-block mb-2">Supported roles:</small>
                  <div className="d-flex flex-wrap justify-content-center gap-2">
                    {Object.values(USER_ROLES).map((role) => (
                      <span key={role} className="badge bg-light text-dark">
                        {role}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Register Link */}
                <div className="text-center">
                  <small className="text-muted">
                    Don't have an account?{' '}
                    <Link to="/register" className="text-primary text-decoration-none">
                      Register here
                    </Link>
                  </small>
                </div>

                {/* Watermark */}
                <div className="text-center mt-4 pt-3" style={{ borderTop: '1px solid #e9ecef' }}>
                  <small className="text-muted" style={{ 
                    fontSize: '0.7rem', 
                    lineHeight: '1.2',
                    opacity: '0.6'
                  }}>
                    LABORATOR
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

export default Login;