import React from 'react';

const NotFound = () => {
  return (
    <div className="not-found-page min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div className="text-center">
        <div className="mb-4">
          <i className="fas fa-exclamation-triangle fa-5x text-warning"></i>
        </div>
        <h1 className="display-1 fw-bold text-primary">404</h1>
        <h2 className="mb-3">Page Not Found</h2>
        <p className="mb-4 text-muted">
          The page you are looking for doesn't exist or has been moved.
        </p>
        <div className="d-flex gap-2 justify-content-center">
          <button 
            className="btn btn-primary"
            onClick={() => window.history.back()}
          >
            <i className="fas fa-arrow-left me-2"></i>
            Go Back
          </button>
          <a href="/" className="btn btn-outline-primary">
            <i className="fas fa-home me-2"></i>
            Home
          </a>
        </div>
      </div>
    </div>
  );
};

export default NotFound;