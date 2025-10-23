// src/routes/history.js
import express from 'express';
import { authenticateUser } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { supabase, STORAGE_BUCKETS, TABLES } from '../config/supabase.js';
import { logger } from '../utils/logger.js';

const router = express.Router();

/**
 * GET /api/history
 * Get user's translation history with pagination
 */
router.get(
  '/',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const { page = 1, limit = 10, sortBy = 'created_at', order = 'desc' } = req.query;

    logger.info(`Fetching translation history for user ${userId}`);

    try {
      const offset = (parseInt(page) - 1) * parseInt(limit);

      // Get translations with pagination
      const { data: translations, error, count } = await supabase
        .from(TABLES.TRANSLATIONS)
        .select('*', { count: 'exact' })
        .eq('user_id', userId)
        .order(sortBy, { ascending: order === 'asc' })
        .range(offset, offset + parseInt(limit) - 1);

      if (error) {
        logger.error('Error fetching history:', error);
        return res.status(500).json({
          error: 'Fetch failed',
          message: 'Could not retrieve translation history'
        });
      }

      res.status(200).json({
        success: true,
        translations,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          totalPages: Math.ceil(count / parseInt(limit))
        }
      });
    } catch (error) {
      logger.error('History fetch error:', error);
      return res.status(500).json({
        error: 'Fetch failed',
        message: error.message
      });
    }
  })
);

/**
 * GET /api/history/stats
 * Get user's translation statistics
 */
router.get(
  '/stats',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const userId = req.user.id;

    logger.info(`Fetching statistics for user ${userId}`);

    try {
      // Get total count
      const { count: totalTranslations } = await supabase
        .from(TABLES.TRANSLATIONS)
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);

      // Get language breakdown
      const { data: languageStats } = await supabase
        .from(TABLES.TRANSLATIONS)
        .select('target_language')
        .eq('user_id', userId);

      const languageCounts = {};
      languageStats?.forEach(record => {
        languageCounts[record.target_language] = 
          (languageCounts[record.target_language] || 0) + 1;
      });

      // Get recent translations (last 7 days)
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const { count: recentCount } = await supabase
        .from(TABLES.TRANSLATIONS)
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .gte('created_at', sevenDaysAgo.toISOString());

      res.status(200).json({
        success: true,
        stats: {
          totalTranslations: totalTranslations || 0,
          recentTranslations: recentCount || 0,
          languageBreakdown: languageCounts,
          mostUsedLanguage: Object.entries(languageCounts)
            .sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A'
        }
      });
    } catch (error) {
      logger.error('Statistics fetch error:', error);
      return res.status(500).json({
        error: 'Fetch failed',
        message: error.message
      });
    }
  })
);

/**
 * DELETE /api/history/:id
 * Delete a translation record
 */
router.delete(
  '/:id',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;

    logger.info(`Deleting translation ${id}`);

    try {
      // Get translation record first
      const { data: translation, error: fetchError } = await supabase
        .from(TABLES.TRANSLATIONS)
        .select('*')
        .eq('id', id)
        .eq('user_id', userId)
        .single();

      if (fetchError || !translation) {
        return res.status(404).json({
          error: 'Translation not found',
          message: 'Could not find translation to delete'
        });
      }

      // Delete translated file from storage
      if (translation.translated_file_path) {
        const { error: storageError } = await supabase.storage
          .from(STORAGE_BUCKETS.TRANSLATED_DOCUMENTS)
          .remove([translation.translated_file_path]);

        if (storageError) {
          logger.warn('Could not delete file from storage:', storageError);
        }
      }

      // Delete record from database
      const { error: deleteError } = await supabase
        .from(TABLES.TRANSLATIONS)
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

      if (deleteError) {
        return res.status(500).json({
          error: 'Delete failed',
          message: 'Could not delete translation record'
        });
      }

      logger.info('Translation deleted successfully');

      res.status(200).json({
        success: true,
        message: 'Translation deleted successfully'
      });
    } catch (error) {
      logger.error('Delete error:', error);
      return res.status(500).json({
        error: 'Delete failed',
        message: error.message
      });
    }
  })
);

/**
 * GET /api/download/:id
 * Download translated document
 */
router.get(
  '/download/:id',
  authenticateUser,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;

    logger.info(`Downloading translation ${id}`);

    try {
      // Get translation record
      const { data: translation, error: fetchError } = await supabase
        .from(TABLES.TRANSLATIONS)
        .select('*')
        .eq('id', id)
        .eq('user_id', userId)
        .single();

      if (fetchError || !translation) {
        return res.status(404).json({
          error: 'Translation not found',
          message: 'Could not find translation'
        });
      }

      // Download file from storage
      const { data: fileData, error: downloadError } = await supabase.storage
        .from(STORAGE_BUCKETS.TRANSLATED_DOCUMENTS)
        .download(translation.translated_file_path);

      if (downloadError || !fileData) {
        return res.status(404).json({
          error: 'File not found',
          message: 'Could not retrieve translated file'
        });
      }

      // Convert to buffer
      const buffer = Buffer.from(await fileData.arrayBuffer());

      // Set headers for download
      const fileName = translation.file_name.replace(/\.[^/.]+$/, '') + 
                      `-translated.${translation.output_format === 'application/pdf' ? 'pdf' : 'docx'}`;

      res.setHeader('Content-Type', translation.output_format);
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      res.setHeader('Content-Length', buffer.length);

      logger.info('File download initiated');

      res.send(buffer);
    } catch (error) {
      logger.error('Download error:', error);
      return res.status(500).json({
        error: 'Download failed',
        message: error.message
      });
    }
  })
);

export default router;