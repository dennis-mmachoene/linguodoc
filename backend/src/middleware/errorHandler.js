// src/middleware/errorHandler.js
import { logger } from '../utils/logger.js';

// Custom error class
export class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

// Handle Multer errors
const handleMulterError = (err) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return new AppError('File too large. Maximum size is 10MB', 400);
  }
  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return new AppError('Too many files. Please upload one file at a time', 400);
  }
  return new AppError(err.message, 400);
};

// Handle Supabase errors
const handleSupabaseError = (err) => {
  logger.error('Supabase error:', err);
  return new AppError('Database operation failed', 500, err.message);
};

// Handle Clerk errors
const handleClerkError = (err) => {
  logger.error('Clerk authentication error:', err);
  return new AppError('Authentication failed', 401, err.message);
};

// Global error handler middleware
export const errorHandler = (err, req, res, next) => {
  let error = err;

  // Log the error
  logger.error('Error occurred:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method
  });

  // Handle specific error types
  if (err.name === 'MulterError') {
    error = handleMulterError(err);
  } else if (err.message?.includes('Supabase') || err.message?.includes('supabase')) {
    error = handleSupabaseError(err);
  } else if (err.message?.includes('Clerk') || err.message?.includes('clerk')) {
    error = handleClerkError(err);
  }

  // Default error
  const statusCode = error.statusCode || 500;
  const message = error.isOperational ? error.message : 'Internal server error';

  // Send error response
  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && {
      details: error.details,
      stack: error.stack
    })
  });
};

// Async error wrapper
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// 404 handler
export const notFoundHandler = (req, res) => {
  res.status(404).json({
    error: 'Route not found',
    message: `Cannot ${req.method} ${req.url}`
  });
};

export default {
  AppError,
  errorHandler,
  asyncHandler,
  notFoundHandler
};