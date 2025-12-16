const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error with timestamp and request info
  console.error(`❌ Error [${new Date().toISOString()}]:`, {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  // Prisma specific errors
  if (err.code && err.code.startsWith('P')) {
    switch (err.code) {
      case 'P2002':
        // Unique constraint violation
        const field = err.meta?.target?.[0] || 'field';
        error = {
          message: `${field} already exists`,
          statusCode: 409
        };
        break;

      case 'P2014':
        // Invalid ID provided
        error = {
          message: 'Invalid ID provided',
          statusCode: 400
        };
        break;

      case 'P2003':
        // Foreign key constraint violation
        error = {
          message: 'Related record not found',
          statusCode: 400
        };
        break;

      case 'P2025':
        // Record not found
        error = {
          message: 'Record not found',
          statusCode: 404
        };
        break;

      case 'P2021':
        // Table does not exist
        error = {
          message: 'Database configuration error',
          statusCode: 500
        };
        break;

      default:
        error = {
          message: 'Database operation failed',
          statusCode: 500
        };
    }
  }

  // Validation errors (from validation libraries)
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = {
      message: `Validation Error: ${message}`,
      statusCode: 400
    };
  }

  // JWT specific errors
  if (err.name === 'JsonWebTokenError') {
    error = {
      message: 'Invalid authentication token',
      statusCode: 401
    };
  }

  if (err.name === 'TokenExpiredError') {
    error = {
      message: 'Authentication token has expired',
      statusCode: 401
    };
  }

  // MongoDB/Mongoose errors (if using)
  if (err.name === 'CastError') {
    error = {
      message: 'Invalid resource ID format',
      statusCode: 400
    };
  }

  // Multer errors (file upload)
  if (err.code === 'LIMIT_FILE_SIZE') {
    error = {
      message: 'File size too large',
      statusCode: 413
    };
  }

  if (err.code === 'LIMIT_FILE_COUNT') {
    error = {
      message: 'Too many files',
      statusCode: 413
    };
  }

  // Rate limiting errors
  if (err.statusCode === 429) {
    error = {
      message: 'Too many requests, please try again later',
      statusCode: 429
    };
  }

  // Default error response structure
  const response = {
    success: false,
    error: error.message || 'Internal Server Error',
    timestamp: new Date().toISOString()
  };

  // Add additional info for development
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
    response.details = err;
  }

  // Add request ID if available (useful for tracking)
  if (req.requestId) {
    response.requestId = req.requestId;
  }

  res.status(error.statusCode || 500).json(response);
};

// Async error handler wrapper
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Custom error class
class CustomError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// 404 Not Found middleware
const notFound = (req, res, next) => {
  const error = new CustomError(`Route not found - ${req.originalUrl}`, 404);
  next(error);
};

module.exports = {
  errorHandler,
  asyncHandler,
  CustomError,
  notFound
};