// src/services/documentService.js
import PDFDocument from 'pdfkit';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import { logger } from '../utils/logger.js';
import { AppError } from '../middleware/errorHandler.js';

/**
 * Generate PDF from translated content
 * @param {Object} translatedContent - Translated document structure
 * @param {string} originalFileName - Original file name
 * @returns {Promise<Buffer>} PDF buffer
 */
export async function generatePdfDocument(translatedContent, originalFileName) {
  try {
    logger.info('Generating translated PDF document...');

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        size: 'A4',
        margins: {
          top: 50,
          bottom: 50,
          left: 50,
          right: 50
        }
      });

      const buffers = [];

      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfBuffer = Buffer.concat(buffers);
        logger.info('PDF generation completed');
        resolve(pdfBuffer);
      });
      doc.on('error', reject);

      // Add document metadata
      doc.info.Title = `Translated - ${originalFileName}`;
      doc.info.Author = 'LinguoDoc';
      doc.info.Subject = 'AI-Enhanced Translation';

      // Add header
      doc.fontSize(10)
         .fillColor('#666666')
         .text(`Translated by LinguoDoc - ${new Date().toLocaleDateString()}`, {
           align: 'right'
         });

      doc.moveDown(2);

      // Add translated content
      if (translatedContent.pages && translatedContent.pages.length > 0) {
        // PDF content with pages
        translatedContent.pages.forEach((page, pageIndex) => {
          if (pageIndex > 0) {
            doc.addPage();
          }

          // Add page number
          doc.fontSize(9)
             .fillColor('#999999')
             .text(`Page ${page.pageNumber}`, 50, 30);

          doc.moveDown(2);

          // Add paragraphs
          page.paragraphs.forEach((para, paraIndex) => {
            if (para.text && para.text.trim()) {
              doc.fontSize(12)
                 .fillColor('#000000')
                 .text(para.text, {
                   align: 'left',
                   lineGap: 5
                 });

              if (paraIndex < page.paragraphs.length - 1) {
                doc.moveDown(1);
              }
            }
          });
        });
      } else if (translatedContent.paragraphs) {
        // DOCX-style content
        translatedContent.paragraphs.forEach((para, index) => {
          if (para.text && para.text.trim()) {
            // Handle different paragraph types
            if (para.type === 'heading') {
              const headingSize = 18 - (para.level * 2);
              doc.fontSize(headingSize)
                 .fillColor('#000000')
                 .text(para.text, {
                   align: 'left'
                 });
              doc.moveDown(0.5);
            } else {
              doc.fontSize(12)
                 .fillColor('#000000')
                 .text(para.text, {
                   align: 'left',
                   lineGap: 5
                 });

              if (index < translatedContent.paragraphs.length - 1) {
                doc.moveDown(1);
              }
            }
          }
        });
      }

      // Add footer
      const pageCount = doc.bufferedPageRange().count;
      for (let i = 0; i < pageCount; i++) {
        doc.switchToPage(i);
        doc.fontSize(9)
           .fillColor('#999999')
           .text(
             `Page ${i + 1} of ${pageCount}`,
             50,
             doc.page.height - 50,
             { align: 'center' }
           );
      }

      doc.end();
    });
  } catch (error) {
    logger.error('PDF generation error:', error);
    throw new AppError('Failed to generate PDF document', 500, error.message);
  }
}

/**
 * Generate DOCX from translated content
 * @param {Object} translatedContent - Translated document structure
 * @param {string} originalFileName - Original file name
 * @returns {Promise<Buffer>} DOCX buffer
 */
export async function generateDocxDocument(translatedContent, originalFileName) {
  try {
    logger.info('Generating translated DOCX document...');

    const sections = [];
    const children = [];

    // Add header
    children.push(
      new Paragraph({
        text: `Translated by LinguoDoc - ${new Date().toLocaleDateString()}`,
        spacing: { after: 400 },
        style: 'wellSpaced'
      })
    );

    // Add translated content
    if (translatedContent.paragraphs && translatedContent.paragraphs.length > 0) {
      translatedContent.paragraphs.forEach(para => {
        if (para.text && para.text.trim()) {
          if (para.type === 'heading') {
            children.push(
              new Paragraph({
                text: para.text,
                heading: `Heading${para.level || 1}`,
                spacing: { before: 240, after: 120 }
              })
            );
          } else {
            children.push(
              new Paragraph({
                children: [
                  new TextRun({
                    text: para.text,
                    size: 24 // 12pt
                  })
                ],
                spacing: { after: 200 }
              })
            );
          }
        }
      });
    } else if (translatedContent.pages) {
      // PDF-style content
      translatedContent.pages.forEach(page => {
        page.paragraphs.forEach(para => {
          if (para.text && para.text.trim()) {
            children.push(
              new Paragraph({
                children: [
                  new TextRun({
                    text: para.text,
                    size: 24
                  })
                ],
                spacing: { after: 200 }
              })
            );
          }
        });
      });
    }

    // Create document
    const doc = new Document({
      sections: [
        {
          properties: {},
          children: children
        }
      ]
    });

    // Generate buffer
    const buffer = await Packer.toBuffer(doc);
    
    logger.info('DOCX generation completed');
    return buffer;
  } catch (error) {
    logger.error('DOCX generation error:', error);
    throw new AppError('Failed to generate DOCX document', 500, error.message);
  }
}

/**
 * Generate document based on requested format
 * @param {Object} translatedContent - Translated document structure
 * @param {string} format - Output format ('pdf' or 'docx')
 * @param {string} originalFileName - Original file name
 * @returns {Promise<Buffer>} Document buffer
 */
export async function generateDocument(translatedContent, format, originalFileName) {
  if (format === 'pdf' || format === 'application/pdf') {
    return generatePdfDocument(translatedContent, originalFileName);
  } else if (format === 'docx' || format === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    return generateDocxDocument(translatedContent, originalFileName);
  } else {
    throw new AppError('Unsupported output format', 400);
  }
}

export default {
  generatePdfDocument,
  generateDocxDocument,
  generateDocument
};