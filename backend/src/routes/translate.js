// src/routes/translate.js
import express from 'express';
import { authenticateUser } from '../middleware/auth.js';
import { validateTranslationRequest } from '../middleware/validation.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { supabase, STORAGE_BUCKETS, TABLES } from '../config/supabase.js';
import { extractDocumentContent } from '../services/extractionService.js';
import { translateDocument } from '../services/translationService.js';
import { enhanceDocumentTranslation } from '../services/geminiService.js';
import { generateDocument } from '../services/documentService.js';
import { logger } from '../utils/logger.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

/**
 * POST /api/translate
 * Translate uploaded document
 */
router.post(
  '/',
  authenticateUser,
  validateTranslationRequest,
  asyncHandler(async (req, res) => {
    const { fileId, targetLanguage, sourceLang, enhanceWithAI = true, outputFormat } = req.body;
    const userId = req.user.id;

    logger.info(`Starting translation for file ${fileId} to ${targetLanguage}`);

    try {
      // Step 1: Download original file
      const { data: fileData, error: downloadError } = await supabase.storage
        .from(STORAGE_BUCKETS.ORIGINAL_DOCUMENTS)
        .download(fileId);

      if (downloadError || !fileData) {
        return res.status(404).json({
          error: 'File not found',
          message: 'Original file not found in storage'
        });
      }

      // Convert to buffer
      const buffer = Buffer.from(await fileData.arrayBuffer());

      // Determine MIME type
      const mimeType = fileId.endsWith('.pdf')
        ? 'application/pdf'
        : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

      // Step 2: Extract content
      logger.info('Extracting document content...');
      const extractedContent = await extractDocumentContent(buffer, mimeType);

      // Step 3: Translate document
      logger.info('Translating document...');
      let translatedContent = await translateDocument(
        extractedContent,
        targetLanguage,
        sourceLang
      );

      // Step 4: Enhance with Gemini AI (if requested)
      if (enhanceWithAI) {
        logger.info('Enhancing translation with Gemini AI...');
        translatedContent = await enhanceDocumentTranslation(
          translatedContent,
          extractedContent
        );
      }

      // Step 5: Generate translated document
      const originalFileName = fileId.split('/').pop();
      const format = outputFormat || mimeType;
      
      logger.info(`Generating translated document in ${format} format...`);
      const translatedBuffer = await generateDocument(
        translatedContent,
        format,
        originalFileName
      );

      // Step 6: Upload translated document to storage
      const translatedFileName = `translated-${uuidv4()}-${originalFileName}`;
      const translatedFilePath = `${userId}/${translatedFileName}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKETS.TRANSLATED_DOCUMENTS)
        .upload(translatedFilePath, translatedBuffer, {
          contentType: format,
          upsert: false
        });

      if (uploadError) {
        logger.error('Error uploading translated file:', uploadError);
        return res.status(500).json({
          error: 'Upload failed',
          message: 'Could not save translated document'
        });
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from(STORAGE_BUCKETS.TRANSLATED_DOCUMENTS)
        .getPublicUrl(translatedFilePath);

      // Step 7: Save translation record to database
      const translationRecord = {
        id: uuidv4(),
        user_id: userId,
        file_name: originalFileName,
        original_file_path: fileId,
        target_language: targetLanguage,
        source_language: sourceLang || 'auto',
        translated_url: urlData.publicUrl,
        translated_file_path: translatedFilePath,
        enhanced_with_ai: enhanceWithAI,
        output_format: format,
        created_at: new Date().toISOString()
      };

      const { data: dbRecord, error: dbError } = await supabase
        .from(TABLES.TRANSLATIONS)
        .insert(translationRecord)
        .select()
        .single();

      if (dbError) {
        logger.error('Error saving translation record:', dbError);
        // Continue anyway - file is already translated and uploaded
      }

      logger.info('Translation completed successfully');

      // Return success response
      res.status(200).json({
        success: true,
        translation: {
          id: translationRecord.id,
          originalFile: originalFileName,
          targetLanguage,
          translatedUrl: urlData.publicUrl,
          translatedFilePath,
          enhancedWithAI: enhanceWithAI,
          outputFormat: format,
          createdAt: translationRecord.created_at,
          preview: translatedContent.fullText?.substring(0, 500) + '...'
        }
      });
    } catch (error) {
      logger.error('Translation error:', error);
      return res.status(500).json({
        error: 'Translation failed',
        message: error.message
      });
    }
  })
);

/**
 * GET /api/translate/:id
 * Get translation details by ID
 */
router.get(
  '/:id',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;

    logger.info(`Fetching translation ${id}`);

    try {
      const { data: translation, error } = await supabase
        .from(TABLES.TRANSLATIONS)
        .select('*')
        .eq('id', id)
        .eq('user_id', userId)
        .single();

      if (error || !translation) {
        return res.status(404).json({
          error: 'Translation not found',
          message: 'Could not find translation record'
        });
      }

      res.status(200).json({
        success: true,
        translation
      });
    } catch (error) {
      logger.error('Error fetching translation:', error);
      return res.status(500).json({
        error: 'Fetch failed',
        message: error.message
      });
    }
  })
);

export default router;