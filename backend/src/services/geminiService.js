// src/services/geminiService.js
import { geminiModel } from '../config/google-ai.js';
import { logger } from '../utils/logger.js';
import { AppError } from '../middleware/errorHandler.js';

/**
 * Enhance translation using Gemini AI for contextual refinement
 * @param {string} originalText - Original text
 * @param {string} translatedText - Machine-translated text
 * @param {string} targetLang - Target language
 * @param {string} context - Additional context (optional)
 * @returns {Promise<string>} Enhanced translation
 */
export async function enhanceTranslation(originalText, translatedText, targetLang, context = '') {
  try {
    logger.info(`Enhancing translation with Gemini AI for ${targetLang}...`);

    const prompt = `You are an expert translator specializing in contextual and culturally appropriate translations.

Original Text (source): ${originalText}

Machine Translation (${targetLang}): ${translatedText}

${context ? `Context: ${context}` : ''}

Please analyze the machine translation and provide an enhanced version that:
1. Maintains the exact meaning and intent of the original
2. Uses natural, idiomatic expressions in ${targetLang}
3. Preserves technical terms appropriately
4. Ensures cultural appropriateness
5. Maintains the same tone and formality level

Provide ONLY the enhanced translation without any explanations or additional text.`;

    const result = await geminiModel.generateContent(prompt);
    const response = await result.response;
    const enhancedText = response.text().trim();

    logger.info('Translation enhancement completed');

    return enhancedText;
  } catch (error) {
    logger.error('Gemini enhancement error:', error);
    // Fallback to original translation if Gemini fails
    logger.warn('Falling back to machine translation due to Gemini error');
    return translatedText;
  }
}

/**
 * Enhance multiple translations in batch with rate limiting
 * @param {Array} translationPairs - Array of {original, translated, targetLang}
 * @param {string} context - Additional context
 * @returns {Promise<Array<string>>} Array of enhanced translations
 */
export async function batchEnhanceTranslations(translationPairs, context = '') {
  try {
    logger.info(`Batch enhancing ${translationPairs.length} translations with Gemini AI...`);

    const enhanced = [];
    
    // Process in smaller batches to avoid rate limiting
    const batchSize = 5;
    
    for (let i = 0; i < translationPairs.length; i += batchSize) {
      const batch = translationPairs.slice(i, i + batchSize);
      
      const batchPromises = batch.map(pair => 
        enhanceTranslation(pair.original, pair.translated, pair.targetLang, context)
      );
      
      const batchResults = await Promise.all(batchPromises);
      enhanced.push(...batchResults);
      
      // Small delay between batches to respect rate limits
      if (i + batchSize < translationPairs.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    logger.info('Batch enhancement completed');
    return enhanced;
  } catch (error) {
    logger.error('Batch enhancement error:', error);
    // Return original translations as fallback
    return translationPairs.map(pair => pair.translated);
  }
}

/**
 * Enhance entire document translation
 * @param {Object} translatedDocument - Document from translation service
 * @param {Object} originalDocument - Original extracted document
 * @returns {Promise<Object>} Enhanced document
 */
export async function enhanceDocumentTranslation(translatedDocument, originalDocument) {
  try {
    logger.info('Enhancing document translation with Gemini AI...');

    if (translatedDocument.type === 'pdf') {
      return await enhancePdfTranslation(translatedDocument, originalDocument);
    } else if (translatedDocument.type === 'docx') {
      return await enhanceDocxTranslation(translatedDocument, originalDocument);
    }

    return translatedDocument;
  } catch (error) {
    logger.error('Document enhancement error:', error);
    // Return unenhanced document as fallback
    return translatedDocument;
  }
}

/**
 * Enhance PDF document translation
 */
async function enhancePdfTranslation(translatedDoc, originalDoc) {
  const enhancedPages = [];

  for (let i = 0; i < translatedDoc.pages.length; i++) {
    const translatedPage = translatedDoc.pages[i];
    const originalPage = originalDoc.pages[i];

    // Prepare translation pairs for this page
    const pairs = translatedPage.paragraphs.map((tPara, index) => ({
      original: originalPage.paragraphs[index]?.text || '',
      translated: tPara.text,
      targetLang: translatedDoc.targetLanguage
    }));

    // Enhance paragraphs
    const enhancedParagraphTexts = await batchEnhanceTranslations(pairs);

    // Reconstruct page
    const enhancedParagraphs = translatedPage.paragraphs.map((para, index) => ({
      ...para,
      text: enhancedParagraphTexts[index]
    }));

    enhancedPages.push({
      ...translatedPage,
      paragraphs: enhancedParagraphs,
      fullText: enhancedParagraphTexts.join('\n\n')
    });
  }

  return {
    ...translatedDoc,
    pages: enhancedPages,
    fullText: enhancedPages.map(p => p.fullText).join('\n\n'),
    enhanced: true
  };
}

/**
 * Enhance DOCX document translation
 */
async function enhanceDocxTranslation(translatedDoc, originalDoc) {
  // Prepare translation pairs
  const pairs = translatedDoc.paragraphs.map((tPara, index) => ({
    original: originalDoc.paragraphs[index]?.text || '',
    translated: tPara.text,
    targetLang: translatedDoc.targetLanguage
  }));

  // Enhance all paragraphs
  const enhancedTexts = await batchEnhanceTranslations(pairs);

  // Reconstruct document
  const enhancedParagraphs = translatedDoc.paragraphs.map((para, index) => ({
    ...para,
    text: enhancedTexts[index]
  }));

  return {
    ...translatedDoc,
    paragraphs: enhancedParagraphs,
    fullText: enhancedTexts.join('\n\n'),
    enhanced: true
  };
}

/**
 * Get translation quality assessment from Gemini
 * @param {string} originalText - Original text
 * @param {string} translatedText - Translated text
 * @param {string} targetLang - Target language
 * @returns {Promise<Object>} Quality assessment
 */
export async function assessTranslationQuality(originalText, translatedText, targetLang) {
  try {
    const prompt = `Assess the quality of this translation from a linguistic perspective:

Original: ${originalText}
Translation (${targetLang}): ${translatedText}

Provide a quality score (1-10) and brief feedback. Format your response as JSON:
{
  "score": <number>,
  "feedback": "<brief assessment>",
  "suggestions": "<optional improvements>"
}`;

    const result = await geminiModel.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Parse JSON response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    return { score: 7, feedback: 'Unable to assess', suggestions: '' };
  } catch (error) {
    logger.error('Quality assessment error:', error);
    return { score: 7, feedback: 'Assessment unavailable', suggestions: '' };
  }
}

export default {
  enhanceTranslation,
  batchEnhanceTranslations,
  enhanceDocumentTranslation,
  assessTranslationQuality
};