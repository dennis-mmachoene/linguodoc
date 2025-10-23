// src/services/translationService.js
import { translateClient, getLanguageCode } from '../config/google-ai.js';
import { logger } from '../utils/logger.js';
import { AppError } from '../middleware/errorHandler.js';

/**
 * Translate text using Google Cloud Translation API
 * @param {string} text - Text to translate
 * @param {string} targetLang - Target language code
 * @param {string} sourceLang - Source language code (optional)
 * @returns {Promise<Object>} Translation result
 */
export async function translateText(text, targetLang, sourceLang = null) {
  try {
    if (!text || text.trim().length === 0) {
      return { translatedText: '', detectedSourceLanguage: sourceLang };
    }

    const targetCode = getLanguageCode(targetLang);
    
    logger.info(`Translating text to ${targetCode}...`);

    const options = {
      to: targetCode
    };

    if (sourceLang) {
      options.from = getLanguageCode(sourceLang);
    }

    const [translation] = await translateClient.translate(text, options);
    
    logger.info('Translation completed successfully');

    return {
      translatedText: translation,
      detectedSourceLanguage: sourceLang || 'auto',
      targetLanguage: targetCode
    };
  } catch (error) {
    logger.error('Translation error:', error);
    throw new AppError('Translation failed', 500, error.message);
  }
}

/**
 * Translate multiple text segments in batch
 * @param {Array<string>} textSegments - Array of text segments
 * @param {string} targetLang - Target language code
 * @param {string} sourceLang - Source language code (optional)
 * @returns {Promise<Array>} Array of translated segments
 */
export async function batchTranslate(textSegments, targetLang, sourceLang = null) {
  try {
    const targetCode = getLanguageCode(targetLang);
    
    logger.info(`Batch translating ${textSegments.length} segments to ${targetCode}...`);

    // Filter out empty segments
    const nonEmptySegments = textSegments.filter(text => text && text.trim().length > 0);
    
    if (nonEmptySegments.length === 0) {
      return textSegments.map(() => '');
    }

    const options = {
      to: targetCode
    };

    if (sourceLang) {
      options.from = getLanguageCode(sourceLang);
    }

    // Use batch translation for efficiency
    const [translations] = await translateClient.translate(nonEmptySegments, options);
    
    // Ensure translations is an array
    const translatedArray = Array.isArray(translations) ? translations : [translations];
    
    logger.info('Batch translation completed successfully');

    // Map back to original array, preserving empty strings
    let translationIndex = 0;
    return textSegments.map(text => {
      if (!text || text.trim().length === 0) {
        return '';
      }
      return translatedArray[translationIndex++] || text;
    });
  } catch (error) {
    logger.error('Batch translation error:', error);
    throw new AppError('Batch translation failed', 500, error.message);
  }
}

/**
 * Detect the language of given text
 * @param {string} text - Text to analyze
 * @returns {Promise<Object>} Detected language info
 */
export async function detectLanguage(text) {
  try {
    if (!text || text.trim().length === 0) {
      return { language: 'unknown', confidence: 0 };
    }

    logger.info('Detecting language...');

    const [detection] = await translateClient.detect(text);
    
    logger.info(`Language detected: ${detection.language}`);

    return {
      language: detection.language,
      confidence: detection.confidence || 1
    };
  } catch (error) {
    logger.error('Language detection error:', error);
    throw new AppError('Language detection failed', 500, error.message);
  }
}

/**
 * Translate document preserving structure
 * @param {Object} extractedContent - Document content from extraction service
 * @param {string} targetLang - Target language
 * @param {string} sourceLang - Source language (optional)
 * @returns {Promise<Object>} Translated document structure
 */
export async function translateDocument(extractedContent, targetLang, sourceLang = null) {
  try {
    logger.info(`Translating ${extractedContent.type} document to ${targetLang}...`);

    if (extractedContent.type === 'pdf') {
      return await translatePdfDocument(extractedContent, targetLang, sourceLang);
    } else if (extractedContent.type === 'docx') {
      return await translateDocxDocument(extractedContent, targetLang, sourceLang);
    } else {
      throw new AppError('Unsupported document type for translation', 400);
    }
  } catch (error) {
    logger.error('Document translation error:', error);
    throw error;
  }
}

/**
 * Translate PDF document structure
 */
async function translatePdfDocument(content, targetLang, sourceLang) {
  const translatedPages = [];

  for (const page of content.pages) {
    // Extract paragraph texts
    const paragraphTexts = page.paragraphs.map(p => p.text);
    
    // Batch translate all paragraphs in the page
    const translatedParagraphs = await batchTranslate(paragraphTexts, targetLang, sourceLang);
    
    // Reconstruct page with translated content
    const translatedPageParagraphs = page.paragraphs.map((p, index) => ({
      ...p,
      text: translatedParagraphs[index]
    }));

    translatedPages.push({
      pageNumber: page.pageNumber,
      paragraphs: translatedPageParagraphs,
      fullText: translatedParagraphs.join('\n\n')
    });
  }

  return {
    type: 'pdf',
    pages: translatedPages,
    fullText: translatedPages.map(p => p.fullText).join('\n\n'),
    targetLanguage: targetLang
  };
}

/**
 * Translate DOCX document structure
 */
async function translateDocxDocument(content, targetLang, sourceLang) {
  // Extract texts from paragraphs
  const paragraphTexts = content.paragraphs.map(p => p.text);
  
  // Batch translate
  const translatedTexts = await batchTranslate(paragraphTexts, targetLang, sourceLang);
  
  // Reconstruct paragraphs with translations
  const translatedParagraphs = content.paragraphs.map((p, index) => ({
    ...p,
    text: translatedTexts[index]
  }));

  return {
    type: 'docx',
    paragraphs: translatedParagraphs,
    fullText: translatedTexts.join('\n\n'),
    targetLanguage: targetLang
  };
}

export default {
  translateText,
  batchTranslate,
  detectLanguage,
  translateDocument
};