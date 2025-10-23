// src/services/extractionService.js
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.js';
import mammoth from 'mammoth';
import { logger } from '../utils/logger.js';
import { AppError } from '../middleware/errorHandler.js';

// Configure PDF.js worker (for Node.js environment)
pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdfjs-dist/legacy/build/pdf.worker.js';

/**
 * Extract text and structure from PDF document
 * @param {Buffer} buffer - PDF file buffer
 * @returns {Promise<Object>} Extracted document data
 */
export async function extractPdfContent(buffer) {
  try {
    logger.info('Starting PDF extraction...');
    
    // Load PDF document
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(buffer),
      standardFontDataUrl: 'node_modules/pdfjs-dist/standard_fonts/'
    });
    
    const pdf = await loadingTask.promise;
    const numPages = pdf.numPages;
    
    logger.info(`PDF loaded with ${numPages} pages`);
    
    const pages = [];
    
    // Extract text from each page
    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      
      // Extract text items with positioning
      const textItems = textContent.items.map(item => ({
        text: item.str,
        x: item.transform[4],
        y: item.transform[5],
        width: item.width,
        height: item.height,
        fontName: item.fontName
      }));
      
      // Combine text items into paragraphs based on positioning
      const paragraphs = groupTextIntoParagraphs(textItems);
      
      pages.push({
        pageNumber: pageNum,
        textItems,
        paragraphs,
        fullText: textItems.map(item => item.text).join(' ')
      });
    }
    
    logger.info('PDF extraction completed successfully');
    
    return {
      type: 'pdf',
      numPages,
      pages,
      fullText: pages.map(p => p.fullText).join('\n\n')
    };
  } catch (error) {
    logger.error('PDF extraction error:', error);
    throw new AppError('Failed to extract PDF content', 500, error.message);
  }
}

/**
 * Extract text and structure from DOCX document
 * @param {Buffer} buffer - DOCX file buffer
 * @returns {Promise<Object>} Extracted document data
 */
export async function extractDocxContent(buffer) {
  try {
    logger.info('Starting DOCX extraction...');
    
    // Extract raw text
    const { value: html } = await mammoth.convertToHtml({ buffer });
    
    // Also extract plain text
    const { value: plainText } = await mammoth.extractRawText({ buffer });
    
    // Parse HTML to identify paragraphs and structure
    const paragraphs = parseHtmlToParagraphs(html);
    
    logger.info('DOCX extraction completed successfully');
    
    return {
      type: 'docx',
      html,
      plainText,
      paragraphs,
      fullText: plainText
    };
  } catch (error) {
    logger.error('DOCX extraction error:', error);
    throw new AppError('Failed to extract DOCX content', 500, error.message);
  }
}

/**
 * Group text items into paragraphs based on vertical positioning
 * @param {Array} textItems - Array of text items with positions
 * @returns {Array} Array of paragraph objects
 */
function groupTextIntoParagraphs(textItems) {
  if (!textItems || textItems.length === 0) return [];
  
  const paragraphs = [];
  let currentParagraph = [];
  let lastY = textItems[0].y;
  const lineHeightThreshold = 20; // Adjust based on typical line height
  
  textItems.forEach(item => {
    // If Y position changes significantly, start new paragraph
    if (Math.abs(item.y - lastY) > lineHeightThreshold) {
      if (currentParagraph.length > 0) {
        paragraphs.push({
          text: currentParagraph.map(i => i.text).join(' ').trim(),
          items: currentParagraph
        });
        currentParagraph = [];
      }
    }
    
    currentParagraph.push(item);
    lastY = item.y;
  });
  
  // Add last paragraph
  if (currentParagraph.length > 0) {
    paragraphs.push({
      text: currentParagraph.map(i => i.text).join(' ').trim(),
      items: currentParagraph
    });
  }
  
  return paragraphs.filter(p => p.text.length > 0);
}

/**
 * Parse HTML content into structured paragraphs
 * @param {string} html - HTML content from DOCX
 * @returns {Array} Array of paragraph objects
 */
function parseHtmlToParagraphs(html) {
  const paragraphs = [];
  
  // Simple regex-based parsing (in production, use a proper HTML parser)
  const pTags = html.match(/<p[^>]*>(.*?)<\/p>/gs) || [];
  const headings = html.match(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/gs) || [];
  const lists = html.match(/<li[^>]*>(.*?)<\/li>/gs) || [];
  
  // Process paragraphs
  pTags.forEach(tag => {
    const text = tag.replace(/<[^>]+>/g, '').trim();
    if (text) {
      paragraphs.push({
        type: 'paragraph',
        text,
        html: tag
      });
    }
  });
  
  // Process headings
  headings.forEach(tag => {
    const text = tag.replace(/<[^>]+>/g, '').trim();
    const level = parseInt(tag.match(/<h([1-6])/)[1]);
    if (text) {
      paragraphs.push({
        type: 'heading',
        level,
        text,
        html: tag
      });
    }
  });
  
  // Process list items
  lists.forEach(tag => {
    const text = tag.replace(/<[^>]+>/g, '').trim();
    if (text) {
      paragraphs.push({
        type: 'list',
        text,
        html: tag
      });
    }
  });
  
  return paragraphs;
}

/**
 * Main extraction function - routes to appropriate extractor
 * @param {Buffer} buffer - File buffer
 * @param {string} mimeType - File MIME type
 * @returns {Promise<Object>} Extracted document data
 */
export async function extractDocumentContent(buffer, mimeType) {
  if (mimeType === 'application/pdf') {
    return extractPdfContent(buffer);
  } else if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    return extractDocxContent(buffer);
  } else {
    throw new AppError('Unsupported file type', 400);
  }
}

export default {
  extractPdfContent,
  extractDocxContent,
  extractDocumentContent
};