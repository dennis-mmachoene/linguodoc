// src/routes/upload.js
import express from 'express';
import { authenticateUser } from '../middleware/auth.js';
import { upload, validateFileUpload } from '../middleware/validation.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { supabase, STORAGE_BUCKETS } from '../config/supabase.js';
import { extractDocumentContent } from '../services/extractionService.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

/**
 * POST /api/upload
 * Upload and extract document
 */
router.post(
  '/',
  authenticateUser,
  upload.single('file'),
  validateFileUpload,
  asyncHandler(async (req, res) => {
    const { file, user } = req;
    const userId = user.id;

    logger.info(`User ${userId} uploading file: ${file.originalname}`);

    try {
      // Generate unique file path
      const filePath = `${userId}/${Date.now()}-${file.sanitizedName}`;

      // Upload original file to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKETS.ORIGINAL_DOCUMENTS)
        .upload(filePath, file.buffer, {
          contentType: file.mimetype,
          upsert: false
        });

      if (uploadError) {
        logger.error('Supabase upload error:', uploadError);
        return res.status(500).json({
          error: 'Upload failed',
          message: 'Could not upload file to storage'
        });
      }

      // Get public URL for the uploaded file
      const { data: urlData } = supabase.storage
        .from(STORAGE_BUCKETS.ORIGINAL_DOCUMENTS)
        .getPublicUrl(filePath);

      // Extract document content
      const extractedContent = await extractDocumentContent(
        file.buffer,
        file.mimetype
      );

      logger.info('File uploaded and extracted successfully');

      // Return upload result with extraction preview
      res.status(200).json({
        success: true,
        file: {
          id: filePath,
          originalName: file.originalname,
          size: file.size,
          mimeType: file.mimetype,
          url: urlData.publicUrl,
          uploadedAt: new Date().toISOString()
        },
        extraction: {
          type: extractedContent.type,
          pageCount: extractedContent.numPages || extractedContent.paragraphs?.length || 0,
          preview: extractedContent.fullText.substring(0, 500) + '...',
          wordCount: extractedContent.fullText.split(/\s+/).length
        }
      });
    } catch (error) {
      logger.error('Upload processing error:', error);
      return res.status(500).json({
        error: 'Upload processing failed',
        message: error.message
      });
    }
  })
);

/**
 * POST /api/extract
 * Extract text from previously uploaded document
 */
router.post(
  '/extract',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const { fileId } = req.body;
    const userId = req.user.id;

    if (!fileId) {
      return res.status(400).json({
        error: 'Missing file ID',
        message: 'Please provide a file ID to extract'
      });
    }

    logger.info(`Extracting content from file: ${fileId}`);

    try {
      // Download file from Supabase Storage
      const { data: fileData, error: downloadError } = await supabase.storage
        .from(STORAGE_BUCKETS.ORIGINAL_DOCUMENTS)
        .download(fileId);

      if (downloadError || !fileData) {
        return res.status(404).json({
          error: 'File not found',
          message: 'Could not retrieve file from storage'
        });
      }

      // Convert blob to buffer
      const buffer = Buffer.from(await fileData.arrayBuffer());

      // Determine MIME type from file extension
      const mimeType = fileId.endsWith('.pdf')
        ? 'application/pdf'
        : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

      // Extract content
      const extractedContent = await extractDocumentContent(buffer, mimeType);

      logger.info('Content extraction completed');

      res.status(200).json({
        success: true,
        fileId,
        extraction: extractedContent
      });
    } catch (error) {
      logger.error('Extraction error:', error);
      return res.status(500).json({
        error: 'Extraction failed',
        message: error.message
      });
    }
  })
);

export default router;