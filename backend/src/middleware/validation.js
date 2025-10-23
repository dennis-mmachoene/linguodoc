// src/middleware/validation.js
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE) || 10485760; // 10MB

// Allowed file types
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

const ALLOWED_EXTENSIONS = ['.pdf', '.docx'];

// Configure multer for memory storage
const storage = multer.memoryStorage();

// File filter function
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const mimeType = file.mimetype;

  // Check file extension
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return cb(new Error(`Invalid file extension. Allowed: ${ALLOWED_EXTENSIONS.join(', ')}`), false);
  }

  // Check MIME type
  if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
    return cb(new Error(`Invalid file type. Allowed: PDF, DOCX`), false);
  }

  cb(null, true);
};

// Create multer upload middleware
export const upload = multer({
  storage: storage,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1
  },
  fileFilter: fileFilter
});

// Validation middleware for file upload
export const validateFileUpload = (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({
      error: 'No file uploaded',
      message: 'Please upload a PDF or DOCX file'
    });
  }

  // Additional security checks
  const ext = path.extname(req.file.originalname).toLowerCase();
  
  // Sanitize filename
  const sanitizedFilename = `${uuidv4()}${ext}`;
  req.file.sanitizedName = sanitizedFilename;

  next();
};

// Validation middleware for translation request
export const validateTranslationRequest = (req, res, next) => {
  const { targetLanguage, fileId } = req.body;

  if (!targetLanguage) {
    return res.status(400).json({
      error: 'Missing target language',
      message: 'Please specify a target language for translation'
    });
  }

  if (!fileId) {
    return res.status(400).json({
      error: 'Missing file ID',
      message: 'Please specify the file to translate'
    });
  }

  next();
};

// Validation for extraction request
export const validateExtractionRequest = (req, res, next) => {
  const { fileId } = req.body;

  if (!fileId) {
    return res.status(400).json({
      error: 'Missing file ID',
      message: 'Please specify the file to extract text from'
    });
  }

  next();
};

export default {
  upload,
  validateFileUpload,
  validateTranslationRequest,
  validateExtractionRequest
};