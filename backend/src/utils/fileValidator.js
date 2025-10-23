// src/utils/fileValidator.js
import path from 'path';
import { logger } from './logger.js';

const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE) || 10485760; // 10MB

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

const ALLOWED_EXTENSIONS = ['.pdf', '.docx'];

/**
 * Validate file type, size, and security
 * @param {Object} file - Multer file object
 * @returns {Array} Array of error messages (empty if valid)
 */
export const validateFile = (file) => {
  const errors = [];

  if (!file) {
    errors.push('No file provided');
    return errors;
  }

  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    errors.push(`File size exceeds maximum allowed size of ${formatBytes(MAX_FILE_SIZE)}`);
    logger.warn(`File rejected: size ${file.size} exceeds limit`);
  }

  // Check MIME type
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    errors.push(`Invalid file type: ${file.mimetype}. Only PDF and DOCX files are allowed`);
    logger.warn(`File rejected: invalid MIME type ${file.mimetype}`);
  }

  // Check file extension
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    errors.push(`Invalid file extension: ${ext}. Only .pdf and .docx files are allowed`);
    logger.warn(`File rejected: invalid extension ${ext}`);
  }

  // Security: Check for path traversal attempts
  if (file.originalname.includes('..') || file.originalname.includes('/') || file.originalname.includes('\\')) {
    errors.push('Invalid file name: contains illegal characters');
    logger.warn(`Security: Path traversal attempt detected in filename: ${file.originalname}`);
  }

  // Security: Check for null bytes
  if (file.originalname.includes('\0')) {
    errors.push('Invalid file name: contains null bytes');
    logger.warn(`Security: Null byte detected in filename`);
  }

  return errors;
};

/**
 * Sanitize filename to prevent security issues
 * @param {string} filename - Original filename
 * @returns {string} Sanitized filename
 */
export const sanitizeFilename = (filename) => {
  // Remove path separators and special characters
  let sanitized = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
  
  // Limit length
  const ext = path.extname(sanitized);
  const basename = path.basename(sanitized, ext);
  
  if (basename.length > 100) {
    sanitized = basename.substring(0, 100) + ext;
  }

  return sanitized;
};

/**
 * Check if file is a valid PDF by checking magic bytes
 * @param {Buffer} buffer - File buffer
 * @returns {boolean} True if valid PDF
 */
export const isPDF = (buffer) => {
  if (!buffer || buffer.length < 5) return false;
  
  // PDF files start with %PDF-
  const header = buffer.toString('utf8', 0, 5);
  return header === '%PDF-';
};

/**
 * Check if file is a valid DOCX by checking magic bytes
 * @param {Buffer} buffer - File buffer
 * @returns {boolean} True if valid DOCX
 */
export const isDOCX = (buffer) => {
  if (!buffer || buffer.length < 4) return false;
  
  // DOCX files are ZIP archives, start with PK (0x50 0x4B)
  return buffer[0] === 0x50 && buffer[1] === 0x4B;
};

/**
 * Validate file content matches declared type
 * @param {Object} file - Multer file object with buffer
 * @returns {Object} Validation result
 */
export const validateFileContent = (file) => {
  const result = {
    valid: true,
    errors: []
  };

  if (!file.buffer) {
    result.valid = false;
    result.errors.push('File buffer not available');
    return result;
  }

  // Check if content matches declared type
  if (file.mimetype === 'application/pdf') {
    if (!isPDF(file.buffer)) {
      result.valid = false;
      result.errors.push('File content does not match PDF format');
      logger.warn('File type mismatch: declared as PDF but content is not');
    }
  } else if (file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    if (!isDOCX(file.buffer)) {
      result.valid = false;
      result.errors.push('File content does not match DOCX format');
      logger.warn('File type mismatch: declared as DOCX but content is not');
    }
  }

  return result;
};

/**
 * Format bytes to human readable string
 * @param {number} bytes - Bytes to format
 * @returns {string} Formatted string
 */
const formatBytes = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

export default {
  validateFile,
  sanitizeFilename,
  isPDF,
  isDOCX,
  validateFileContent
};